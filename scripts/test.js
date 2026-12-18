const assert = require('assert');
const esbuild = require('esbuild');

async function loadModule(entry) {
  const result = await esbuild.build({
    entryPoints: [entry],
    bundle: true,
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

  // --- Title detectors & TMDB demo matching tests ---
  const setDom = ({ hostname = 'localhost', pathname = '/', title = '', selectors = {} } = {}) => {
    globalThis.window = { location: { hostname, pathname } };
    globalThis.document = {
      title,
      querySelector(sel) {
        if (sel in selectors) return selectors[sel];
        for (const part of sel.split(',').map((s) => s.trim())) {
          if (part in selectors) return selectors[part];
        }
        return null;
      },
      querySelectorAll(sel) {
        const val = selectors[sel];
        return Array.isArray(val) ? val : val ? [val] : [];
      },
    };
  };

  const ytMod = await loadModule('src/content/title-detectors/youtube.js');
  setDom({
    hostname: 'www.youtube.com',
    pathname: '/watch',
    selectors: {
      'h1.ytd-watch-metadata yt-formatted-string': { textContent: 'Panchayat Season 3 - Episode 1 | Prime Video' },
      'ytd-channel-name yt-formatted-string': { textContent: 'Prime Video India' },
    },
  });
  const ytShow = ytMod.youtubeDetector.detect();
  assert.strictEqual(ytShow.isNonMovieContent, false, 'YouTube TV episode should not be marked non-movie');
  assert.strictEqual(ytShow.title, 'Panchayat');
  assert.strictEqual(ytShow.type, 'tv');
  assert.strictEqual(ytShow.season, 3);
  assert.strictEqual(ytShow.episode, 1);

  setDom({
    hostname: 'www.youtube.com',
    pathname: '/watch',
    selectors: {
      'h1.ytd-watch-metadata yt-formatted-string': { textContent: 'How to Learn React Tutorial for Beginners' },
      'ytd-channel-name yt-formatted-string': { textContent: 'Code Channel' },
    },
  });
  const ytTut = ytMod.youtubeDetector.detect();
  assert.strictEqual(ytTut.isNonMovieContent, true, 'YouTube tutorials should remain non-movie content');

  const primeMod = await loadModule('src/content/title-detectors/prime.js');
  setDom({
    hostname: 'www.amazon.in',
    pathname: '/gp/video/detail/B0C1234567',
    title: 'Watch Mirzapur - Season 3 | Prime Video',
    selectors: {
      '.atvwebplayersdk-title-text': { textContent: 'Mirzapur - Season 3' },
    },
  });
  assert.strictEqual(primeMod.primeDetector.matches('www.amazon.in'), true, 'amazon.in /gp/video should match Prime');
  const primeRes = primeMod.primeDetector.detect();
  assert.strictEqual(primeRes.title, 'Mirzapur');
  assert.strictEqual(primeRes.type, 'tv');
  assert.strictEqual(primeRes.season, 3);

  const netflixMod = await loadModule('src/content/title-detectors/netflix.js');
  setDom({
    hostname: 'www.netflix.com',
    pathname: '/watch/80057281',
    title: 'Netflix',
    selectors: {
      '[data-uia="video-title"]': {
        textContent: 'Stranger ThingsS4:E1The Hellfire Club',
        querySelector: (s) => (s.includes('h4') ? { textContent: 'Stranger Things' } : null),
      },
    },
  });
  const netflixRes = netflixMod.netflixDetector.detect();
  assert.strictEqual(netflixRes.title, 'Stranger Things');
  assert.strictEqual(netflixRes.type, 'tv');
  assert.strictEqual(netflixRes.season, 4);
  assert.strictEqual(netflixRes.episode, 1);

  const hotstarMod = await loadModule('src/content/title-detectors/hotstar.js');
  setDom({
    hostname: 'www.jiohotstar.com',
    pathname: '/in/shows/the-night-manager/1260128382',
    title: 'S1 E2 • The Night Manager - Watch on JioHotstar',
  });
  const hsRes = hotstarMod.hotstarDetector.detect();
  assert.strictEqual(hsRes.title, 'The Night Manager');
  assert.strictEqual(hsRes.type, 'tv');

  const tmdbMod = await loadModule('src/background/tmdb-client.js');
  const tmdb = new tmdbMod.TMDBClient();
  const shogunDemo = tmdb._matchDemoTitle('Shōgun');
  assert(shogunDemo && shogunDemo.title === 'Shōgun', 'diacritic-normalized demo match should find Shōgun');
  const brahmastraDemo = tmdb._matchDemoTitle('Brahmāstra: Part One – Shiva');
  assert(brahmastraDemo && brahmastraDemo.id === 496331, 'punctuation-normalized demo match should find Brahmāstra');

  const genericMod = await loadModule('src/content/title-detectors/generic.js');
  setDom({
    hostname: 'www.streambox.to',
    pathname: '/watch/breaking-bad-s01e01',
    title: 'Breaking Bad S01E01 - Watch on streambox.to',
  });
  const genericRes = genericMod.genericDetector.detect();
  assert.strictEqual(genericRes.title, 'Breaking Bad', 'genericDetector should strip host without "undefined"');
  assert.strictEqual(genericRes.type, 'tv');
  assert.strictEqual(genericRes.season, 1);
  assert.strictEqual(genericRes.episode, 1);

  const candidates = tmdb._getQueryCandidates('Breaking Bad | Say My Name');
  assert.deepStrictEqual(candidates, ['Breaking Bad | Say My Name', 'Breaking Bad']);

  const origFetch = globalThis.fetch;
  globalThis.chrome = {
    storage: {
      local: {
        async get() { return {}; },
        async set() {},
        async remove() {},
      },
    },
  };
  globalThis.fetch = async (url) => {
    if (String(url).includes('api.tvmaze.com/singlesearch/shows')) {
      return {
        ok: true,
        async json() {
          return {
            id: 169,
            name: 'Breaking Bad',
            _embedded: {
              cast: [
                {
                  person: {
                    id: 101,
                    name: 'Bryan Cranston',
                    birthday: '1956-03-07',
                    image: { medium: 'http://static.tvmaze.com/uploads/images/medium_portrait/0/1.jpg' },
                  },
                  character: { name: 'Walter White' },
                },
              ],
            },
          };
        },
      };
    }
    return { ok: false };
  };
  try {
    const publicShow = await tmdb.getCastForTitle('Breaking Bad | Say My Name', null, 'tv');
    assert(publicShow && publicShow.title === 'Breaking Bad', 'keyless TVMaze fallback should resolve Breaking Bad');
    assert.strictEqual(publicShow.cast.length, 1);
    assert.strictEqual(publicShow.cast[0].name, 'Bryan Cranston');
    assert.strictEqual(publicShow.cast[0].profileUrl, 'https://static.tvmaze.com/uploads/images/medium_portrait/0/1.jpg');
  } finally {
    globalThis.fetch = origFetch;
  }

  assert.strictEqual(tmdb._normalizeApiKey('  "Bearer eyJabc.123"  '), 'eyJabc.123', 'should strip Bearer prefix and quotes');
  const ranked = tmdb._rankSearchResults([
    { id: 1, name: 'The Night Manager', media_type: 'tv', first_air_date: '2016-02-21', popularity: 20, vote_count: 350, poster_path: '/a.jpg' },
    { id: 2, name: 'The Night Manager', media_type: 'tv', first_air_date: '2023-02-17', popularity: 55, vote_count: 900, poster_path: '/b.jpg' },
    { id: 3, name: 'The Night Manager Documentary', media_type: 'movie', release_date: '2020-01-01', popularity: 1, vote_count: 2 },
  ], 'The Night Manager', 2023, 'tv');
  assert.strictEqual(ranked.best.id, 2, 'ranking should prefer year + popularity match');
  assert.strictEqual(ranked.alternates.length, 2, 'ranking should expose alternate matches for switching');

  setDom({
    hostname: 'www.youtube.com',
    pathname: '/watch',
    selectors: {
      'h1.ytd-watch-metadata yt-formatted-string': { textContent: 'Mirzapur - Kaleen Bhaiya' },
      '#description-inline-expander': { textContent: 'Watch the hit Amazon Prime Video web series Mirzapur starring Pankaj Tripathi.' },
    },
  });
  const ytDesc = ytMod.youtubeDetector.detect();
  assert.strictEqual(ytDesc.isNonMovieContent, false, 'film/OTT description signal should allow show detection');

  // --- Height & career stats tests ---
  globalThis.fetch = async (url) => {
    if (String(url).includes('query.wikidata.org/sparql')) {
      return {
        ok: true,
        async json() {
          return { results: { bindings: [{ m: { value: '1.78' } }] } };
        },
      };
    }
    if (String(url).includes('en.wikipedia.org/w/api.php')) {
      return {
        ok: true,
        async json() {
          return {
            query: {
              pages: {
                1: {
                  revisions: [{ '*': '{{Infobox person\n| name = Tom Vaughan-Lawlor\n| height = {{height|ft=5|in=10}}\n}}' }],
                },
              },
            },
          };
        },
      };
    }
    return { ok: false };
  };
  try {
    const detailsWithHeight = await tmdb.getPersonDetails(1083010, 'Aditya Roy Kapur');
    assert.strictEqual(detailsWithHeight.heightCm, 178, 'should extract normalized height from Wikidata SPARQL');
    assert(detailsWithHeight.stats && detailsWithHeight.stats.totalCredits >= 5, 'should compute career stats');
    assert.strictEqual(detailsWithHeight.stats.timeline.length, 6, 'should build 6 career timeline buckets');
    const wikiHeight = await tmdb._fetchWikipediaHeightCm('Tom Vaughan-Lawlor');
    assert.strictEqual(wikiHeight, 178, 'should parse Wikipedia infobox {{height|ft=5|in=10}}');
  } finally {
    globalThis.fetch = origFetch;
  }

  console.log('[wos] Basic logic tests passed.');
}

main().catch((error) => {
  console.error('[wos] Tests failed:', error);
  process.exit(1);
});
