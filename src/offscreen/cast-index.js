/**
 * WhosOnScreen – Cast Embedding Index
 *
 * Pre-computes and caches face embeddings for each cast member's TMDB headshot.
 * When a title is identified, we download each actor's profile photo, run
 * detection → alignment → embedding, and store the 512-d vectors.
 *
 * Cached per title in extension-origin IndexedDB with a 14-day TTL.
 * In-memory Map provides instant access after first load.
 */

import { detectFaces, initDetector } from './face-detector.js';
import { alignFace } from './face-aligner.js';
import { computeEmbedding, initEmbedder } from './face-embedder.js';

// In-memory index: Map<actorId, { embedding: Float32Array, name: string }>
const castIndex = new Map();
const titleLruCache = new Map();
const TITLE_LRU_LIMIT = 3;

// Currently indexed title key
let currentTitleKey = null;

function saveTitleLru(titleKey, entriesMap) {
  if (!titleKey || !entriesMap || entriesMap.size === 0) return;
  titleLruCache.delete(titleKey);
  titleLruCache.set(titleKey, new Map(entriesMap));
  if (titleLruCache.size > TITLE_LRU_LIMIT) {
    const oldestKey = titleLruCache.keys().next().value;
    titleLruCache.delete(oldestKey);
  }
}

function loadTitleLru(titleKey) {
  const cached = titleLruCache.get(titleKey);
  if (!cached || cached.size === 0) return false;
  // Refresh LRU recency
  titleLruCache.delete(titleKey);
  titleLruCache.set(titleKey, cached);
  castIndex.clear();
  for (const [id, data] of cached.entries()) {
    castIndex.set(id, data);
  }
  currentTitleKey = titleKey;
  return true;
}

// TTL for persistent cache: 14 days
const CACHE_TTL_MS = 14 * 24 * 60 * 60 * 1000;
let indexingPromise = null;

/**
 * Build embeddings for a title's cast.
 * Downloads each actor's headshot, detects face, aligns, embeds, and caches.
 *
 * @param {string} titleKey - Unique title identifier (e.g., "the-night-manager")
 * @param {Array<{ id: number, name: string, profileUrl: string }>} castList - Cast members
 * @param {function} onProgress - Optional callback: (indexed, total) => void
 * @returns {Promise<{ indexed: number, total: number, fromCache: boolean }>}
 */
export function indexCast(titleKey, castList, onProgress = null) {
  if (!titleKey || !castList || castList.length === 0) {
    return Promise.resolve({ indexed: 0, total: 0, fromCache: false });
  }

  // Only one title may build at a time. Recognition therefore sees either the
  // previous complete index or no index, never a partially rebuilt gallery.
  if (indexingPromise) {
    return indexingPromise.then(() => indexCast(titleKey, castList, onProgress));
  }

  indexingPromise = buildCastIndex(titleKey, castList, onProgress).finally(() => {
    indexingPromise = null;
  });
  return indexingPromise;
}

async function buildCastIndex(titleKey, castList, onProgress = null) {
  if (!titleKey || !castList || castList.length === 0) {
    return { indexed: 0, total: 0, fromCache: false };
  }

  // Already indexed for this title (or hot in multi-tab LRU cache)?
  if (currentTitleKey === titleKey && castIndex.size > 0) {
    saveTitleLru(titleKey, castIndex);
    console.log(`[wos:cast-index] In-memory index hit for "${titleKey}" (${castIndex.size} actors)`);
    return { indexed: castIndex.size, total: castList.length, fromCache: true };
  }
  if (loadTitleLru(titleKey)) {
    console.log(`[wos:cast-index] Multi-title LRU hit for "${titleKey}" (${castIndex.size} actors)`);
    return { indexed: castIndex.size, total: castList.length, fromCache: true };
  }

  // Try to load from persistent cache
  const cached = await loadFromStorage(titleKey);
  if (cached && cached.size > 0) {
    castIndex.clear();
    for (const [id, data] of cached.entries()) {
      castIndex.set(id, data);
    }
    currentTitleKey = titleKey;
    saveTitleLru(titleKey, castIndex);
    console.log(`[wos:cast-index] Loaded ${castIndex.size} cast embeddings from persistent cache for "${titleKey}"`);
    return { indexed: castIndex.size, total: castList.length, fromCache: true };
  }

  console.log(`[wos:cast-index] Building fresh embeddings for "${titleKey}" (${castList.length} cast members)...`);

  // Fresh indexing — ensure ONNX models are loaded
  await Promise.all([initDetector(), initEmbedder()]);

  castIndex.clear();
  currentTitleKey = null;

  let indexed = 0;
  const total = castList.length;

  // Index each cast member (limit to top 24 for speed & coverage)
  const toIndex = castList.filter(p => p.profileUrl).slice(0, 24);

  // Process in parallel batches of 4
  const batchSize = 4;
  for (let i = 0; i < toIndex.length; i += batchSize) {
    const batch = toIndex.slice(i, i + batchSize);
    const results = await Promise.allSettled(
      batch.map(person => indexSingleActor(person))
    );

    for (let j = 0; j < results.length; j++) {
      if (results[j].status === 'fulfilled' && results[j].value) {
        indexed++;
        if (onProgress) onProgress(indexed, total);
      }
    }
  }

  // Persist to storage & LRU
  await saveToStorage(titleKey);
  currentTitleKey = titleKey;
  saveTitleLru(titleKey, castIndex);
  console.log(`[wos:cast-index] Indexing complete for "${titleKey}": ${indexed}/${toIndex.length} actors indexed`);

  return { indexed, total, fromCache: false };
}

