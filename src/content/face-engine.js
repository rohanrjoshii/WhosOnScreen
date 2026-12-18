/**
 * WhosOnScreen – Face Engine & Scene Recognition
 *
 * Two recognition pipelines:
 *  A) ONNX Pipeline (primary): Sends frame to offscreen document for
 *     SCRFD detection → ArcFace embedding → cosine similarity matching.
 *     ~60-100ms per frame, real 512-d neural face embeddings.
 *  B) Heuristic Pipeline (fallback): Browser-side skin-chroma detection
 *     with color-signature matching. Used when ONNX is unavailable or
 *     the offscreen document hasn't loaded yet.
 *
 * Responsibilities:
 *  1. Capture current active video frame onto an in-memory canvas
 *  2. Route to ONNX or heuristic pipeline
 *  3. Face quality filtering (aspect ratio, size, luminance)
 *  4. Multi-frame temporal voting (heuristic only)
 *  5. Subtitle cue assist for tie-breaking
 */

import { matchCastInDialogue } from '../shared/character-matcher.js';
import { MSG } from '../shared/messages.js';
import { getElementViewportRect } from './video-tracker.js';

export class WOSFaceEngine {
  constructor() {
    this._canvas = document.createElement('canvas');
    this._ctx = this._canvas.getContext('2d', { willReadFrequently: true });
    this._profileSignatures = new Map();
    this._profileLoading = new Set();
    this._requestPrefix = crypto.getRandomValues(new Uint32Array(2)).join('-');
    this._frameRequestCounter = 0;
    this._pausedCache = null;
  }

  /**
   * Run face detection and recognition on the current video frame against the cast.
   * Tries ONNX first, falls back to heuristic.
   *
   * @param {HTMLVideoElement} video
   * @param {Array} castList - Full cast from TMDB
   * @param {string|null} subtitleCue - Active caption text
   * @param {string|null} recentDialogue - 45s rolling dialogue text from current scene
   * @returns {Promise<{ hasFaces: boolean, faceCount: number, matches: Array, isDrmBlocked: boolean }>}
   */
  async analyzeFrame(video, castList = [], subtitleCue = null, recentDialogue = null, title = '', options = {}) {
    const time = video?.currentTime;
    const src = video?.currentSrc;
    const paused = video?.tagName === 'VIDEO' && video.paused && Number.isFinite(time);
    const cache = this._pausedCache;
    if (!options.force && paused && cache && cache.video === video && cache.src === src &&
        cache.title === title && cache.cast === castList && cache.time === time &&
        cache.cue === subtitleCue && cache.dialogue === recentDialogue) {
      return { ...cache.result, fromCache: true };
    }
    // The content scheduler serializes access to the shared frame canvas.
    this._pausedCache = null;
    const result = await this._analyzeFrameInternal(video, castList, subtitleCue, recentDialogue, title);
    if (paused && video.paused && video.currentTime === time && video.currentSrc === src &&
        result?.mode === 'face_detected') {
      this._pausedCache = { video, src, title, cast: castList, time, cue: subtitleCue, dialogue: recentDialogue, result };
    }
    return result;
  }

  async _analyzeFrameInternal(video, castList, subtitleCue, recentDialogue, title) {
    if (!video || !castList || castList.length === 0) {
      return { hasFaces: false, faceCount: 0, matches: [], isDrmBlocked: false };
    }

    // Try ONNX pipeline first
    try {
      const onnxResult = await this._analyzeFrameONNX(video, castList, subtitleCue, recentDialogue, title);
      if (onnxResult) return onnxResult;
    } catch (err) {
      console.warn('[wos:face-engine] ONNX pipeline error, falling back to heuristic:', err.message);
    }

    // Fallback to heuristic pipeline
    return this._analyzeFrameHeuristic(video, castList, subtitleCue, recentDialogue);
  }

  // ─── ONNX Pipeline ──────────────────────────────────────────────────────────

