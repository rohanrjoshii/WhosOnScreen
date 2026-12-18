const assert = require('assert');
const esbuild = require('esbuild');

async function loadModule(entry) {
  const result = await esbuild.build({
    entryPoints: [entry],
    bundle: true,
    loader: { '.css': 'text' },
    format: 'esm',
    platform: 'neutral',
    write: false,
    logLevel: 'silent',
  });
  const source = result.outputFiles[0].text;
  return import(`data:text/javascript,${encodeURIComponent(source)}`);
}

async function main() {
  const matcher = await loadModule('src/shared/character-matcher.js');
  const cache = await loadModule('src/shared/music-cache.js');

  const aliases = matcher.extractCharacterAliases('Brij Bhushan Dubey (Pradhan Ji)', 'Pankaj Tripathi');
  assert(aliases.includes('brij bhushan dubey'), 'multi-word character alias should be preserved');
  assert(aliases.includes('pradhan'), 'parenthetical character alias should be preserved');

  const cast = [
    { id: 1, name: 'Anil Kapoor', character: 'Shelly Rungta' },
    { id: 2, name: 'Jitendra Kumar', character: 'Abhishek Tripathi' },
  ];
  const matches = matcher.matchCastInDialogue('Shelly: We need to leave now.', cast);
  assert.strictEqual(matches.length, 1, 'explicit speaker tag should produce one match');
  assert.strictEqual(matches[0].actor.id, 1);
  assert.strictEqual(matches[0].isSpeaker, true);

  assert.strictEqual(matcher.matchCastInDialogue('The weather is nice.', cast).length, 0,
    'unrelated body text should not produce dialogue matches');

  assert.strictEqual(cache.normalizeTitle('Song Name (Official Video) [HD]'), 'Song Name');
  assert.strictEqual(cache.normalizeArtist('Artist - Topic'), 'Artist');

  const { TMDBClient } = await loadModule('src/background/tmdb-client.js');
  const { WOSFaceEngine } = await loadModule('src/content/face-engine.js');
  const { WOSOverlay } = await loadModule('src/content/overlay.js');
  const tracker = await loadModule('src/content/video-tracker.js');
  global.chrome = {
    storage: { local: { get: async () => ({}), set: async () => {} } },
    runtime: {},
  };
  const client = new TMDBClient();
  let searches = 0;
  client.getApiKey = async () => 'mock';
  client._searchTitle = async title => {
    searches++;
    return { id: 1, media_type: 'movie', title };
  };
  client._fetchCredits = async () => ({ cast });
  const [warm, open] = await Promise.all([client.getCastForTitle('Example'), client.getCastForTitle('example')]);
  assert.strictEqual(searches, 1, 'prewarming and opening share a request');
  assert.strictEqual(warm, open);
  assert.strictEqual(open.cast.length, 2);
  await client.getCastForTitle('Example', 2026);
  assert.strictEqual(searches, 2, 'a different year has its own lookup');
  assert.strictEqual(client._pendingTitles.size, 0);

  let walks = 0;
  const player = {
    tagName: 'VIDEO', isConnected: true, paused: false, currentTime: 10, currentSrc: 'first',
    getBoundingClientRect: () => ({ width: 640, height: 360 }),
  };
  global.document = {
    querySelectorAll(selector) {
      if (selector === '*') walks++;
      return selector === 'video' ? [player] : [];
    },
    createElement: () => ({ getContext: () => ({}) }),
  };
  for (let i = 0; i < 10; i++) assert.strictEqual(tracker.getActiveVideoElement(), player);
  assert.strictEqual(walks, 1, 'reuse video discovery during a burst');
  player.isConnected = false;
  tracker.getActiveVideoElement();
  assert.strictEqual(walks, 2, 'disconnected video invalidates discovery');

  const engine = new WOSFaceEngine();
  let reads = 0;
  const data = new Uint8ClampedArray(64 * 36 * 4);
  const ctx = { getImageData() { reads++; return { data }; } };
  assert(engine._isFrameBlack(ctx, 64, 36));
  assert.strictEqual(reads, 1, 'only one canvas readback per frame check');
  data.fill(255);
  assert(!engine._isFrameBlack(ctx, 64, 36));
  assert.throws(() => engine._isFrameBlack({ getImageData() { throw Error('tainted'); } }, 64, 36), /tainted/);

  let inferences = 0;
  player.paused = true;
  engine._analyzeFrameInternal = async () => {
    inferences++;
    return { mode: 'face_detected', matches: cast, durationMs: 47 };
  };
  const scan = (force = false) => engine.analyzeFrame(player, cast, null, null, 'example', { force });
  await scan();
  const cached = await scan();
  assert(cached.fromCache);
  assert.strictEqual(cached.durationMs, 47, 'never fabricate an inference time');
  await scan(true);
  assert.strictEqual(inferences, 2, 'force bypasses paused cache');
  player.currentTime += 0.04;
  await scan();
  player.currentSrc = 'second';
  await scan();
  assert.strictEqual(inferences, 4, 'different frames and sources invalidate the cache');
  player.currentTime = 15;
  const pending = scan();
  player.currentTime = 16;
  await pending;
  await scan();
  assert.strictEqual(inferences, 6, 'a seek during recognition cannot cache the old frame under a new time');

  const overlay = new WOSOverlay();
  const header = { dataset: {}, firstChild: {}, lastChild: {} };
  overlay.content = { querySelector: () => header };
  for (const [mode, label] of [['top_billed', 'Top billed'], ['dialogue_match', 'From dialogue'],
    ['heuristic', 'Possible matches'], ['face_detected', 'Face matches']]) {
    overlay._mode = mode;
    overlay._updateSceneHeaderStatus();
    assert.strictEqual(header.firstChild.textContent, label);
  }
  let profiles = 0;
  chrome.runtime.sendMessage = async () => {
    profiles++;
    return { ok: true, details: { id: 1 } };
  };
  await Promise.all([overlay._prefetchPersonDetails(cast[0]), overlay._prefetchPersonDetails(cast[0])]);
  await overlay._prefetchPersonDetails(cast[0]);
  assert.strictEqual(profiles, 1, 'hover, click and revisit share a profile');
  overlay.searchBar = { hidden: true };
  overlay.currentView = 'detail';
  overlay.previousListView = 'fullcast';
  overlay._switchView = view => { overlay.currentView = view; };
  assert(overlay.back() && overlay.currentView === 'fullcast');
  assert(overlay.back() && overlay.currentView === 'onscreen');
  assert.strictEqual(overlay.back(), false);

  console.log('[wos] Matcher, cache, player, capture, recognition and overlay tests passed.');
}

main().catch((error) => {
  console.error('[wos] Tests failed:', error);
  process.exit(1);
});