/**
 * Index a single actor's headshot.
 */
async function indexSingleActor(person) {
  if (!person.profileUrl || castIndex.has(person.id)) return null;

  try {
    // Download the headshot
    const img = await loadImage(person.profileUrl);
    if (!img) {
      console.warn(`[wos:cast-index] Headshot download failed for ${person.name}`);
      return null;
    }

    // Draw to canvas
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);

    // Detect faces in the headshot
    const faces = await detectFaces(canvas, img.width, img.height);

    if (faces.length === 0) {
      // A non-face crop is not a valid identity reference. Leave this actor
      // out rather than poisoning the cast index with scenery or logos.
      console.warn(`[wos:cast-index] No face found in headshot for ${person.name}; skipping`);
      return null;
    }

    // Use the largest / most confident face
    const bestFace = faces.sort((a, b) =>
      (b.bbox[2] * b.bbox[3] * b.score) - (a.bbox[2] * a.bbox[3] * a.score)
    )[0];

    // Align using landmarks (or bbox fallback) directly from the source headshot canvas
    const aligned = alignFace(canvas, bestFace.landmarks, bestFace.bbox);

    // ── Multi-crop TTA: average embeddings from original + flip + slight rotation ──
    // This bridges the domain gap between posed headshots and in-scene video frames.
    const embeddings = [];

    // Crop 1: Original aligned face
    const emb0 = await computeEmbedding(aligned);
    embeddings.push(emb0);

    // Crop 2: Horizontally flipped
    try {
      const flipped = flipImageData(aligned);
      const embFlip = await computeEmbedding(flipped);
      embeddings.push(embFlip);
    } catch (_) {}

    // Crop 3: Slight rotation (~5°)
    try {
      const rotated = rotateImageData(aligned, 5);
      const embRot = await computeEmbedding(rotated);
      embeddings.push(embRot);
    } catch (_) {}

    // Average the L2-normalized embeddings, then re-normalize
    const embedding = averageEmbeddings(embeddings);

    castIndex.set(person.id, { embedding, name: person.name, character: person.character || '' });
    console.log(`[wos:cast-index] ✓ Indexed ${person.name}${person.character ? ` (as ${person.character})` : ''} (face score: ${bestFace.score.toFixed(2)}, ${embeddings.length} crops averaged)`);
    return person.id;
  } catch (err) {
    console.warn(`[wos:cast-index] ✗ Failed to index ${person.name}:`, err.message);
    return null;
  }
}

// ── Confidence tier thresholds for face matching ──
const HIGH_THRESHOLD = 0.36;
const LIKELY_THRESHOLD = 0.28;
const POSSIBLE_THRESHOLD = 0.22;

/**
 * Match a face embedding against the current cast index.
 * Uses soft confidence tiers instead of a rigid threshold + margin gate.
 *
 * @param {Float32Array} queryEmbedding - 512-d embedding of the detected face
 * @param {number} threshold - Minimum cosine similarity to consider a match (default: 0.22)
 * @returns {{ matches: Array<{ actorId: number, name: string, similarity: number, confidence: string }>, topCandidates: Array<{ actorId: number, name: string, similarity: number }> }}
 */