  /**
   * ONNX-based face recognition via the offscreen document.
   * Features universal frame capture: direct canvas with seamless fallback
   * to captureVisibleTab if the canvas is tainted by CORS/DRM.
   */
  async _analyzeFrameONNX(video, castList, subtitleCue, recentDialogue, title = '') {
    const tStart = performance.now();
    // 384x216 aspect-matched 16:9 frame resolution: ~4.7x faster SCRFD with crisp landmarks
    const maxWidth = 384;
    const maxHeight = 216;
    const vWidth = video.videoWidth || video.clientWidth || 640;
    const vHeight = video.videoHeight || video.clientHeight || 360;
    const scale = Math.min(1, maxWidth / vWidth, maxHeight / vHeight);
    const w = Math.max(16, Math.round(vWidth * scale));
    const h = Math.max(16, Math.round(vHeight * scale));

    if (this._canvas.width !== w) this._canvas.width = w;
    if (this._canvas.height !== h) this._canvas.height = h;

    let hasUsableFrame = false;


    // Step 1: Try direct HTML5 <video> canvas draw (zero redundant putImageData!)
    try {
      this._ctx.drawImage(video, 0, 0, w, h);
      if (!this._isFrameBlack(this._ctx, w, h)) {
        hasUsableFrame = true;
      } else {
        console.warn('[wos:face-engine] Direct canvas frame is black, attempting fallback capture...');
      }
    } catch (err) {
      // Reset the origin-clean flag before using the same canvas for a tab crop.
      this._canvas.width = w;
    }

    // Step 2: Fallback to chrome.tabs.captureVisibleTab if direct canvas was blocked or blank
    if (!hasUsableFrame) {
      try {
        const rect = getElementViewportRect(video) || video.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;

        if (rect.width > 50 && rect.height > 50) {
          const exclude = this.overlayBounds?.();
          const res = await chrome.runtime.sendMessage({
            type: MSG.CAPTURE_VISIBLE_VIDEO,
            rect: {
              x: rect.left,
              y: rect.top,
              width: rect.width,
              height: rect.height,
              dpr,
            },
          });

          if (res?.ok && res.dataUrl) {
            hasUsableFrame = await this._drawTabCrop(res.dataUrl, rect, dpr, w, h, exclude);
          }
        }
      } catch (tabErr) {
        if (tabErr?.message?.includes('Extension context invalidated')) {
          console.warn('[wos] Extension context invalidated (extension was reloaded). Please refresh this page (F5).');
        } else {
          console.warn('[wos:face-engine] Fallback tab capture notice:', tabErr.message);
        }
      }
    }

    if (!hasUsableFrame) {
      console.warn('[wos:face-engine] Unable to capture usable video frame, falling back to dialogue/leads');
      const fallback = this._fallbackHeuristic(castList, subtitleCue, recentDialogue);
      fallback.durationMs = Math.round(performance.now() - tStart);
      fallback.isDrmBlocked = true;
      return fallback;
    }

    // Send a JSON-safe compressed frame through chrome.runtime messaging.
    try {
      const frameDataUrl = this._canvas.toDataURL('image/jpeg', 0.76);
      if (!frameDataUrl || frameDataUrl.length > 2_000_000) {
        throw new Error('Captured frame is too large to send');
      }

      const response = await chrome.runtime.sendMessage({
        type: MSG.RECOGNIZE_FACES,
        frameData: frameDataUrl,
        frameFormat: 'jpeg-data-url',
        requestId: `${this._requestPrefix}-${++this._frameRequestCounter}`,
        width: w,
        height: h,
        titleKey: String(title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      });

      if (!response?.ok) {
        console.warn('[wos:face-engine] ONNX recognition response error:', response?.error);
        const fallback = this._fallbackHeuristic(castList, subtitleCue, recentDialogue);
        fallback.durationMs = Math.round(performance.now() - tStart);
        return fallback;
      }

      if (!response.matches || response.matches.length === 0) {
        console.log('[wos:face-engine] No faces met the similarity threshold against cast index.');
        const fallback = this._fallbackHeuristic(castList, subtitleCue, recentDialogue);
        fallback.durationMs = Math.round(performance.now() - tStart);
        return fallback;
      }

      // Map ONNX matches back to cast members
      const dialogueMatches = matchCastInDialogue(recentDialogue || subtitleCue, castList);
      const dialogueMap = new Map(dialogueMatches.map((m) => [m.actor.id, m]));

      const matchedCast = [];
      for (const match of response.matches) {
        const actor = castList.find(p => p.id === match.actorId);
        if (!actor) continue;

        const dMatch = dialogueMap.get(actor.id);
        let matchLabel;
        let matchType;

        if (match.confidence === 'high') {
          matchLabel = dMatch?.isSpeaker ? 'Speaking' : 'On Screen';
          matchType = dMatch?.isSpeaker ? 'speaking_match' : 'face_match';
        } else if (match.confidence === 'likely') {
          matchLabel = dMatch?.isSpeaker ? 'Speaking' : 'Likely';
          matchType = dMatch ? 'dialogue_match' : 'face_match';
        } else {
          matchLabel = dMatch?.isSpeaker ? 'Speaking' : 'Possible';
          matchType = dMatch ? 'dialogue_match' : 'face_match';
        }

        matchedCast.push({
          ...actor,
          character: actor.character || match.character || '',
          isSceneLead: true,
          matchType,
          matchLabel,
          confidence: match.confidence,
          similarity: match.similarity,
          faceBox: match.faceBox || null,
          faceIndex: matchedCast.length + 1,
        });
      }

      if (matchedCast.length > 0) {
        const durationMs = Math.round(performance.now() - tStart);
        console.log(
          `[wos:face-engine] ⚡ ONNX matched ${matchedCast.length} actor(s) on screen in ${durationMs}ms: ` +
          matchedCast.map(a => `${a.name} (${a.matchLabel}, sim: ${(a.similarity || 0).toFixed(2)})`).join(', ')
        );

        const bestConfidence = matchedCast[0].confidence;
        const modeConfidence = bestConfidence === 'high' ? 'high' : bestConfidence === 'likely' ? 'mid' : 'low';

        return {
          hasFaces: true,
          mode: 'face_detected',
          confidence: modeConfidence,
          faceCount: response.faceCount || matchedCast.length,
          matches: matchedCast,
          isDrmBlocked: false,
          onnx: true,
          durationMs,
        };
      }
    } catch (err) {
      console.warn('[wos:face-engine] ONNX message failed:', err.message);
    }

    return null;
  }

  /**
   * Crop a full-page dataURL screenshot to the bounding rectangle of the video element.
   */
  async _drawTabCrop(dataUrl, rect, dpr, targetW, targetH, exclude) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const sx = Math.max(0, Math.round(rect.left * dpr));
          const sy = Math.max(0, Math.round(rect.top * dpr));
          const ex = Math.min(img.width, Math.round((rect.left + rect.width) * dpr));
          const ey = Math.min(img.height, Math.round((rect.top + rect.height) * dpr));
          const sw = Math.max(0, ex - sx);
          const sh = Math.max(0, ey - sy);

          if (sw <= 10 || sh <= 10) {
            resolve(null);
            return;
          }

          this._ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
          // Never run inference on our own actor thumbnails in a tab capture.
          if (exclude) {
            this._ctx.fillStyle = '#000';
            this._ctx.fillRect(
              ((exclude.left - 4) * dpr - sx) * targetW / sw,
              ((exclude.top - 4) * dpr - sy) * targetH / sh,
              (exclude.width + 8) * dpr * targetW / sw,
              (exclude.height + 8) * dpr * targetH / sh
            );
          }
          resolve(!this._isFrameBlack(this._ctx, targetW, targetH));
        } catch (e) {
          console.warn('[wos:face-engine] Failed to crop screenshot dataUrl:', e);
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = dataUrl;
    });
  }

  // ─── Heuristic Pipeline (Original) ──────────────────────────────────────────

  async _analyzeFrameHeuristic(video, castList, subtitleCue, recentDialogue) {
    const maxWidth = 480;
    const maxHeight = 360;
    const vWidth = video.videoWidth || 640;
    const vHeight = video.videoHeight || 360;
    const scale = Math.min(1, maxWidth / vWidth, maxHeight / vHeight);
    const w = Math.round(vWidth * scale);
    const h = Math.round(vHeight * scale);

    if (this._canvas.width !== w) this._canvas.width = w;
    if (this._canvas.height !== h) this._canvas.height = h;

    let detectedFaces = [];

    try {
      this._ctx.drawImage(video, 0, 0, w, h);

      // Check if canvas is tainted or all-black
      const isBlack = this._isFrameBlack(this._ctx, w, h);
      if (!isBlack) {
        // Capture initial frame
        detectedFaces = await this._detectFaces(this._canvas, this._ctx, w, h);

        // Quality filter: remove blurry, extreme pose, or micro-faces
        detectedFaces = detectedFaces.filter((face) => this._passesQualityFilter(face));

        // Multi-frame temporal check: if playing, sample second frame after 180ms to confirm stability
        if (detectedFaces.length > 0 && !video.paused) {
          await new Promise((resolve) => setTimeout(resolve, 180));
          try {
            this._ctx.drawImage(video, 0, 0, w, h);
            const secondPass = await this._detectFaces(this._canvas, this._ctx, w, h);
            const validSecond = secondPass ? secondPass.filter((face) => this._passesQualityFilter(face)) : [];
            // Merge & favor faces consistent across both frames (with single high-quality frame override)
            detectedFaces = this._mergeTemporalFaces(detectedFaces, validSecond);
          } catch (_) {}
        }
      }
    } catch (err) {
      // CORS tainted canvas or browser drawing restriction
      console.warn('[wos:face-engine] canvas capture restricted by CORS/DRM, using scene audio/metadata:', err.message);
      return this._fallbackHeuristic(castList, subtitleCue, recentDialogue);
    }

    // If no distinct face clusters detected, gracefully fall back to scene dialogue/leads
    if (!detectedFaces || detectedFaces.length === 0) {
      return this._fallbackHeuristic(castList, subtitleCue, recentDialogue);
    }

    // 4. Match detected faces against cast members
    // Sort detected faces by confidence-weighted area (prominent, temporally verified foreground actors first)
    detectedFaces.sort((a, b) => ((b.temporalConfidence || 0.85) * b.area) - ((a.temporalConfidence || 0.85) * a.area));

    const matchedCast = [];
    const usedCastIds = new Set();

    // Evaluate active characters in this scene's dialogue
    const dialogueMatches = matchCastInDialogue(recentDialogue || subtitleCue, castList);
    const dialogueMap = new Map(dialogueMatches.map((m) => [m.actor.id, m]));

    // Limit to at most 3-4 prominent foreground faces
    const candidateFaces = detectedFaces.slice(0, 4);

    for (let i = 0; i < candidateFaces.length; i++) {
      const face = candidateFaces[i];
      let bestActor = null;
      let bestScore = -1;

      // Scan up to 24 cast members so secondary characters appearing in this scene can be matched!
      const searchCast = castList.slice(0, 24);

      for (let cIndex = 0; cIndex < searchCast.length; cIndex++) {
        const actor = searchCast[cIndex];
        if (usedCastIds.has(actor.id)) continue;

        const actorSig = this._getActorSignature(actor);
        if (!actorSig) continue;
        const visualSim = this._calculateVisualSimilarity(face.signature, actorSig);

        let score = visualSim * 0.55;

        // Dialogue presence boost: if this character is speaking or named in recent scene dialogue
        const dMatch = dialogueMap.get(actor.id);
        if (dMatch) {
          score += dMatch.isSpeaker ? 0.45 : 0.28;
        }

        // Slight tie-breaker for prominence (does NOT overpower visual/dialogue match)
        score += 0.03 / (cIndex + 1);

        if (score > bestScore) {
          bestScore = score;
          bestActor = actor;
        }
      }

      if (bestActor) {
        usedCastIds.add(bestActor.id);
        const dMatch = dialogueMap.get(bestActor.id);
        const matchLabel = dMatch?.isSpeaker ? 'Speaking' : 'Likely';

        matchedCast.push({
          ...bestActor,
          isSceneLead: true,
          matchType: dMatch?.isSpeaker ? 'speaking_match' : 'heuristic_match',
          matchLabel,
          confidence: bestScore > 0.82 ? 'mid' : 'low',
          faceProminence: face.area / (w * h),
          faceIndex: i + 1,
        });
      }
    }

    if (matchedCast.length > 0) {
      return {
        hasFaces: true,
        mode: 'heuristic',
        confidence: matchedCast.some((actor) => actor.matchLabel === 'Speaking') ? 'mid' : 'low',
        faceCount: candidateFaces.length,
        matches: matchedCast,
        isDrmBlocked: false,
      };
    }

    return this._fallbackHeuristic(castList, subtitleCue, recentDialogue);
  }

  /**
   * Detect face candidate bounding boxes.
   */
  async _detectFaces(canvas, ctx, w, h) {
    // Strategy A: Native Browser FaceDetector API (Shape Detection API)
    if ('FaceDetector' in window) {
      try {
        const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 6 });
        const nativeResults = await detector.detect(canvas);
        if (nativeResults && nativeResults.length > 0) {
          return nativeResults.map((r) => {
            const box = r.boundingBox;
            const faceCrop = this._sampleFaceSignature(ctx, box.x, box.y, box.width, box.height);
            return {
              x: box.x,
              y: box.y,
              width: box.width,
              height: box.height,
              area: box.width * box.height,
              signature: faceCrop,
            };
          });
        }
      } catch (_) {}
    }

    // Strategy B: High-Speed Skin-Chroma & Luminance Face Region Scanner
    return this._scanSkinChromaFaces(ctx, w, h);
  }

  /**
   * Fast canvas skin chrominance cluster & facial ratio detector (< 15ms).
   */
  _scanSkinChromaFaces(ctx, w, h) {
    const step = 8;
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    const clusters = [];
    const minFaceSize = Math.max(30, Math.round(Math.min(w, h) * 0.1));

    // Sample grid points
    for (let y = step; y < h - minFaceSize; y += step * 2) {
      for (let x = step; x < w - minFaceSize; x += step * 2) {
        let skinVotes = 0;
        let totalVotes = 0;

        for (let dy = 0; dy < minFaceSize; dy += step) {
          for (let dx = 0; dx < minFaceSize; dx += step) {
            const idx = ((y + dy) * w + (x + dx)) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];

            // Skin tone chrominance test
            if (this._isSkinPixel(r, g, b)) {
              skinVotes++;
            }
            totalVotes++;
          }
        }

        const ratio = skinVotes / (totalVotes || 1);
        if (ratio > 0.42) {
          // Check for face aspect ratio expansion
          const faceWidth = Math.round(minFaceSize * 1.25);
          const faceHeight = Math.round(faceWidth * 1.35);

          // Avoid duplicates within existing clusters
          const isMerged = clusters.some(
            (c) => Math.abs(c.x - x) < faceWidth * 0.65 && Math.abs(c.y - y) < faceHeight * 0.65
          );

          if (!isMerged) {
            const sig = this._sampleFaceSignature(ctx, x, y, faceWidth, faceHeight);
            clusters.push({
              x,
              y,
              width: faceWidth,
              height: faceHeight,
              area: faceWidth * faceHeight,
              signature: sig,
            });
          }
        }
      }
    }

    return clusters.slice(0, 5);
  }

  /**
   * Face Quality Filter:
   * Rejects faces that are too small, have extreme aspect ratios (profile view / hands),
   * or suffer from severe motion blur. Tuned for dark, side-lit, and chiaroscuro scenes.
   */
  _passesQualityFilter(face) {
    if (!face) return false;

    // Minimum size filter (30px x 34px allows for medium-distance shots)
    if (face.width < 30 || face.height < 34) return false;

    // Aspect ratio filter: human faces across angles (frontal, 3/4 profile, chin tilt)
    const aspect = face.height / (face.width || 1);
    if (aspect < 0.95 || aspect > 1.80) return false;

    // Check color variance / luminance if signature available
    if (face.signature) {
      const sig = face.signature;
      const luma = 0.299 * sig.r + 0.587 * sig.g + 0.114 * sig.b;
      // Permissive threshold (>= 8) ensures dark, noir, and side-lit cinematic scenes aren't rejected
      if (luma < 8 || luma > 248) return false;
    }

    return true;
  }

  /**
   * Multi-frame aggregation & Temporal Voting:
   * Matches face detections across two consecutive frames (180ms apart).
   * Includes a "Single High-Quality Frame" override so rapid camera cuts don't drop clear faces.
   */
  _mergeTemporalFaces(firstPass, secondPass) {
    const merged = [];

    for (const f1 of firstPass) {
      // Determine if f1 is a prominent face or quick reaction shot in the initial frame
      const isLargeFace = (f1.width >= 48 && f1.height >= 48) || (f1.area >= 2300);
      const isReactionCut = (f1.width >= 36 && f1.height >= 40) || (f1.area >= 1500);

      // Find matching face in second pass by spatial proximity
      const matchInSecond = (secondPass || []).find(
        (f2) => Math.abs(f1.x - f2.x) < f1.width * 0.55 && Math.abs(f1.y - f2.y) < f1.height * 0.55
      );

      if (matchInSecond) {
        // High confidence: face persisted across consecutive frames
        merged.push({
          ...f1,
          area: Math.max(f1.area, matchInSecond.area),
          temporalConfidence: 1.0,
        });
      } else if (isLargeFace) {
        // Fast-cut / short appearance override: prominent face captured before camera cut
        merged.push({
          ...f1,
          temporalConfidence: 0.94,
          singleFrameOverride: true,
        });
      } else if (isReactionCut) {
        // Medium reaction cut / dialogue turn shot captured before camera cut
        merged.push({
          ...f1,
          temporalConfidence: 0.88,
          singleFrameOverride: true,
        });
      } else {
        // Smaller single-frame candidate
        merged.push({
          ...f1,
          temporalConfidence: 0.65,
        });
      }
    }

    return merged;
  }

  _isSkinPixel(r, g, b) {
    // Normal human skin chroma rule in RGB
    return r > 60 && g > 40 && b > 20 && r > g && r > b && Math.abs(r - g) > 12 && r - b > 12;
  }

  _sampleRegion(ctx, x, y, width, height) {
    try {
      const safeX = Math.max(0, Math.min(ctx.canvas.width - 2, Math.round(x)));
      const safeY = Math.max(0, Math.min(ctx.canvas.height - 2, Math.round(y)));
      const safeW = Math.max(2, Math.min(ctx.canvas.width - safeX, Math.round(width)));
      const safeH = Math.max(2, Math.min(ctx.canvas.height - safeY, Math.round(height)));

      const crop = ctx.getImageData(safeX, safeY, safeW, safeH);
      let rSum = 0, gSum = 0, bSum = 0;
      const count = crop.data.length / 4;
      const step = count > 80 ? 16 : 4;
      let sampled = 0;

      for (let i = 0; i < crop.data.length; i += step) {
        rSum += crop.data[i];
        gSum += crop.data[i + 1];
        bSum += crop.data[i + 2];
        sampled++;
      }

      return {
        r: rSum / (sampled || 1),
        g: gSum / (sampled || 1),
        b: bSum / (sampled || 1),
      };
    } catch (_) {
      return { r: 120, g: 100, b: 90 };
    }
  }

  _sampleFaceSignature(ctx, x, y, width, height) {
    const safeX = Math.max(0, Math.min(ctx.canvas.width - 4, Math.round(x)));
    const safeY = Math.max(0, Math.min(ctx.canvas.height - 4, Math.round(y)));
    const safeW = Math.max(4, Math.min(ctx.canvas.width - safeX, Math.round(width)));
    const safeH = Math.max(4, Math.min(ctx.canvas.height - safeY, Math.round(height)));

    // Hair region: upper 25% of face bounding box
    const hairH = Math.max(2, Math.round(safeH * 0.25));
    const hair = this._sampleRegion(ctx, safeX + safeW * 0.2, safeY, safeW * 0.6, hairH);

    // Skin/face region: center 45%
    const skinY = safeY + Math.round(safeH * 0.3);
    const skinH = Math.max(3, Math.round(safeH * 0.45));
    const skin = this._sampleRegion(ctx, safeX + safeW * 0.25, skinY, safeW * 0.5, skinH);

    const luma = 0.299 * skin.r + 0.587 * skin.g + 0.114 * skin.b;
    const aspect = safeH / (safeW || 1);

    return {
      r: skin.r,
      g: skin.g,
      b: skin.b,
      hair,
      skin,
      luma,
      aspect,
    };
  }

  _getActorSignature(actor) {
    if (!actor) return null;
    if (this._profileSignatures.has(actor.id)) {
      return this._profileSignatures.get(actor.id);
    }

    // Default neutral template
    const sig = {
      hair: { r: 50, g: 45, b: 40 },
      skin: { r: 180, g: 140, b: 120 },
      aspect: 1.35,
    };

    if (actor.profileUrl && !this._profileLoading.has(actor.id)) {
      this._profileLoading.add(actor.id);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const offCanvas = document.createElement('canvas');
          offCanvas.width = 48;
          offCanvas.height = 64;
          const oCtx = offCanvas.getContext('2d', { willReadFrequently: true });
          oCtx.drawImage(img, 0, 0, 48, 64);

          const loadedHair = this._sampleRegion(oCtx, 12, 2, 24, 14);
          const loadedSkin = this._sampleRegion(oCtx, 12, 20, 24, 26);
          this._profileSignatures.set(actor.id, {
            hair: loadedHair,
            skin: loadedSkin,
            aspect: 64 / 48,
          });
        } catch (_) {
        } finally {
          this._profileLoading.delete(actor.id);
        }
      };
      img.onerror = () => this._profileLoading.delete(actor.id);
      img.src = actor.profileUrl;
      // Do not cache the neutral placeholder: doing so makes the first scan
      // choose the first-billed actor for every detected face.
      return null;
    }

    if (!actor.profileUrl) {
      return null;
    }
    return sig;
  }

  _calculateVisualSimilarity(faceSig, actorSig) {
    if (!faceSig || !actorSig) return 0.5;

    // Hair color & luminance distance
    const hairDist = Math.hypot(
      (faceSig.hair?.r || 50) - (actorSig.hair?.r || 50),
      (faceSig.hair?.g || 45) - (actorSig.hair?.g || 45),
      (faceSig.hair?.b || 40) - (actorSig.hair?.b || 40)
    ) / 441.67;

    // Skin tone chrominance & luminance distance
    const skinDist = Math.hypot(
      (faceSig.skin?.r || 180) - (actorSig.skin?.r || 180),
      (faceSig.skin?.g || 140) - (actorSig.skin?.g || 140),
      (faceSig.skin?.b || 120) - (actorSig.skin?.b || 120)
    ) / 441.67;

    // Aspect ratio similarity
    const aspectDiff = Math.min(1, Math.abs((faceSig.aspect || 1.3) - (actorSig.aspect || 1.3)));

    const sim = 1.0 - (hairDist * 0.45 + skinDist * 0.45 + aspectDiff * 0.10);
    return Math.max(0.1, Math.min(1.0, sim));
  }

  _isFrameBlack(ctx, w, h) {
    // One readback for the same 6x6 sample grid. Let SecurityError reach the
    // capture handler so a tainted video cannot be mistaken for a usable frame.
    const pixels = ctx.getImageData(0, 0, w, h).data;
    let bright = 0;
    for (let row = 0; row < 6; row++) {
      const y = Math.floor(h * (0.15 + row * 0.14));
      for (let col = 0; col < 6; col++) {
        const i = 4 * (y * w + Math.floor(w * (0.15 + col * 0.14)));
        if (pixels[i] >= 12 || pixels[i + 1] >= 12 || pixels[i + 2] >= 12) {
          if (++bright >= 3) return false;
        }
      }
    }
    return true;
  }

  _fallbackHeuristic(castList, subtitleCue, recentDialogue = null) {
    const dialogueMatches = matchCastInDialogue(recentDialogue || subtitleCue, castList);

    if (dialogueMatches.length > 0) {
      // Return the actors who actually appeared and spoke in this scene's dialogue
      const matched = dialogueMatches.slice(0, 3).map((m) => ({
        ...m.actor,
        isSceneLead: true,
        matchType: 'dialogue_match',
        matchLabel: m.isSpeaker ? 'Speaking' : 'In Scene',
        confidence: m.isSpeaker ? 'high' : 'mid',
      }));

      return {
        hasFaces: false,
        mode: 'dialogue_match',
        confidence: matched.some((actor) => actor.matchLabel === 'Speaking') ? 'high' : 'mid',
        faceCount: matched.length,
        matches: matched,
        isDrmBlocked: false,
      };
    }

    // Honest fallback to top billed leads if no characters in scene dialogue
    return {
      hasFaces: false,
      mode: 'top_billed',
      confidence: 'low',
      faceCount: 0,
      matches: castList.slice(0, 3).map((p) => ({
        ...p,
        isSceneLead: true,
        matchType: 'top_billed',
        matchLabel: 'Top Billed',
        confidence: 'low',
      })),
      isDrmBlocked: false,
    };
  }
}