export function matchAgainstCast(queryEmbedding, threshold = POSSIBLE_THRESHOLD) {
  if (!queryEmbedding || castIndex.size === 0) {
    console.log(`[wos:cast-match] Cannot match: query=${!!queryEmbedding}, castIndex.size=${castIndex.size}`);
    return { matches: [], topCandidates: [] };
  }

  const allScores = [];

  for (const [actorId, data] of castIndex.entries()) {
    if (!data.embedding || data.embedding.length !== queryEmbedding.length) continue;
    let dot = 0;
    for (let i = 0; i < queryEmbedding.length; i++) {
      dot += queryEmbedding[i] * data.embedding[i];
    }

    allScores.push({
      actorId,
      name: data.name,
      character: data.character || '',
      similarity: dot,
    });
  }

  // Sort by similarity descending
  allScores.sort((a, b) => b.similarity - a.similarity);

  const topCandidates = allScores.slice(0, 5);
  const logCandidates = topCandidates.map(c => `${c.name}: ${c.similarity.toFixed(3)}`).join(', ');
  console.log(`[wos:cast-match] Top 5 cast matches: [${logCandidates}] (tiers: high≥${HIGH_THRESHOLD}, likely≥${LIKELY_THRESHOLD}, possible≥${POSSIBLE_THRESHOLD})`);

  const matches = [];
  const best = topCandidates[0];
  const second = topCandidates[1];

  if (best && best.similarity >= threshold) {
    const margin = second ? best.similarity - second.similarity : 1.0;

    let confidence;
    let accepted = false;

    if (best.similarity >= HIGH_THRESHOLD) {
      // High confidence: accept without margin check
      confidence = 'high';
      accepted = true;
    } else if (best.similarity >= LIKELY_THRESHOLD) {
      // Likely: accept with a relaxed margin (0.02) or if no close competitor
      confidence = 'likely';
      accepted = margin >= 0.02 || !second;
    } else {
      // Possible: accept with a modest margin to avoid wild guesses
      confidence = 'possible';
      accepted = margin >= 0.03;
    }

    if (accepted) {
      matches.push({ ...best, confidence });
    } else {
      console.log(`[wos:cast-match] Best match ${best.name} (${best.similarity.toFixed(3)}) rejected: margin ${margin.toFixed(3)} too narrow at ${confidence} tier`);
    }
  }

  return { matches, topCandidates };
}

/**
 * Activate a previously persisted title index when recognition switches tabs.
 */
export async function activateIndex(titleKey) {
  if (!titleKey) return castIndex.size > 0;

  if (indexingPromise) {
    try { await indexingPromise; } catch (_) {}
  }
  if (currentTitleKey === titleKey && castIndex.size > 0) return true;
  if (loadTitleLru(titleKey)) return true;

  const cached = await loadFromStorage(titleKey);
  if (!cached || cached.size === 0) return false;
  castIndex.clear();
  for (const [id, data] of cached.entries()) castIndex.set(id, data);
  currentTitleKey = titleKey;
  saveTitleLru(titleKey, castIndex);
  return true;
}

export function getIndexSize() {
  return castIndex.size;
}

/**
 * Get the current title key.
 */
export function getCurrentTitleKey() {
  return currentTitleKey;
}

/**
 * Clear the index.
 */
export function clearIndex() {
  castIndex.clear();
  titleLruCache.clear();
  currentTitleKey = null;
}

export async function clearPersistentCastCache() {
  try {
    const db = await openCastDb();
    try {
      await new Promise((resolve, reject) => {
        const request = db.transaction(CAST_STORE, 'readwrite').objectStore(CAST_STORE).clear();
        request.onsuccess = () => resolve();
        request.onerror = () => reject(request.error || new Error('Could not clear cast cache'));
      });
    } finally {
      db.close();
    }
  } catch (err) {
    console.warn('[wos:cast-index] Failed to clear persistent cache:', err.message);
  }
}

// ─── TTA Augmentation Helpers ────────────────────────────────────────────────

/**
 * Horizontally flip an ImageData (mirror for TTA).
 */
function flipImageData(imageData) {
  const src = document.createElement('canvas');
  src.width = imageData.width;
  src.height = imageData.height;
  src.getContext('2d').putImageData(imageData, 0, 0);

  const dst = document.createElement('canvas');
  dst.width = imageData.width;
  dst.height = imageData.height;
  const dCtx = dst.getContext('2d');
  dCtx.translate(imageData.width, 0);
  dCtx.scale(-1, 1);
  dCtx.drawImage(src, 0, 0);
  return dCtx.getImageData(0, 0, imageData.width, imageData.height);
}

/**
 * Rotate an ImageData by a small angle (degrees) for TTA.
 */
function rotateImageData(imageData, angleDeg) {
  const src = document.createElement('canvas');
  src.width = imageData.width;
  src.height = imageData.height;
  src.getContext('2d').putImageData(imageData, 0, 0);

  const dst = document.createElement('canvas');
  dst.width = imageData.width;
  dst.height = imageData.height;
  const dCtx = dst.getContext('2d');
  const cx = imageData.width / 2;
  const cy = imageData.height / 2;
  dCtx.translate(cx, cy);
  dCtx.rotate((angleDeg * Math.PI) / 180);
  dCtx.translate(-cx, -cy);
  dCtx.drawImage(src, 0, 0);
  return dCtx.getImageData(0, 0, imageData.width, imageData.height);
}

/**
 * Average multiple L2-normalized embeddings and re-normalize.
 */
function averageEmbeddings(embeddings) {
  if (embeddings.length === 0) throw new Error('No embeddings to average');
  if (embeddings.length === 1) return embeddings[0];

  const dim = embeddings[0].length;
  const avg = new Float32Array(dim);

  for (const emb of embeddings) {
    for (let i = 0; i < dim; i++) {
      avg[i] += emb[i];
    }
  }

  // Divide then L2-normalize
  let norm = 0;
  for (let i = 0; i < dim; i++) {
    avg[i] /= embeddings.length;
    norm += avg[i] * avg[i];
  }
  norm = Math.sqrt(norm + 1e-10);
  for (let i = 0; i < dim; i++) {
    avg[i] /= norm;
  }
  return avg;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function loadImage(url) {
  return new Promise((resolve) => {
    const img = new Image();
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), 8000);
    img.crossOrigin = 'anonymous';
    img.onload = () => finish(img);
    img.onerror = async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) return finish(null);
        const blob = await res.blob();
        const objUrl = URL.createObjectURL(blob);
        const fallbackImg = new Image();
        fallbackImg.onload = () => {
          URL.revokeObjectURL(objUrl);
          finish(fallbackImg);
        };
        fallbackImg.onerror = () => {
          URL.revokeObjectURL(objUrl);
          finish(null);
        };
        fallbackImg.src = objUrl;
      } catch {
        finish(null);
      }
    };
    img.src = url;
  });
}

// ─── Persistent Cache ────────────────────────────────────────────────────────

// Offscreen documents only expose chrome.runtime, not chrome.storage. IndexedDB
// is available in the extension origin and keeps embeddings across restarts.
const CAST_DB_NAME = 'wos-offscreen';
// Version 2: multi-crop TTA embeddings (invalidates v1 single-crop cache)
const CAST_DB_VERSION = 2;
const CAST_STORE = 'cast-index';

function openCastDb() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in globalThis)) {
      reject(new Error('IndexedDB is unavailable'));
      return;
    }
    const request = indexedDB.open(CAST_DB_NAME, CAST_DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = request.result;
      // Delete old store if upgrading from v1 (stale single-crop embeddings)
      if (db.objectStoreNames.contains(CAST_STORE)) {
        db.deleteObjectStore(CAST_STORE);
      }
      db.createObjectStore(CAST_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open cast cache'));
  });
}

async function readIndexedValue(key) {
  const db = await openCastDb();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction(CAST_STORE, 'readonly').objectStore(CAST_STORE).get(key);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error('Could not read cast cache'));
    });
  } finally {
    db.close();
  }
}

async function writeIndexedValue(key, value) {
  const db = await openCastDb();
  try {
    await new Promise((resolve, reject) => {
      const request = db.transaction(CAST_STORE, 'readwrite').objectStore(CAST_STORE).put(value, key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error || new Error('Could not write cast cache'));
    });
  } finally {
    db.close();
  }
}

async function deleteIndexedValue(key) {
  const db = await openCastDb();
  try {
    await new Promise((resolve, reject) => {
      const request = db.transaction(CAST_STORE, 'readwrite').objectStore(CAST_STORE).delete(key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error || new Error('Could not delete cast cache'));
    });
  } finally {
    db.close();
  }
}

async function saveToStorage(titleKey) {
  try {
    const entries = {};
    for (const [id, data] of castIndex.entries()) {
      entries[id] = {
        embedding: Array.from(data.embedding),
        name: data.name,
        character: data.character || '',
      };
    }
    await writeIndexedValue(titleKey, {
      entries,
      timestamp: Date.now(),
    });
  } catch (err) {
    console.warn('[wos:cast-index] Failed to persist cache:', err.message);
  }
}

async function loadFromStorage(titleKey) {
  try {
    const cached = await readIndexedValue(titleKey);
    if (!cached || !cached.entries) return null;

    if (Date.now() - cached.timestamp > CACHE_TTL_MS) {
      await deleteIndexedValue(titleKey);
      return null;
    }

    const index = new Map();
    for (const [id, data] of Object.entries(cached.entries)) {
      index.set(Number(id), {
        embedding: new Float32Array(data.embedding),
        name: data.name,
        character: data.character || '',
      });
    }
    return index;
  } catch (err) {
    console.warn('[wos:cast-index] Failed to load cache:', err.message);
    return null;
  }
}
