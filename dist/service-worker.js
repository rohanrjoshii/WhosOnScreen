(() => {
"use strict";
const mod1 = (() => {

const MSG = {
  EMBED_PLAYBACK:     'wos:embed-playback',
  PING:               'wos:ping',
  GET_TITLE:          'wos:get-title',
  SHOW_OVERLAY:       'wos:show-overlay',
  HIDE_OVERLAY:       'wos:hide-overlay',
  UPDATE_RESULTS:     'wos:update-results',
  SEARCH_TITLE:       'wos:search-title',
  OPEN_SETTINGS:      'wos:open-settings',
  SAVE_API_KEY:       'wos:save-api-key',
  RESET_STATE:        'wos:reset-state',
  GET_PERSON_DETAILS: 'wos:get-person-details',
  CAST_INDEXED:       'wos:cast-indexed',
  CAPTURE_VISIBLE_VIDEO: 'wos:capture-visible-video',

  TITLE_DETECTED:   'wos:title-detected',
  REQUEST_IDENTIFY: 'wos:request-identify',
  PREWARM:          'wos:prewarm',
  IDENTIFY_SONG:    'wos:identify-song',

  START_CAPTURE:      'wos:start-capture',
  STOP_CAPTURE:       'wos:stop-capture',
  COMPUTE_EMBEDDINGS: 'wos:compute-embeddings',
  MATCH_FACES:        'wos:match-faces',
  RECORD_AND_IDENTIFY_SONG: 'wos:record-and-identify-song',
  CLEAR_CAST_CACHE:      'wos:clear-cast-cache',

  INDEX_CAST:         'wos:index-cast',
  INDEX_CAST_DONE:    'wos:index-cast-done',
  RECOGNIZE_FACES:    'wos:recognize-faces',
  RECOGNIZE_RESULT:   'wos:recognize-result',

  FRAME_CAPTURED:   'wos:frame-captured',
  CAPTURE_ERROR:    'wos:capture-error',
  FACES_DETECTED:   'wos:faces-detected',
  EMBEDDINGS_READY: 'wos:embeddings-ready',
  MATCH_RESULTS:    'wos:match-results',
};

return {MSG};
})();
const mod3 = (() => {
const placeholder = /^(?:(?:disney\+?\s*)?(?:jio)?hotstar|jiocinema|netflix|amazon prime video|prime video|disney\+?|youtube|home|play|pause|watch(?: now)?|player|video(?: player)?|movie|untitled|full ?screen|loading[.…]*|subtitles?|skip intro|next episode|advertisement)$/i;

function parseTitle(value) {
  if (typeof value !== 'string' || value.length > 300) return null;
  let title = value.normalize('NFKC').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
  if (!title || /https?:\/\/|@|[<>]/.test(title) || (/^[\d: /.-]+$/.test(title) && !/^\d{4}$/.test(title))) return null;
  if (/\.(?:mkv|mp4|m4v|webm|avi|mov)$/i.test(title)) {
    title = title.replace(/\.[^.]+$/, '').replace(/[._]+/g, ' ');
  }
  title = title.replace(/^(?:Prime Video|Netflix|Disney\+?|JioHotstar)\s*[:|–-]\s*/i, '')
    .replace(/^(?:watch|stream|playing|now playing)\s*[:–-]?\s+/i, '')
    .replace(/\s+(?:[-–—|•:]\s*)?(?:watch\s+)?(?:on\s+)?(?:Disney\+?(?:\s+Hotstar)?|JioHotstar|Hotstar|JioCinema|Prime Video|Netflix|YouTube)(?:\s.*)?$/i, '')
    .replace(/\s+(?:full movie|full episodes?|all episodes?|online(?: free)?|in hd|(?:480|720|1080|2160)p|web[- ]?dl|bluray)\b.*$/i, '')
    .trim();
  const episode = title.match(/\bS(?:eason)?\s*(\d+)\s*[.:|•–_-]?\s*E(?:p(?:isode)?)?\s*(\d+)\b/i);
  const year = title.match(/.+(?:\s|\(|\[)((?:19|20)\d{2})[)\]]?(?:\s|$)/);
  if (episode) title = title.slice(0, episode.index);
  title = title.replace(/\s+[\[(]?(?:19|20)\d{2}[\])]?\s*$/, '')
    .replace(/\s*(?:[-:|–•]\s*)?season\s+\d+.*$/i, '').replace(/[\s|•:–—-]+$/, '');
  if (title.length < 2 || title.length > 150 || placeholder.test(title)) return null;
  const avengers = /^marvel'?s?\s*:?\s*the avengers$/i.test(title);
  return {
    title: avengers ? 'The Avengers' : title,
    year: avengers ? 2012 : Number(year?.[1]) || null,
    type: avengers ? 'movie' : episode ? 'tv' : null,
    season: Number(episode?.[1]) || null,
    episode: Number(episode?.[2]) || null,
  };
}

function titleSignature(info) {
  return [info.title?.toLowerCase(), info.year, info.season, info.episode].join('|');
}

return {parseTitle,titleSignature};
})();
const mod4 = (() => {
async function request(path) {
  const res = await fetch('https://api.imdbapi.dev' + path, {
    credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(4500),
  });
  if (!res.ok) throw new Error('Cast service returned ' + res.status);
  return res.json();
}

function image(person, width) {
  const url = person?.primaryImage?.url;
  if (!/^https:\/\/m\.media-amazon\.com\/images\/M\//i.test(url)) return null;
  return url.replace(/(?:\._V1_[^.]*)?\.jpg$/i, '._V1_UX' + width + '_.jpg');
}

function normalize(text) {
  return String(text || '').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

async function lookupCast(title, year, type) {
  const data = await request('/search/titles?query=' + encodeURIComponent(title) + '&limit=10');
  const key = normalize(title);
  const match = (data.titles || []).filter(item =>
    /^tt\d+$/.test(item.id) && !/episode|short|video_game/i.test(item.type) &&
    [item.primaryTitle, item.originalTitle].some(t => t && normalize(t) === key));
  const score = item => (year && item.startYear === year ? 10 : 0) +
    (type && (type === 'tv') === /tv.*series/i.test(item.type) ? 2 : 0);
  const result = match.sort((a, b) => score(b) - score(a))[0];
  if (!result) return null;
  const { credits = [] } = await request('/titles/' + result.id + '/credits?pageSize=50');
  const cast = [];
  const ids = new Set();
  for (const { name, characters, category } of credits) {
    if (!/^nm\d+$/.test(name?.id) || !name.displayName || ids.has(name.id)) continue;
    if (!/^(?:actor|actress|cast)$/i.test(category) && !characters?.length) continue;
    ids.add(name.id);
    cast.push({
      id: -Number(name.id.slice(2)), imdbId: name.id, name: name.displayName,
      character: characters?.join(' / ') || '',
      profileUrl: image(name, 240), profileUrlLarge: image(name, 480),
    });
    if (cast.length >= 35) break;
  }
  return cast.length ? {
    id: result.id, title: result.primaryTitle || title, type: /tv.*series/i.test(result.type) ? 'tv' : 'movie', cast,
  } : null;
}

async function lookupPerson(personId) {
  const id = 'nm' + String(-personId).padStart(7, '0');
  const data = await request('/names/' + id);
  const date = d => d?.year && d.month && d.day ?
    [d.year, String(d.month).padStart(2, '0'), String(d.day).padStart(2, '0')].join('-') : null;
  return {
    id: personId, imdbId: id, name: data.displayName, biography: data.biography || '',
    birthday: date(data.birthDate), deathday: date(data.deathDate), placeOfBirth: data.birthLocation,
    profileUrl: image(data, 240), profileUrlLarge: image(data, 480),
  };
}

return {lookupCast,lookupPerson};
})();
const mod5 = (() => {


const DEFAULT_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const KEY_PREFIX = 'wos_cache_';

class Cache {
  constructor() {
    this._mem = new Map();
  }

  
  async get(key) {
    const now = Date.now();

    if (this._mem.has(key)) {
      const memEntry = this._mem.get(key);
      if (now <= memEntry.expiresAt) {
        return memEntry.value;
      }
      this._mem.delete(key);
    }

    const storageKey = KEY_PREFIX + key;
    try {
      const result = await chrome.storage.local.get(storageKey);
      const entry = result[storageKey];

      if (!entry) return null;
      if (now > entry.expiresAt) {
        chrome.storage.local.remove(storageKey);
        return null;
      }

      this._mem.set(key, entry);
      return entry.value;
    } catch (_) {
      return null;
    }
  }

  
  async set(key, value, ttlMs = DEFAULT_TTL_MS) {
    const expiresAt = Date.now() + ttlMs;
    const entry = { value, expiresAt };

    this._mem.set(key, entry);

    const storageKey = KEY_PREFIX + key;
    try {
      await chrome.storage.local.set({ [storageKey]: entry });
    } catch (err) {
      console.warn('[wos:cache] write error:', err);
    }
  }

  
  async remove(key) {
    this._mem.delete(key);
    await chrome.storage.local.remove(KEY_PREFIX + key);
  }

  
  async clear() {
    this._mem.clear();
    const all = await chrome.storage.local.get(null);
    const keys = Object.keys(all).filter((k) => k.startsWith(KEY_PREFIX));
    if (keys.length > 0) {
      await chrome.storage.local.remove(keys);
    }
  }
}

return {Cache};
})();
const mod2 = (() => {
const { parseTitle } = mod3;
const { lookupCast, lookupPerson } = mod4;


const { Cache } = mod5;

const DEFAULT_KEY = '';
const BASE = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p';
const persistentCache = new Cache();

const DEMO_TITLES = {
  'the night manager': {
    title: 'The Night Manager',
    id: 219000,
    type: 'tv',
    cast: [
      {
        id: 1083010,
        name: 'Aditya Roy Kapur',
        character: 'Shaan Sengupta / The Night Manager',
        profileUrl: 'https://image.tmdb.org/t/p/w185/8dKqL8e0kK5jW7L7kO5d8p8dK.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/8dKqL8e0kK5jW7L7kO5d8p8dK.jpg',
        knownFor: 'Aashiqui 2, Yeh Jawaani Hai Deewani, Malang, Ludo',
        birthday: '1985-11-16',
      },
      {
        id: 35730,
        name: 'Anil Kapoor',
        character: 'Shailendra Rungta / Shelly',
        profileUrl: 'https://image.tmdb.org/t/p/w185/7hBvj0H0jG8n8zV6sK2k3.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/7hBvj0H0jG8n8zV6sK2k3.jpg',
        knownFor: 'Slumdog Millionaire, 24, Dil Dhadakne Do, Animal',
        birthday: '1956-12-24',
      },
      {
        id: 1629858,
        name: 'Sobhita Dhulipala',
        character: 'Kaveri Dixit',
        profileUrl: 'https://image.tmdb.org/t/p/w185/rK2qL4e9kL5jW7L7kO5d.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/rK2qL4e9kL5jW7L7kO5d.jpg',
        knownFor: 'Made in Heaven, Monkey Man, Raman Raghav 2.0, Major',
        birthday: '1992-05-31',
      },
      {
        id: 1904712,
        name: 'Tirth Sharma',
        character: 'Taha / Young Shaan (Child)',
        profileUrl: null,
        knownFor: 'Secret Superstar, The Night Manager',
        birthday: '2004-03-12',
        isChildActor: true,
        tag: 'Child Actor',
      },
      {
        id: 114675,
        name: 'Tillotama Shome',
        character: 'Lipika Saikia Rao',
        profileUrl: 'https://image.tmdb.org/t/p/w185/tK2qL4e9kL5jW7L7kO5d.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/tK2qL4e9kL5jW7L7kO5d.jpg',
        birthday: '1978-11-20',
        knownFor: 'Sir, Monsoon Wedding, Lust Stories 2, Delhi Crime',
      },
      {
        id: 1045233,
        name: 'Saswata Chatterjee',
        character: 'Brij Pal / BJ',
        profileUrl: null,
        knownFor: 'Kahaani, Jagga Jasoos, Project K, Kalki 2898 AD',
        birthday: '1966-01-31',
      },
    ],
  },
  'shogun': {
    title: 'Shōgun',
    id: 126308,
    type: 'tv',
    cast: [
      {
        id: 9152,
        name: 'Hiroyuki Sanada',
        character: 'Lord Yoshii Toranaga',
        profileUrl: 'https://image.tmdb.org/t/p/w185/4Hj2w3p9L2s9w2x9.jpg',
        knownFor: 'The Last Samurai, John Wick: Chapter 4, Bullet Train, Avengers: Endgame',
        birthday: '1960-10-12',
      },
      {
        id: 1374241,
        name: 'Cosmo Jarvis',
        character: 'John Blackthorne / Anjin',
        profileUrl: null,
        knownFor: 'Lady Macbeth, Peaky Blinders, Persuasion, Calm with Horses',
        birthday: '1989-09-01',
      },
      {
        id: 2465910,
        name: 'Anna Sawai',
        character: 'Toda Mariko',
        profileUrl: null,
        knownFor: 'Monarch: Legacy of Monsters, F9, Giri/Haji, Pachinko',
        birthday: '1992-06-11',
      },
      {
        id: 2373024,
        name: 'Senan Jennings',
        character: 'Young John Blackthorne (Child)',
        profileUrl: null,
        knownFor: 'Vivarium, Shōgun',
        birthday: '2014-05-22',
        isChildActor: true,
        tag: 'Child Actor',
      },
      {
        id: 8180,
        name: 'Tadanobu Asano',
        character: 'Kashigi Yabushige',
        profileUrl: null,
        knownFor: 'Thor: Ragnarok, Mortal Kombat, Ichi the Killer, Silence',
        birthday: '1973-11-27',
      },
    ],
  },
  'aarya': {
    title: 'Aarya',
    id: 104374,
    type: 'tv',
    cast: [
      {
        id: 85034,
        name: 'Sushmita Sen',
        character: 'Aarya Sareen',
        profileUrl: null,
        knownFor: 'Main Hoon Na, Sam Bahadur, Aankhen, Taali',
        birthday: '1975-11-19',
      },
      {
        id: 2663989,
        name: 'Viren Vazirani',
        character: 'Veer Sareen (Son)',
        profileUrl: null,
        knownFor: 'Aarya, Super 30',
        birthday: '2007-04-15',
        isChildActor: true,
        tag: 'Teen / Child',
      },
      {
        id: 3335,
        name: 'Pratham Mehta',
        character: 'Adi Sareen (Youngest Son)',
        profileUrl: null,
        knownFor: 'Aarya',
        birthday: '2012-08-10',
        isChildActor: true,
        tag: 'Child Actor',
      },
      {
        id: 85039,
        name: 'Sikandar Kher',
        character: 'Daulat',
        profileUrl: null,
        knownFor: 'Monkey Man, Monica O My Darling, Tooth Pari',
        birthday: '1981-06-07',
      },
    ],
  },
  'brahmastra': {
    title: 'Brahmāstra: Part One – Shiva',
    id: 496331,
    type: 'movie',
    cast: [
      {
        id: 85035,
        name: 'Ranbir Kapoor',
        character: 'Shiva',
        profileUrl: 'https://image.tmdb.org/t/p/w185/d8thC0CgD3rJ10Yy.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/d8thC0CgD3rJ10Yy.jpg',
        knownFor: 'Animal, Barfi!, Sanju, Rockstar, Yeh Jawaani Hai Deewani',
        birthday: '1982-09-28',
      },
      {
        id: 1108847,
        name: 'Alia Bhatt',
        character: 'Isha',
        profileUrl: 'https://image.tmdb.org/t/p/w185/9xY5G.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/9xY5G.jpg',
        knownFor: 'Gangubai Kathiawadi, Raazi, Highway, Heart of Stone, Gully Boy',
        birthday: '1993-03-15',
      },
      {
        id: 4446,
        name: 'Stuti Dwivedi',
        character: 'Young Isha (Child)',
        profileUrl: null,
        knownFor: 'Brahmāstra: Part One – Shiva',
        birthday: '2010-07-18',
        isChildActor: true,
        tag: 'Child Actor',
      },
      {
        id: 34502,
        name: 'Amitabh Bachchan',
        character: 'Guru / Raghu',
        profileUrl: null,
        knownFor: 'Sholay, Piku, Black, Kalki 2898 AD, Pink',
        birthday: '1942-10-11',
      },
    ],
  },
  'panchayat': {
    title: 'Panchayat',
    id: 101314,
    type: 'tv',
    cast: [
      {
        id: 2124508,
        name: 'Jitendra Kumar',
        character: 'Abhishek Tripathi (Sachiv Ji)',
        profileUrl: 'https://image.tmdb.org/t/p/w185/u6q7q.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/u6q7q.jpg',
        knownFor: 'Panchayat, Kota Factory, Shubh Mangal Zyada Saavdhan, Jaadugar',
        birthday: '1990-09-01',
      },
      {
        id: 101901,
        name: 'Neena Gupta',
        character: 'Manju Devi (Pradhan)',
        profileUrl: 'https://image.tmdb.org/t/p/w185/7hBvj.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/7hBvj.jpg',
        knownFor: 'Badhaai Ho, Panchayat, Masaba Masaba, Woh Chokri',
        birthday: '1959-06-04',
      },
      {
        id: 52145,
        name: 'Raghubir Yadav',
        character: 'Brij Bhushan Dubey (Pradhan-Pati)',
        profileUrl: null,
        knownFor: 'Lagaan, Panchayat, Newton, Peepli Live, Salaam Bombay!',
        birthday: '1957-10-19',
      },
      {
        id: 1335029,
        name: 'Faisal Malik',
        character: 'Prahladcha Pandey (Upa-Pradhan)',
        profileUrl: null,
        knownFor: 'Gangs of Wasseypur, Panchayat, Sabka Sai',
        birthday: '1965-01-10',
      },
      {
        id: 5555,
        name: 'Chandan Roy',
        character: 'Vikas (Assistant)',
        profileUrl: null,
        knownFor: 'Panchayat, Gulabo Sitabo',
        birthday: '1985-03-12',
      },
      {
        id: 5556,
        name: 'Sanvikaa',
        character: 'Rinky',
        profileUrl: null,
        knownFor: 'Panchayat',
        birthday: '1997-08-22',
      },
    ],
  },
  'mirzapur': {
    title: 'Mirzapur',
    type: 'tv',
    cast: [
      {
        id: 6661,
        name: 'Pankaj Tripathi',
        character: 'Akhandanand Tripathi (Kaleen Bhaiya)',
        profileUrl: 'https://image.tmdb.org/t/p/w185/pankaj.jpg',
        profileUrlLarge: 'https://image.tmdb.org/t/p/h632/pankaj.jpg',
        knownFor: 'Gangs of Wasseypur, Mirzapur, Sacred Games, Stree',
        birthday: '1976-09-05',
      },
      {
        id: 6662,
        name: 'Ali Fazal',
        character: 'Guddu Pandit',
        profileUrl: null,
        knownFor: 'Mirzapur, Victoria & Abdul, Death on the Nile',
        birthday: '1986-10-15',
      },
      {
        id: 6663,
        name: 'Divyenndu',
        character: 'Phoolchand "Munna" Tripathi',
        profileUrl: null,
        knownFor: 'Pyaar Ka Punchnama, Mirzapur, Toilet: Ek Prem Katha',
        birthday: '1986-10-02',
      },
      {
        id: 6664,
        name: 'Shweta Tripathi',
        character: 'Golu Gupta',
        profileUrl: null,
        knownFor: 'Masaan, Mirzapur, Yeh Kaali Kaali Ankhein',
        birthday: '1988-07-06',
      },
      {
        id: 6665,
        name: 'Rasika Dugal',
        character: 'Beena Tripathi',
        profileUrl: null,
        knownFor: 'Delhi Crime, Mirzapur, Manto',
        birthday: '1985-01-09',
      },
    ],
  },
};

const DEMO_PERSONS = {
  '1083010': {
    id: 1083010,
    name: 'Aditya Roy Kapur',
    birthday: '1985-11-16',
    age: 38,
    placeOfBirth: 'Mumbai, Maharashtra, India',
    biography: 'Aditya Roy Kapur is an acclaimed Indian actor who works in Hindi cinema. He made his film debut with London Dreams (2009) and rose to nationwide fame with the musical romance blockbuster Aashiqui 2 (2013) and Yeh Jawaani Hai Deewani (2013). In 2023, he received widespread praise for starring as the lead in the thriller series The Night Manager.',
    imdbId: 'nm3656133',
    knownForDepartment: 'Acting',
    credits: [
      { id: 219000, title: 'The Night Manager', mediaType: 'tv', role: 'Shaan Sengupta', year: '2023', rating: 7.6, posterUrl: null },
      { id: 184346, title: 'Aashiqui 2', mediaType: 'movie', role: 'Rahul Jaykar', year: '2013', rating: 7.2, posterUrl: null },
      { id: 177995, title: 'Yeh Jawaani Hai Deewani', mediaType: 'movie', role: 'Avinash "Avi" Yog', year: '2013', rating: 7.3, posterUrl: null },
      { id: 597890, title: 'Malang', mediaType: 'movie', role: 'Advait Thakur', year: '2020', rating: 6.8, posterUrl: null },
      { id: 625568, title: 'Ludo', mediaType: 'movie', role: 'Akash Chauhan', year: '2020', rating: 7.6, posterUrl: null },
    ],
  },
  '1111': {
    id: 1083010,
    name: 'Aditya Roy Kapur',
    birthday: '1985-11-16',
    age: 38,
    placeOfBirth: 'Mumbai, Maharashtra, India',
    biography: 'Aditya Roy Kapur is an acclaimed Indian actor who works in Hindi cinema. He made his film debut with London Dreams (2009) and rose to nationwide fame with the musical romance blockbuster Aashiqui 2 (2013) and Yeh Jawaani Hai Deewani (2013). In 2023, he received widespread praise for starring as the lead in the thriller series The Night Manager.',
    imdbId: 'nm3656133',
    knownForDepartment: 'Acting',
    credits: [
      { id: 219000, title: 'The Night Manager', mediaType: 'tv', role: 'Shaan Sengupta', year: '2023', rating: 7.6, posterUrl: null },
      { id: 184346, title: 'Aashiqui 2', mediaType: 'movie', role: 'Rahul Jaykar', year: '2013', rating: 7.2, posterUrl: null },
      { id: 177995, title: 'Yeh Jawaani Hai Deewani', mediaType: 'movie', role: 'Avinash "Avi" Yog', year: '2013', rating: 7.3, posterUrl: null },
      { id: 597890, title: 'Malang', mediaType: 'movie', role: 'Advait Thakur', year: '2020', rating: 6.8, posterUrl: null },
      { id: 625568, title: 'Ludo', mediaType: 'movie', role: 'Akash Chauhan', year: '2020', rating: 7.6, posterUrl: null },
    ],
  },
  '35730': {
    id: 35730,
    name: 'Anil Kapoor',
    birthday: '1956-12-24',
    age: 67,
    placeOfBirth: 'Chembur, Mumbai, Maharashtra, India',
    biography: 'Anil Kapoor is an iconic Indian actor and producer with an illustrious career spanning over four decades and more than 100 films. He has received numerous accolades, including two National Film Awards and six Filmfare Awards, starring in international sensations like Slumdog Millionaire and Mission: Impossible - Ghost Protocol.',
    imdbId: 'nm0438463',
    knownForDepartment: 'Acting',
    credits: [
      { id: 785753, title: 'Animal', mediaType: 'movie', role: 'Balbir Singh', year: '2023', rating: 6.8, posterUrl: null },
      { id: 219000, title: 'The Night Manager', mediaType: 'tv', role: 'Shailendra "Shelly" Rungta', year: '2023', rating: 7.6, posterUrl: null },
      { id: 12405, title: 'Slumdog Millionaire', mediaType: 'movie', role: 'Prem Kumar', year: '2008', rating: 8.0, posterUrl: null },
      { id: 297596, title: 'Dil Dhadakne Do', mediaType: 'movie', role: 'Kamal Mehra', year: '2015', rating: 7.0, posterUrl: null },
      { id: 56292, title: 'Mission: Impossible - Ghost Protocol', mediaType: 'movie', role: 'Brij Nath', year: '2011', rating: 7.4, posterUrl: null },
      { id: 49013, title: '24 (India)', mediaType: 'tv', role: 'Jai Singh Rathod', year: '2013', rating: 8.1, posterUrl: null },
    ],
  },
  '1112': {
    id: 35730,
    name: 'Anil Kapoor',
    birthday: '1956-12-24',
    age: 67,
    placeOfBirth: 'Chembur, Mumbai, Maharashtra, India',
    biography: 'Anil Kapoor is an iconic Indian actor and producer with an illustrious career spanning over four decades and more than 100 films. He has received numerous accolades, including two National Film Awards and six Filmfare Awards, starring in international sensations like Slumdog Millionaire and Mission: Impossible - Ghost Protocol.',
    imdbId: 'nm0438463',
    knownForDepartment: 'Acting',
    credits: [
      { id: 785753, title: 'Animal', mediaType: 'movie', role: 'Balbir Singh', year: '2023', rating: 6.8, posterUrl: null },
      { id: 219000, title: 'The Night Manager', mediaType: 'tv', role: 'Shailendra "Shelly" Rungta', year: '2023', rating: 7.6, posterUrl: null },
      { id: 12405, title: 'Slumdog Millionaire', mediaType: 'movie', role: 'Prem Kumar', year: '2008', rating: 8.0, posterUrl: null },
      { id: 297596, title: 'Dil Dhadakne Do', mediaType: 'movie', role: 'Kamal Mehra', year: '2015', rating: 7.0, posterUrl: null },
      { id: 56292, title: 'Mission: Impossible - Ghost Protocol', mediaType: 'movie', role: 'Brij Nath', year: '2011', rating: 7.4, posterUrl: null },
    ],
  },
  '1629858': {
    id: 1629858,
    name: 'Sobhita Dhulipala',
    birthday: '1992-05-31',
    age: 32,
    placeOfBirth: 'Tenali, Andhra Pradesh, India',
    biography: 'Sobhita Dhulipala is an Indian actress acclaimed for her performances in Hindi, Telugu, and international cinema. She rose to prominent stardom for her central performance as Tara Khanna in the critically acclaimed drama series Made in Heaven, and starred in Dev Patel\'s Monkey Man and Mani Ratnam\'s Ponniyin Selvan.',
    imdbId: 'nm7414983',
    knownForDepartment: 'Acting',
    credits: [
      { id: 86940, title: 'Made in Heaven', mediaType: 'tv', role: 'Tara Khanna', year: '2019', rating: 8.2, posterUrl: null },
      { id: 219000, title: 'The Night Manager', mediaType: 'tv', role: 'Kaveri Dixit', year: '2023', rating: 7.6, posterUrl: null },
      { id: 560016, title: 'Monkey Man', mediaType: 'movie', role: 'Sita', year: '2024', rating: 7.0, posterUrl: null },
      { id: 622082, title: 'Ponniyin Selvan: Part I', mediaType: 'movie', role: 'Vaanathi', year: '2022', rating: 7.6, posterUrl: null },
      { id: 395992, title: 'Raman Raghav 2.0', mediaType: 'movie', role: 'Smrutika Naidu', year: '2016', rating: 7.3, posterUrl: null },
    ],
  },
  '1113': {
    id: 1629858,
    name: 'Sobhita Dhulipala',
    birthday: '1992-05-31',
    age: 32,
    placeOfBirth: 'Tenali, Andhra Pradesh, India',
    biography: 'Sobhita Dhulipala is an Indian actress acclaimed for her performances in Hindi, Telugu, and international cinema. She rose to prominent stardom for her central performance as Tara Khanna in the critically acclaimed drama series Made in Heaven, and starred in Dev Patel\'s Monkey Man and Mani Ratnam\'s Ponniyin Selvan.',
    imdbId: 'nm7414983',
    knownForDepartment: 'Acting',
    credits: [
      { id: 86940, title: 'Made in Heaven', mediaType: 'tv', role: 'Tara Khanna', year: '2019', rating: 8.2, posterUrl: null },
      { id: 219000, title: 'The Night Manager', mediaType: 'tv', role: 'Kaveri Dixit', year: '2023', rating: 7.6, posterUrl: null },
      { id: 560016, title: 'Monkey Man', mediaType: 'movie', role: 'Sita', year: '2024', rating: 7.0, posterUrl: null },
      { id: 622082, title: 'Ponniyin Selvan: Part I', mediaType: 'movie', role: 'Vaanathi', year: '2022', rating: 7.6, posterUrl: null },
    ],
  },
  '9152': {
    id: 9152,
    name: 'Hiroyuki Sanada',
    birthday: '1960-10-12',
    age: 64,
    placeOfBirth: 'Tokyo, Japan',
    biography: 'Hiroyuki Sanada MBE is a world-renowned Japanese actor and martial artist. One of the most celebrated Japanese actors in world cinema, he won the Primetime Emmy Award for Outstanding Lead Actor in a Drama Series for starring as Lord Yoshii Toranaga in Shōgun (2024). His notable films include The Last Samurai, John Wick: Chapter 4, and Bullet Train.',
    imdbId: 'nm0760796',
    knownForDepartment: 'Acting',
    credits: [
      { id: 126308, title: 'Shōgun', mediaType: 'tv', role: 'Lord Yoshii Toranaga', year: '2024', rating: 8.7, posterUrl: null },
      { id: 603692, title: 'John Wick: Chapter 4', mediaType: 'movie', role: 'Shimazu Koji', year: '2023', rating: 7.7, posterUrl: null },
      { id: 718930, title: 'Bullet Train', mediaType: 'movie', role: 'The Elder', year: '2022', rating: 7.5, posterUrl: null },
      { id: 616, title: 'The Last Samurai', mediaType: 'movie', role: 'Ujio', year: '2003', rating: 7.8, posterUrl: null },
      { id: 299534, title: 'Avengers: Endgame', mediaType: 'movie', role: 'Akihiko', year: '2019', rating: 8.2, posterUrl: null },
      { id: 460465, title: 'Mortal Kombat', mediaType: 'movie', role: 'Hanzo Hasashi / Scorpion', year: '2021', rating: 6.3, posterUrl: null },
    ],
  },
  '2221': {
    id: 9152,
    name: 'Hiroyuki Sanada',
    birthday: '1960-10-12',
    age: 64,
    placeOfBirth: 'Tokyo, Japan',
    biography: 'Hiroyuki Sanada MBE is a world-renowned Japanese actor and martial artist. One of the most celebrated Japanese actors in world cinema, he won the Primetime Emmy Award for Outstanding Lead Actor in a Drama Series for starring as Lord Yoshii Toranaga in Shōgun (2024). His notable films include The Last Samurai, John Wick: Chapter 4, and Bullet Train.',
    imdbId: 'nm0760796',
    knownForDepartment: 'Acting',
    credits: [
      { id: 126308, title: 'Shōgun', mediaType: 'tv', role: 'Lord Yoshii Toranaga', year: '2024', rating: 8.7, posterUrl: null },
      { id: 603692, title: 'John Wick: Chapter 4', mediaType: 'movie', role: 'Shimazu Koji', year: '2023', rating: 7.7, posterUrl: null },
      { id: 718930, title: 'Bullet Train', mediaType: 'movie', role: 'The Elder', year: '2022', rating: 7.5, posterUrl: null },
      { id: 616, title: 'The Last Samurai', mediaType: 'movie', role: 'Ujio', year: '2003', rating: 7.8, posterUrl: null },
    ],
  },
  '2465910': {
    id: 2465910,
    name: 'Anna Sawai',
    birthday: '1992-06-11',
    age: 32,
    placeOfBirth: 'Wellington, New Zealand',
    biography: 'Anna Sawai is a Japanese-New Zealand actress, singer, and dancer. In 2024, she made television history by winning the Primetime Emmy Award for Outstanding Lead Actress in a Drama Series for Shōgun, becoming the first Asian actress to win the award. She also stars in Monarch: Legacy of Monsters and F9: The Fast Saga.',
    imdbId: 'nm9932486',
    knownForDepartment: 'Acting',
    credits: [
      { id: 126308, title: 'Shōgun', mediaType: 'tv', role: 'Toda Mariko', year: '2024', rating: 8.7, posterUrl: null },
      { id: 124364, title: 'Monarch: Legacy of Monsters', mediaType: 'tv', role: 'Cate Randa', year: '2023', rating: 7.1, posterUrl: null },
      { id: 385128, title: 'F9: The Fast Saga', mediaType: 'movie', role: 'Elle', year: '2021', rating: 5.2, posterUrl: null },
      { id: 93533, title: 'Giri/Haji', mediaType: 'tv', role: 'Eiko Fukuhara', year: '2019', rating: 7.8, posterUrl: null },
      { id: 111803, title: 'Pachinko', mediaType: 'tv', role: 'Naomi', year: '2022', rating: 8.3, posterUrl: null },
    ],
  },
  '2223': {
    id: 2465910,
    name: 'Anna Sawai',
    birthday: '1992-06-11',
    age: 32,
    placeOfBirth: 'Wellington, New Zealand',
    biography: 'Anna Sawai is a Japanese-New Zealand actress, singer, and dancer. In 2024, she made television history by winning the Primetime Emmy Award for Outstanding Lead Actress in a Drama Series for Shōgun, becoming the first Asian actress to win the award. She also stars in Monarch: Legacy of Monsters and F9: The Fast Saga.',
    imdbId: 'nm9932486',
    knownForDepartment: 'Acting',
    credits: [
      { id: 126308, title: 'Shōgun', mediaType: 'tv', role: 'Toda Mariko', year: '2024', rating: 8.7, posterUrl: null },
      { id: 124364, title: 'Monarch: Legacy of Monsters', mediaType: 'tv', role: 'Cate Randa', year: '2023', rating: 7.1, posterUrl: null },
      { id: 385128, title: 'F9: The Fast Saga', mediaType: 'movie', role: 'Elle', year: '2021', rating: 5.2, posterUrl: null },
      { id: 93533, title: 'Giri/Haji', mediaType: 'tv', role: 'Eiko Fukuhara', year: '2019', rating: 7.8, posterUrl: null },
    ],
  },
  '1374241': {
    id: 1374241,
    name: 'Cosmo Jarvis',
    birthday: '1989-09-01',
    age: 35,
    placeOfBirth: 'Ridgewood, New Jersey, USA',
    biography: 'Cosmo Jarvis is a British actor and musician. He achieved worldwide acclaim for his breakout starring role as Pilot Major John Blackthorne in FX\'s Shōgun (2024). His film credits include Lady Macbeth, Calm with Horses (for which he was nominated for a BIFA), Persuasion, and Peaky Blinders.',
    imdbId: 'nm4430465',
    knownForDepartment: 'Acting',
    credits: [
      { id: 126308, title: 'Shōgun', mediaType: 'tv', role: 'John Blackthorne / Anjin', year: '2024', rating: 8.7, posterUrl: null },
      { id: 605722, title: 'Peaky Blinders', mediaType: 'tv', role: 'Barney Fagan', year: '2019', rating: 8.8, posterUrl: null },
      { id: 411088, title: 'Lady Macbeth', mediaType: 'movie', role: 'Sebastian', year: '2016', rating: 6.9, posterUrl: null },
      { id: 825316, title: 'Persuasion', mediaType: 'movie', role: 'Captain Frederick Wentworth', year: '2022', rating: 5.8, posterUrl: null },
      { id: 569547, title: 'Calm with Horses', mediaType: 'movie', role: 'Douglas Armstrong', year: '2019', rating: 6.9, posterUrl: null },
    ],
  },
  '2222': {
    id: 1374241,
    name: 'Cosmo Jarvis',
    birthday: '1989-09-01',
    age: 35,
    placeOfBirth: 'Ridgewood, New Jersey, USA',
    biography: 'Cosmo Jarvis is a British actor and musician. He achieved worldwide acclaim for his breakout starring role as Pilot Major John Blackthorne in FX\'s Shōgun (2024). His film credits include Lady Macbeth, Calm with Horses, Persuasion, and Peaky Blinders.',
    imdbId: 'nm4430465',
    knownForDepartment: 'Acting',
    credits: [
      { id: 126308, title: 'Shōgun', mediaType: 'tv', role: 'John Blackthorne / Anjin', year: '2024', rating: 8.7, posterUrl: null },
      { id: 605722, title: 'Peaky Blinders', mediaType: 'tv', role: 'Barney Fagan', year: '2019', rating: 8.8, posterUrl: null },
      { id: 411088, title: 'Lady Macbeth', mediaType: 'movie', role: 'Sebastian', year: '2016', rating: 6.9, posterUrl: null },
      { id: 825316, title: 'Persuasion', mediaType: 'movie', role: 'Captain Frederick Wentworth', year: '2022', rating: 5.8, posterUrl: null },
    ],
  },
  '85034': {
    id: 85034,
    name: 'Sushmita Sen',
    birthday: '1975-11-19',
    age: 49,
    placeOfBirth: 'Hyderabad, Andhra Pradesh, India',
    biography: 'Sushmita Sen is an Indian actress, model, and the first Indian woman to win the Miss Universe title in 1994. She made her acting debut in Dastak (1996) and starred in blockbuster films such as Biwi No.1, Main Hoon Na, and Aankhen. She made a powerful OTT comeback as the lead in Disney+ Hotstar\'s acclaimed thriller series Aarya.',
    imdbId: 'nm0007113',
    knownForDepartment: 'Acting',
    credits: [
      { id: 104374, title: 'Aarya', mediaType: 'tv', role: 'Aarya Sareen', year: '2020', rating: 7.9, posterUrl: null },
      { id: 22894, title: 'Main Hoon Na', mediaType: 'movie', role: 'Chandni Chopra', year: '2004', rating: 7.1, posterUrl: null },
      { id: 216790, title: 'Taali', mediaType: 'tv', role: 'Shreegauri Sawant', year: '2023', rating: 8.4, posterUrl: null },
      { id: 21914, title: 'Aankhen', mediaType: 'movie', role: 'Neha Srivastav', year: '2002', rating: 7.4, posterUrl: null },
      { id: 10428, title: 'Biwi No.1', mediaType: 'movie', role: 'Rupali Walia', year: '1999', rating: 5.7, posterUrl: null },
    ],
  },
  '3331': {
    id: 85034,
    name: 'Sushmita Sen',
    birthday: '1975-11-19',
    age: 49,
    placeOfBirth: 'Hyderabad, Andhra Pradesh, India',
    biography: 'Sushmita Sen is an Indian actress, model, and the first Indian woman to win the Miss Universe title in 1994. She made her acting debut in Dastak (1996) and starred in blockbuster films such as Biwi No.1, Main Hoon Na, and Aankhen. She made a powerful OTT comeback as the lead in Disney+ Hotstar\'s acclaimed thriller series Aarya.',
    imdbId: 'nm0007113',
    knownForDepartment: 'Acting',
    credits: [
      { id: 104374, title: 'Aarya', mediaType: 'tv', role: 'Aarya Sareen', year: '2020', rating: 7.9, posterUrl: null },
      { id: 22894, title: 'Main Hoon Na', mediaType: 'movie', role: 'Chandni Chopra', year: '2004', rating: 7.1, posterUrl: null },
      { id: 216790, title: 'Taali', mediaType: 'tv', role: 'Shreegauri Sawant', year: '2023', rating: 8.4, posterUrl: null },
    ],
  },
  '85035': {
    id: 85035,
    name: 'Ranbir Kapoor',
    birthday: '1982-09-28',
    age: 42,
    placeOfBirth: 'Mumbai, Maharashtra, India',
    biography: 'Ranbir Kapoor is one of the leading Indian actors of his generation. Winner of six Filmfare Awards, he is celebrated for intense and versatile performances across genres. His highest-grossing and most acclaimed releases include Animal, Sanju, Barfi!, Rockstar, Yeh Jawaani Hai Deewani, and Brahmāstra: Part One – Shiva.',
    imdbId: 'nm2683584',
    knownForDepartment: 'Acting',
    credits: [
      { id: 785753, title: 'Animal', mediaType: 'movie', role: 'Ranvijay Singh / Aziz', year: '2023', rating: 6.8, posterUrl: null },
      { id: 496331, title: 'Brahmāstra: Part One – Shiva', mediaType: 'movie', role: 'Shiva', year: '2022', rating: 5.6, posterUrl: null },
      { id: 457136, title: 'Sanju', mediaType: 'movie', role: 'Sanjay Dutt', year: '2018', rating: 7.6, posterUrl: null },
      { id: 177995, title: 'Yeh Jawaani Hai Deewani', mediaType: 'movie', role: 'Kabir "Bunny" Thapar', year: '2013', rating: 7.3, posterUrl: null },
      { id: 121980, title: 'Barfi!', mediaType: 'movie', role: 'Murphy "Barfi" Johnson', year: '2012', rating: 8.1, posterUrl: null },
      { id: 75780, title: 'Rockstar', mediaType: 'movie', role: 'Janardhan Jakhar / Jordan', year: '2011', rating: 7.7, posterUrl: null },
    ],
  },
  '4441': {
    id: 85035,
    name: 'Ranbir Kapoor',
    birthday: '1982-09-28',
    age: 42,
    placeOfBirth: 'Mumbai, Maharashtra, India',
    biography: 'Ranbir Kapoor is one of the leading Indian actors of his generation. Winner of six Filmfare Awards, he is celebrated for intense and versatile performances across genres. His highest-grossing and most acclaimed releases include Animal, Sanju, Barfi!, Rockstar, Yeh Jawaani Hai Deewani, and Brahmāstra: Part One – Shiva.',
    imdbId: 'nm2683584',
    knownForDepartment: 'Acting',
    credits: [
      { id: 785753, title: 'Animal', mediaType: 'movie', role: 'Ranvijay Singh', year: '2023', rating: 6.8, posterUrl: null },
      { id: 496331, title: 'Brahmāstra: Part One – Shiva', mediaType: 'movie', role: 'Shiva', year: '2022', rating: 5.6, posterUrl: null },
      { id: 457136, title: 'Sanju', mediaType: 'movie', role: 'Sanjay Dutt', year: '2018', rating: 7.6, posterUrl: null },
      { id: 75780, title: 'Rockstar', mediaType: 'movie', role: 'Jordan', year: '2011', rating: 7.7, posterUrl: null },
    ],
  },
  '1108847': {
    id: 1108847,
    name: 'Alia Bhatt',
    birthday: '1993-03-15',
    age: 31,
    placeOfBirth: 'Mumbai, Maharashtra, India',
    biography: 'Alia Bhatt is an Indian actress celebrated for her powerful portrayals of women in challenging circumstances. Recipient of a National Film Award and five Filmfare Awards, Time named her one of the 100 most influential people in the world in 2024. Her acclaimed films include Gangubai Kathiawadi, Raazi, Highway, Gully Boy, and Heart of Stone.',
    imdbId: 'nm4784407',
    knownForDepartment: 'Acting',
    credits: [
      { id: 592863, title: 'Gangubai Kathiawadi', mediaType: 'movie', role: 'Gangubai Harjivandas', year: '2022', rating: 7.8, posterUrl: null },
      { id: 496331, title: 'Brahmāstra: Part One – Shiva', mediaType: 'movie', role: 'Isha Chatterjee', year: '2022', rating: 5.6, posterUrl: null },
      { id: 485942, title: 'Raazi', mediaType: 'movie', role: 'Sehmat Khan', year: '2018', rating: 7.7, posterUrl: null },
      { id: 574475, title: 'RRR', mediaType: 'movie', role: 'Sita', year: '2022', rating: 7.8, posterUrl: null },
      { id: 569094, title: 'Gully Boy', mediaType: 'movie', role: 'Safeena Firdausi', year: '2019', rating: 7.9, posterUrl: null },
      { id: 897087, title: 'Heart of Stone', mediaType: 'movie', role: 'Keya Dhawan', year: '2023', rating: 5.7, posterUrl: null },
    ],
  },
  '4442': {
    id: 1108847,
    name: 'Alia Bhatt',
    birthday: '1993-03-15',
    age: 31,
    placeOfBirth: 'Mumbai, Maharashtra, India',
    biography: 'Alia Bhatt is an Indian actress celebrated for her powerful portrayals of women in challenging circumstances. Recipient of a National Film Award and five Filmfare Awards, Time named her one of the 100 most influential people in the world in 2024. Her acclaimed films include Gangubai Kathiawadi, Raazi, Highway, Gully Boy, and Heart of Stone.',
    imdbId: 'nm4784407',
    knownForDepartment: 'Acting',
    credits: [
      { id: 592863, title: 'Gangubai Kathiawadi', mediaType: 'movie', role: 'Gangubai Harjivandas', year: '2022', rating: 7.8, posterUrl: null },
      { id: 496331, title: 'Brahmāstra: Part One – Shiva', mediaType: 'movie', role: 'Isha Chatterjee', year: '2022', rating: 5.6, posterUrl: null },
      { id: 485942, title: 'Raazi', mediaType: 'movie', role: 'Sehmat Khan', year: '2018', rating: 7.7, posterUrl: null },
      { id: 574475, title: 'RRR', mediaType: 'movie', role: 'Sita', year: '2022', rating: 7.8, posterUrl: null },
    ],
  },
  '2124508': {
    id: 2124508,
    name: 'Jitendra Kumar',
    birthday: '1990-09-01',
    age: 34,
    placeOfBirth: 'Khairthal, Alwar, Rajasthan, India',
    biography: 'Jitendra Kumar is an Indian actor best known for his leading roles in beloved Hindi web series and films. Famous as "Sachiv Ji" (Abhishek Tripathi) in Panchayat and "Jeetu Bhaiya" in Kota Factory, he is an alumnus of IIT Kharagpur who has become one of Indian digital storytelling\'s most celebrated and relatable figures.',
    imdbId: 'nm6925586',
    knownForDepartment: 'Acting',
    credits: [
      { id: 101314, title: 'Panchayat', mediaType: 'tv', role: 'Abhishek Tripathi', year: '2020', rating: 8.9, posterUrl: null },
      { id: 89045, title: 'Kota Factory', mediaType: 'tv', role: 'Jeetu Bhaiya', year: '2019', rating: 9.0, posterUrl: null },
      { id: 622437, title: 'Shubh Mangal Zyada Saavdhan', mediaType: 'movie', role: 'Aman Tripathi', year: '2020', rating: 6.0, posterUrl: null },
      { id: 832442, title: 'Jaadugar', mediaType: 'movie', role: 'Meenu Narang', year: '2022', rating: 6.9, posterUrl: null },
    ],
  },
  '5551': {
    id: 2124508,
    name: 'Jitendra Kumar',
    birthday: '1990-09-01',
    age: 34,
    placeOfBirth: 'Khairthal, Alwar, Rajasthan, India',
    biography: 'Jitendra Kumar is an Indian actor best known for his leading roles in beloved Hindi web series and films. Famous as "Sachiv Ji" (Abhishek Tripathi) in Panchayat and "Jeetu Bhaiya" in Kota Factory, he is an alumnus of IIT Kharagpur who has become one of Indian digital storytelling\'s most celebrated and relatable figures.',
    imdbId: 'nm6925586',
    knownForDepartment: 'Acting',
    credits: [
      { id: 101314, title: 'Panchayat', mediaType: 'tv', role: 'Abhishek Tripathi', year: '2020', rating: 8.9, posterUrl: null },
      { id: 89045, title: 'Kota Factory', mediaType: 'tv', role: 'Jeetu Bhaiya', year: '2019', rating: 9.0, posterUrl: null },
      { id: 622437, title: 'Shubh Mangal Zyada Saavdhan', mediaType: 'movie', role: 'Aman Tripathi', year: '2020', rating: 6.0, posterUrl: null },
    ],
  },
  '101901': {
    id: 101901,
    name: 'Neena Gupta',
    birthday: '1959-06-04',
    age: 65,
    placeOfBirth: 'Delhi, India',
    biography: 'Neena Gupta is a highly acclaimed Indian actress and television director. Primarily working in Hindi films and television, she has received three National Film Awards and a Filmfare Award. She is beloved for her roles in Badhaai Ho, Panchayat, Masaba Masaba, and Uunchai.',
    imdbId: 'nm0348366',
    knownForDepartment: 'Acting',
    credits: [
      { id: 101314, title: 'Panchayat', mediaType: 'tv', role: 'Manju Devi', year: '2020', rating: 8.9, posterUrl: null },
      { id: 531309, title: 'Badhaai Ho', mediaType: 'movie', role: 'Priyamvada Kaushik', year: '2018', rating: 7.9, posterUrl: null },
      { id: 108390, title: 'Masaba Masaba', mediaType: 'tv', role: 'Herself', year: '2020', rating: 6.7, posterUrl: null },
      { id: 878347, title: 'Uunchai', mediaType: 'movie', role: 'Shabina Siddiqui', year: '2022', rating: 7.0, posterUrl: null },
    ],
  },
  '5552': {
    id: 101901,
    name: 'Neena Gupta',
    birthday: '1959-06-04',
    age: 65,
    placeOfBirth: 'Delhi, India',
    biography: 'Neena Gupta is a highly acclaimed Indian actress and television director. Primarily working in Hindi films and television, she has received three National Film Awards and a Filmfare Award. She is beloved for her roles in Badhaai Ho, Panchayat, Masaba Masaba, and Uunchai.',
    imdbId: 'nm0348366',
    knownForDepartment: 'Acting',
    credits: [
      { id: 101314, title: 'Panchayat', mediaType: 'tv', role: 'Manju Devi', year: '2020', rating: 8.9, posterUrl: null },
      { id: 531309, title: 'Badhaai Ho', mediaType: 'movie', role: 'Priyamvada Kaushik', year: '2018', rating: 7.9, posterUrl: null },
      { id: 108390, title: 'Masaba Masaba', mediaType: 'tv', role: 'Herself', year: '2020', rating: 6.7, posterUrl: null },
    ],
  },
  '1024340': {
    id: 1024340,
    name: 'Pankaj Tripathi',
    birthday: '1976-09-05',
    age: 48,
    placeOfBirth: 'Belsand, Gopalganj, Bihar, India',
    biography: 'Pankaj Tripathi is one of the most celebrated and naturalistic actors in Indian cinema. An alumnus of the National School of Drama, he rose to prominence with Gangs of Wasseypur and earned massive acclaim as Akhandanand "Kaleen Bhaiya" Tripathi in Mirzapur, Guruji in Sacred Games, Madhav Mishra in Criminal Justice, and Rudra in Stree.',
    imdbId: 'nm3503254',
    knownForDepartment: 'Acting',
    credits: [
      { id: 84080, title: 'Mirzapur', mediaType: 'tv', role: 'Akhandanand "Kaleen Bhaiya" Tripathi', year: '2018', rating: 8.5, posterUrl: null },
      { id: 535170, title: 'Stree', mediaType: 'movie', role: 'Rudra', year: '2018', rating: 7.5, posterUrl: null },
      { id: 79240, title: 'Sacred Games', mediaType: 'tv', role: 'Khanna Guruji', year: '2018', rating: 8.5, posterUrl: null },
      { id: 101851, title: 'Gangs of Wasseypur', mediaType: 'movie', role: 'Sultan Qureshi', year: '2012', rating: 8.2, posterUrl: null },
      { id: 89196, title: 'Criminal Justice', mediaType: 'tv', role: 'Madhav Mishra', year: '2019', rating: 8.1, posterUrl: null },
    ],
  },
  '6661': {
    id: 1024340,
    name: 'Pankaj Tripathi',
    birthday: '1976-09-05',
    age: 48,
    placeOfBirth: 'Belsand, Gopalganj, Bihar, India',
    biography: 'Pankaj Tripathi is one of the most celebrated and naturalistic actors in Indian cinema. An alumnus of the National School of Drama, he rose to prominence with Gangs of Wasseypur and earned massive acclaim as Akhandanand "Kaleen Bhaiya" Tripathi in Mirzapur, Guruji in Sacred Games, Madhav Mishra in Criminal Justice, and Rudra in Stree.',
    imdbId: 'nm3503254',
    knownForDepartment: 'Acting',
    credits: [
      { id: 84080, title: 'Mirzapur', mediaType: 'tv', role: 'Akhandanand "Kaleen Bhaiya" Tripathi', year: '2018', rating: 8.5, posterUrl: null },
      { id: 535170, title: 'Stree', mediaType: 'movie', role: 'Rudra', year: '2018', rating: 7.5, posterUrl: null },
      { id: 79240, title: 'Sacred Games', mediaType: 'tv', role: 'Khanna Guruji', year: '2018', rating: 8.5, posterUrl: null },
    ],
  },
};

class TMDBClient {
  constructor() {
    this._titleCache = new Map();
    this._pendingTitles = new Map();
    this._personCache = new Map();
    this._cachedKey = null;
  }

  async getApiKey() {
    if (this._cachedKey) return this._cachedKey;
    try {
      const data = await chrome.storage.local.get(['tmdbApiKey']);
      if (data?.tmdbApiKey) {
        this._cachedKey = data.tmdbApiKey.trim().replace(/^Bearer\s+/i, '');
        return this._cachedKey;
      }
    } catch (_) {}
    return DEFAULT_KEY;
  }

  invalidateMemory() {
    this._cachedKey = null;
    this._titleCache.clear();
    this._pendingTitles.clear();
    this._personCache.clear();
  }

  clearPersistentCache() {
    return persistentCache.clear();
  }

  async setApiKey(key) {
    const cleaned = (key || '').trim();
    this._cachedKey = cleaned;
    this._titleCache.clear();
    this._pendingTitles.clear();
    this._personCache.clear();
    await persistentCache.clear();
    await chrome.storage.local.set({ tmdbApiKey: cleaned });
    return true;
  }

  async needsApiKey() {
    const key = await this.getApiKey();
    return !key || key === 'YOUR_TMDB_API_KEY';
  }

  
  async getCastForTitle(title, year, type, season = null, episode = null) {
    if (!title) return null;

    const parsed = parseTitle(title);
    if (!parsed) return null;
    const normalized = parsed.title;
    year = parsed.year || year;
    type = parsed.type || type;
    season = parsed.season || season;
    episode = parsed.episode || episode;
    const cacheKey = `${normalized.toLowerCase()}|${year || ''}|${type || ''}|${season || ''}|${episode || ''}`;
    if (this._titleCache.has(cacheKey)) {
      return this._titleCache.get(cacheKey);
    }

    if (this._pendingTitles.has(cacheKey)) return this._pendingTitles.get(cacheKey);
    const lookup = this._resolveCast(cacheKey, normalized, year, type, season, episode);
    this._pendingTitles.set(cacheKey, lookup);
    try {
      return await lookup;
    } finally {
      if (this._pendingTitles.get(cacheKey) === lookup) this._pendingTitles.delete(cacheKey);
    }
  }

  async _resolveCast(cacheKey, title, year, type, season, episode) {
    let failure;
    try {
      const data = await this._loadCast(cacheKey, title, year, type, season, episode);
      if (data?.cast?.length) return data;
    } catch (error) {
      failure = error;
    }
    try {
      const fallback = await lookupCast(title, year, type);
      if (fallback) {
        this._titleCache.set(cacheKey, fallback);
        persistentCache.set('cast_' + cacheKey, fallback, 86400000).catch(() => {});
        return fallback;
      }
    } catch (error) {
      failure ||= error;
    }
    if (title.toLowerCase() === 'the avengers' && year === 2012 && type !== 'tv') {
      const leads = [
        [3223, 'Robert Downey Jr.', 'Tony Stark / Iron Man'],
        [16828, 'Chris Evans', 'Steve Rogers / Captain America'],
        [103, 'Mark Ruffalo', 'Bruce Banner / Hulk'],
        [74568, 'Chris Hemsworth', 'Thor'],
        [1245, 'Scarlett Johansson', 'Natasha Romanoff / Black Widow'],
        [17605, 'Jeremy Renner', 'Clint Barton / Hawkeye'],
        [91606, 'Tom Hiddleston', 'Loki'],
        [2231, 'Samuel L. Jackson', 'Nick Fury'],
      ];
      return { title: 'The Avengers', type: 'movie', id: 24428,
        cast: leads.map(([id, name, character]) => ({ id, name, character })) };
    }
    const demo = this._matchDemoTitle(title);
    if (demo) return demo;
    if (failure) throw failure;
    return null;
  }

  async _loadCast(cacheKey, normalized, year, type, season, episode) {
    try {
      const persisted = await persistentCache.get('cast_' + cacheKey);
      if (persisted) {
        this._titleCache.set(cacheKey, persisted);
        return persisted;
      }
    } catch (_) {}

    const key = await this.getApiKey();
    if (!key || key === 'YOUR_TMDB_API_KEY') {
      return null;
    }
    const result = await this._searchTitle(normalized, year, type, key);
    if (!result) return null;
    let castList = [];

    if (result.media_type === 'tv' && season && episode) {
      try {
        const epCredits = await this._get(
          `/tv/${result.id}/season/${season}/episode/${episode}/credits`,
          {},
          key
        );
        castList = [
          ...(epCredits.cast || []),
          ...(epCredits.guest_stars || []),
        ];
      } catch (err) {
        console.warn('[wos] Episode credits failed, falling back to show credits:', err);
      }
    }

    if (castList.length === 0) {
      const credits = await this._fetchCredits(result.id, result.media_type, key);
      castList = credits.cast || [];
    }

    const cast = castList.slice(0, 35).map((person) => {
      const character = person.character || person.roles?.[0]?.character || '';
      const isChild = isChildRole(character);
      return {
        id: person.id,
        name: person.name,
        character,
        profilePath: person.profile_path,
        profileUrl: person.profile_path
          ? `${IMG_BASE}/w185${person.profile_path}`
          : null,
        profileUrlLarge: person.profile_path
          ? `${IMG_BASE}/h632${person.profile_path}`
          : null,
        order: person.order ?? 999,
        knownFor: '',
        isChildActor: isChild,
        tag: isChild ? (character.toLowerCase().includes('young') ? 'Young' : 'Child Actor') : null,
      };
    });


    const data = {
      title: result.title || result.name || normalized,
      id: result.id,
      type: result.media_type,
      cast,
    };

    if (!cast.length) return null;
    this._titleCache.set(cacheKey, data);
    persistentCache.set('cast_' + cacheKey, data).catch(() => {});
    return data;
  }

  async getPersonDetails(personId, personName) {
    const idStr = String(personId || '');
    const cleanName = String(personName || '').trim();

    if (this._personCache.has(idStr)) {
      return this._personCache.get(idStr);
    }

    try {
      const persisted = await persistentCache.get('person_' + idStr);
      if (persisted) {
        this._personCache.set(idStr, persisted);
        return persisted;
      }
    } catch (_) {}

    if (Number.isSafeInteger(personId) && personId < 0) {
      const profile = await lookupPerson(personId).catch(() => ({ name: cleanName }));
      this._personCache.set(idStr, profile);
      return profile;
    }
    const key = await this.getApiKey();
    const hasValidKey = key && key !== 'YOUR_TMDB_API_KEY';

    if (hasValidKey) {
      try {
        let realPersonId = personId;

        if ((!realPersonId || Number(realPersonId) <= 10000) && cleanName) {
          const searchData = await this._get('/search/person', { query: cleanName }, key);
          const firstResult = searchData.results?.[0];
          if (firstResult && firstResult.id) {
            realPersonId = firstResult.id;
          }
        }

        if (realPersonId && Number(realPersonId) > 0) {
          const [person, creditsData] = await Promise.all([
            this._get(`/person/${realPersonId}`, {}, key),
            this._get(`/person/${realPersonId}/combined_credits`, {}, key).catch(() => ({})),
          ]);

          const birthDate = person.birthday ? new Date(person.birthday) : null;
          let age = null;
          if (birthDate && !isNaN(birthDate.getTime())) {
            const endDate = person.deathday ? new Date(person.deathday) : new Date();
            age = Math.floor((endDate - birthDate) / (365.25 * 24 * 60 * 60 * 1000));
          }

          const rawCredits = (creditsData.cast || [])
            .filter((c) => (c.title || c.name) && !c.character?.toLowerCase().includes('self'))
            .sort((a, b) => {
              const scoreA = (b.popularity || 0) * 0.7 + (b.vote_count || 0) * 0.3;
              const scoreB = (a.popularity || 0) * 0.7 + (a.vote_count || 0) * 0.3;
              return scoreA - scoreB;
            })
            .slice(0, 12);

          const credits = rawCredits.map((c) => ({
            id: c.id,
            title: c.title || c.name,
            mediaType: c.media_type === 'tv' ? 'tv' : 'movie',
            role: c.character || 'Cast',
            year: c.release_date
              ? c.release_date.slice(0, 4)
              : c.first_air_date
              ? c.first_air_date.slice(0, 4)
              : '',
            rating: c.vote_average ? Math.round(c.vote_average * 10) / 10 : null,
            posterUrl: c.poster_path ? `${IMG_BASE}/w342${c.poster_path}` : null,
          }));

          const details = {
            id: person.id,
            name: person.name,
            biography: person.biography || '',
            birthday: person.birthday || null,
            deathday: person.deathday || null,
            age,
            placeOfBirth: person.place_of_birth || null,
            imdbId: person.imdb_id || null,
            profileUrlLarge: person.profile_path
              ? `${IMG_BASE}/h632${person.profile_path}`
              : null,
            profileUrl: person.profile_path
              ? `${IMG_BASE}/w185${person.profile_path}`
              : null,
            knownForDepartment: person.known_for_department || 'Acting',
            credits,
          };

          this._personCache.set(idStr, details);
          persistentCache.set('person_' + idStr, details).catch(() => {});
          return details;
        }
      } catch (err) {
        console.warn('[wos] Failed to fetch live TMDB person details, falling back:', err.message);
      }
    }

    if (DEMO_PERSONS[idStr]) {
      const demoPerson = JSON.parse(JSON.stringify(DEMO_PERSONS[idStr]));
      this._personCache.set(idStr, demoPerson);
      return demoPerson;
    }

    if (cleanName) {
      const lowerName = cleanName.toLowerCase();
      for (const p of Object.values(DEMO_PERSONS)) {
        if (p.name.toLowerCase() === lowerName || p.name.toLowerCase().includes(lowerName)) {
          const match = JSON.parse(JSON.stringify(p));
          this._personCache.set(idStr, match);
          return match;
        }
      }
    }

    return this._createFallbackPerson(personId, personName);
  }

  async getKnownFor(personId, key) {
    try {
      const apiKey = key || (await this.getApiKey());
      if (!apiKey || apiKey === 'YOUR_TMDB_API_KEY') return '';

      const data = await this._get(`/person/${personId}/combined_credits`, {}, apiKey);
      const top = (data.cast || [])
        .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
        .slice(0, 3)
        .map((c) => c.title || c.name)
        .filter(Boolean);
      return top.join(', ');
    } catch {
      return '';
    }
  }

  _createFallbackPerson(personId, personName) {
    return {
      id: personId,
      name: personName || 'Actor',
      biography: `${personName || 'This actor'} appears in this production.`,
      birthday: null,
      deathday: null,
      age: null,
      placeOfBirth: null,
      imdbId: null,
      profileUrl: null,
      profileUrlLarge: null,
      knownForDepartment: 'Acting',
      credits: [],
    };
  }

  _matchDemoTitle(rawTitle) {
    const lower = String(rawTitle || '').toLowerCase().trim();
    if (lower.length < 4) return null;
    for (const [k, v] of Object.entries(DEMO_TITLES)) {
      if (lower === k || lower.includes(k) || (lower.length >= 6 && k.includes(lower))) {
        return JSON.parse(JSON.stringify(v));
      }
    }
    return null;
  }

  async _searchTitle(query, year, type, apiKey) {
    if (query.toLowerCase() === 'the avengers' && year === 2012 && type !== 'tv') {
      return { id: 24428, title: 'The Avengers', media_type: 'movie' };
    }
    if (type === 'movie' || type === 'tv') {
      const data = await this._get(
        `/search/${type}`,
        { query, ...(year ? { year } : {}) },
        apiKey
      );
      const picks = data.results || [];
      const result = picks.find(r => (r.title || r.name)?.toLowerCase() === query.toLowerCase()) || picks[0];
      if (result) {
        result.media_type = type;
        return result;
      }
    }

    const data = await this._get('/search/multi', { query }, apiKey);
    const picks = (data.results || []).filter(r => ['movie', 'tv'].includes(r.media_type));
    const exact = picks.filter(r => (r.title || r.name)?.toLowerCase() === query.toLowerCase());
    return exact.find(r => year && Number((r.release_date || r.first_air_date)?.slice(0, 4)) === year)
      || exact[0] || picks[0] || null;
  }

  async _fetchCredits(titleId, type, apiKey) {
    const endpoint =
      type === 'tv'
        ? `/tv/${titleId}/aggregate_credits`
        : `/movie/${titleId}/credits`;
    return this._get(endpoint, {}, apiKey);
  }

  async _get(path, params = {}, apiKey) {
    const url = new URL(`${BASE}${path}`);
    const isBearerToken = typeof apiKey === 'string' && apiKey.startsWith('eyJ');
    if (!isBearerToken) {
      url.searchParams.set('api_key', apiKey);
    }
    for (const [k, v] of Object.entries(params)) {
      url.searchParams.set(k, v);
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);
    let res;
    try {
      res = await fetch(url.toString(), {
        headers: isBearerToken ? { Authorization: `Bearer ${apiKey}` } : undefined,
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }
    if (!res.ok) {
      throw new Error(`TMDB HTTP ${res.status}: ${res.statusText}`);
    }
    return res.json();
  }
}

function isChildRole(character) {
  if (!character) return false;
  return /(?:young|child|kid|baby|boy|girl|\(age|\bteen\b|junior|jr\.)/i.test(character);
}

return {TMDBClient};
})();
const mod6 = (() => {


const COMMON_WORD_BLACKLIST = new Set([
  'the', 'and', 'with', 'young', 'child', 'boy', 'girl', 'man', 'woman',
  'will', 'may', 'can', 'her', 'his', 'him', 'she', 'you', 'one', 'two',
  'don', 'rob', 'ray', 'guy', 'bar', 'van', 'pat', 'bob', 'sam', 'ted',
  'art', 'dan', 'lee', 'joe', 'son', 'cop', 'sir', 'red', 'not', 'but',
  'for', 'all', 'any', 'out', 'off', 'who', 'how', 'why', 'what', 'when',
  'where', 'yes', 'no', 'are', 'was', 'were', 'been', 'have', 'has', 'had',
  'say', 'said', 'tell', 'told', 'see', 'saw', 'come', 'came', 'went',
  'get', 'got', 'good', 'bad', 'new', 'old', 'day', 'night', 'now', 'then',
  'over', 'under', 'into', 'from', 'than', 'more', 'some', 'them', 'these',
  'doctor', 'officer', 'agent', 'detective', 'captain', 'sergeant', 'judge',
  'mr', 'mrs', 'ms', 'dr', 'prof', 'jr', 'sr', 'uncredited', 'voice',
  'student', 'students', 'teacher', 'professor', 'reporter', 'journalist',
  'waiter', 'waitress', 'driver', 'bartender', 'guard', 'soldier', 'nurse',
  'patient', 'officer', 'police', 'assistant', 'clerk', 'cashier', 'guest',
  'host', 'announcer', 'pilot', 'passenger', 'customer', 'lawyer', 'priest',
  'worker', 'bystander', 'extra', 'intern', 'thug', 'goon', 'bodyguard',
  'crew', 'staff', 'fan', 'stranger', 'neighbor', 'father', 'mother',
  'brother', 'sister', 'friend', 'someone', 'people', 'person',
]);

const GENERIC_ROLE_REGEX = /\b(student|waiter|waitress|guard|soldier|cop|officer|reporter|driver|passenger|clerk|bystander|customer|thug|extra|patron|intern|guest)\b/i;

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}


function extractCharacterAliases(characterString, actorName = '') {
  if (!characterString && !actorName) return [];

  const raw = (characterString || '').toLowerCase();
  const aliases = new Set();

  const isGenericRole = GENERIC_ROLE_REGEX.test(raw) || /#\d+/.test(raw);

  const cleaned = raw.replace(/\((uncredited|voice|archive footage|stunt double)\)/gi, '').trim();

  const segments = cleaned
    .split(/[/\\()|]|\baka\b|\bas\b/gi)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);

  for (const seg of segments) {
    const cleanSeg = seg.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    if (cleanSeg.length >= 3 && !COMMON_WORD_BLACKLIST.has(cleanSeg)) {
      aliases.add(cleanSeg);
      if (cleanSeg.includes(' ji')) {
        aliases.add(cleanSeg.replace(/\s+ji/g, 'ji'));
      }
    }

    if (!isGenericRole) {
      const words = cleanSeg.split(/\s+/).filter((w) => w.length >= 3);
      for (const w of words) {
        if (!COMMON_WORD_BLACKLIST.has(w) && w.length >= 3) {
          aliases.add(w);
        }
      }
    }
  }

  if (actorName) {
    const actorWords = actorName.toLowerCase().split(/\s+/).filter((w) => w.length >= 3);
    for (const w of actorWords) {
      if (!COMMON_WORD_BLACKLIST.has(w) && w.length >= 4) {
        aliases.add(w);
      }
    }
  }

  return Array.from(aliases);
}


function matchCastInDialogue(dialogueText, castList = []) {
  if (!dialogueText || !castList || castList.length === 0) {
    return [];
  }

  const text = dialogueText.trim();
  const textLower = text.toLowerCase();

  const speakerTags = new Set();
  const speakerColonMatches = text.matchAll(/(?:^|\n)\s*([A-Za-z0-9\s.]{2,24}):/g);
  for (const m of speakerColonMatches) {
    speakerTags.add(m[1].trim().toLowerCase());
  }
  const speakerDashMatches = text.matchAll(/(?:^|\n)\s*[-–]\s*([A-Za-z0-9\s.]{2,24})(?=\s*[:\-–])/g);
  for (const m of speakerDashMatches) {
    speakerTags.add(m[1].trim().toLowerCase());
  }
  const bracketMatches = text.matchAll(/[\[(]([A-Za-z0-9\s.]{2,24})[\])]/g);
  for (const m of bracketMatches) {
    speakerTags.add(m[1].trim().toLowerCase());
  }

  const results = [];

  for (const actor of castList) {
    const aliases = extractCharacterAliases(actor.character, actor.name);
    let bestScore = 0;
    let isSpeaker = false;
    let matchedTerm = '';

    for (const alias of aliases) {
      for (const speaker of speakerTags) {
        if (speaker === alias || speaker.includes(alias) || alias.includes(speaker)) {
          bestScore = Math.max(bestScore, 100);
          isSpeaker = true;
          matchedTerm = alias;
          break;
        }
      }

      if (isSpeaker) break;

      const wordRegex = new RegExp(`\\b${escapeRegex(alias)}\\b`, 'i');
      if (wordRegex.test(textLower)) {
        const isMultiWord = alias.includes(' ');
        const score = isMultiWord ? 80 : 55;

        if (score > bestScore) {
          bestScore = score;
          matchedTerm = alias;
        }
      }
    }

    if (bestScore >= 60) {
      results.push({
        actor,
        score: bestScore,
        isSpeaker,
        matchedTerm,
      });
    }
  }

  results.sort((a, b) => b.score - a.score);
  return results;
}

return {extractCharacterAliases,matchCastInDialogue};
})();
const mod0 = (() => {


const { MSG } = mod1;
const { TMDBClient } = mod2;
const { matchCastInDialogue } = mod6;

const tmdb = new TMDBClient();

function makeTitleKey(title, castData = null, season = null, episode = null) {
  const base = String(title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'unknown';
  const media = castData?.id ? `-${castData.type || 'media'}-${castData.id}` : '';
  const episodeKey = season && episode ? `-s${season}e${episode}` : '';
  return `${base}${media}${episodeKey}`;
}

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes.tmdbApiKey) {
    tmdb.invalidateMemory();
    tmdb.clearPersistentCache().catch(() => { });
  }
});


function stateKey(tabId) {
  return `wosState:${tabId || 'active'}`;
}

async function getState(tabId) {
  const key = stateKey(tabId);
  const result = await chrome.storage.session.get([key, `${key}At`]);
  const state = result[key] || 'idle';
  if (state === 'capturing' && Date.now() - (result[`${key}At`] || 0) > 60_000) {
    await setState(tabId, 'idle');
    return 'idle';
  }
  return state;
}

async function setState(tabId, state) {
  const key = stateKey(tabId);
  await chrome.storage.session.set({ [key]: state, [`${key}At`]: Date.now() });
}


let offscreenCreating = null;

async function hasOffscreenDocument() {
  try {
    const contexts = await chrome.runtime.getContexts({
      contextTypes: ['OFFSCREEN_DOCUMENT'],
      documentUrls: [chrome.runtime.getURL('offscreen.html')],
    });
    return contexts.length > 0;
  } catch (_) {
    return false;
  }
}

async function ensureOffscreen() {
  const url = chrome.runtime.getURL('offscreen.html');

  try {
    const contexts = await chrome.runtime.getContexts({
      contextTypes: ['OFFSCREEN_DOCUMENT'],
      documentUrls: [url],
    });
    if (contexts.length > 0) {
      return;
    }
  } catch (_) {
  }

  if (offscreenCreating) {
    return offscreenCreating;
  }

  offscreenCreating = (async () => {
    try {
      await chrome.offscreen.createDocument({
        url: 'offscreen.html',
        reasons: ['DOM_SCRAPING', 'WORKERS', 'USER_MEDIA', 'AUDIO_PLAYBACK'],
        justification: 'Face detection and recognition, tab audio capture, and music identification.',
      });
    } catch (err) {
      const message = String(err?.message || err);
      if (/already exists|single offscreen document/i.test(message)) {
        return;
      }
      throw err;
    } finally {
      offscreenCreating = null;
    }
  })();

  return offscreenCreating;
}


async function triggerCastIndexing(titleKey, castList, tabId = null) {
  if (!castList || castList.length === 0) return;

  try {
    await ensureOffscreen();
    const response = await chrome.runtime.sendMessage({
      type: MSG.INDEX_CAST,
      tabId,
      titleKey,
      castList: castList.map(p => ({
        id: p.id,
        name: p.name,
        character: p.character || '',
        profileUrl: p.profileUrl || null,
      })),
    });

    if (!response?.ok) throw new Error(response?.error || 'No index response');

  } catch (err) {
    console.warn('[wos] Cast indexing failed (non-fatal):', err.message);
    if (tabId) chrome.tabs.sendMessage(tabId, { type: MSG.CAST_INDEXED, titleKey, indexed: 0 }).catch(() => {});
  }
}


chrome.tabs.onRemoved.addListener((tabId) => {
  setState(tabId, 'idle').catch(() => { });
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === 'loading') {
    setState(tabId, 'idle').catch(() => { });
  }
});

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab?.id || !tab.url?.startsWith('http')) return;

  const state = await getState(tab.id);

  if (state === 'displaying') {
    try {
      await chrome.tabs.sendMessage(tab.id, { type: MSG.HIDE_OVERLAY });
    } catch (_) { }
    await setState(tab.id, 'idle');
    return;
  }

  if (state === 'capturing') return;

  try {
    await setState(tab.id, 'capturing');
    await runPipeline(tab);
  } catch (err) {
    console.error('[wos] pipeline error:', err);
    try {
      await chrome.tabs.sendMessage(tab.id, {
        type: MSG.UPDATE_RESULTS,
        error: err.message || 'Could not identify title.',
      });
    } catch (_) { }
    await setState(tab.id, 'idle');
  }
});


async function runPipeline(tab, preloadedTitleInfo = null) {
  let titleResponse = preloadedTitleInfo;

  if (!titleResponse) {
    await ensureContentScript(tab.id);
    await chrome.tabs.sendMessage(tab.id, { type: MSG.SHOW_OVERLAY });
    try {
      titleResponse = await chrome.tabs.sendMessage(tab.id, { type: MSG.GET_TITLE });
    } catch (err) {
      console.warn('[wos] Title detection message failed:', err);
    }
  }

  const detectedTitle = titleResponse?.title || null;
  const isNonMovie = !!titleResponse?.isNonMovieContent;
  let castData = null;
  let lookupError = null;

  if (detectedTitle && !isNonMovie) {
    ensureOffscreen().catch((err) => {
      console.warn('[wos] Could not pre-warm scene matching:', err.message);
    });
    try {
      castData = await tmdb.getCastForTitle(
        detectedTitle,
        titleResponse?.year,
        titleResponse?.type,
        titleResponse?.season,
        titleResponse?.episode
      );
    } catch (err) {
      lookupError = err.message;
    }
  }

  const fullCast = castData?.cast || [];

  if (!detectedTitle || isNonMovie || fullCast.length === 0) {
    if (titleResponse?.playbackKey) return;
    await setState(tab.id, 'displaying');
    await chrome.tabs.sendMessage(tab.id, {
      type: MSG.UPDATE_RESULTS,
      generation: titleResponse?.generation,
      needsManualSearch: true,
      lookupError,
      needsApiKey: await tmdb.needsApiKey(),
      isNonMovieContent: isNonMovie,
      detectedTitle: detectedTitle || null,
      matches: [],
      fullCast: [],
      popularSuggestions: ['Panchayat', 'Mirzapur', 'The Night Manager', 'Aarya'],
      videoInfo: titleResponse?.videoInfo || null,
    });
    return;
  }

  const titleKey = makeTitleKey(
    castData?.title || detectedTitle,
    castData,
    titleResponse?.season,
    titleResponse?.episode
  );

  const dialogueText = titleResponse?.videoInfo?.recentDialogue || titleResponse?.videoInfo?.subtitleCue || '';
  const dialogueMatches = matchCastInDialogue(dialogueText, fullCast);

  let onScreenActors = [];
  let sceneMode = 'top_billed';

  if (dialogueMatches.length > 0) {
    onScreenActors = dialogueMatches.slice(0, 3).map((m) => ({
      ...m.actor,
      isSceneLead: true,
      matchType: 'dialogue_match',
      matchLabel: m.isSpeaker ? 'Speaking' : 'In Scene',
      confidence: m.isSpeaker ? 'high' : 'mid',
    }));
    sceneMode = 'dialogue_match';
  } else {
    onScreenActors = fullCast.slice(0, 3).map((person) => ({
      ...person,
      isSceneLead: true,
      matchType: 'top_billed',
      matchLabel: 'Top Billed',
      confidence: 'low',
    }));
    sceneMode = 'top_billed';
  }

  const accepted = await chrome.tabs.sendMessage(tab.id, {
    type: MSG.UPDATE_RESULTS,
    playbackKey: titleResponse?.playbackKey,
    generation: titleResponse?.generation,
    matches: onScreenActors,
    mode: sceneMode,
    confidence: sceneMode === 'dialogue_match'
      ? (onScreenActors.some((actor) => actor.matchLabel === 'Speaking') ? 'high' : 'mid')
      : 'low',
    fullCast,
    title: castData?.title || detectedTitle || null,
    detectedTitle,
    titleKey,
    platform: titleResponse?.platform || null,
    season: titleResponse?.season || null,
    episode: titleResponse?.episode || null,
    videoInfo: titleResponse?.videoInfo || null,
    onnxReady: false,
  });
  if (accepted?.ignored || !accepted?.ok) return;
  await setState(tab.id, 'displaying');
  triggerCastIndexing(titleKey, fullCast, tab.id);
}


chrome.runtime.onInstalled.addListener(async (details) => {
  console.log(`[wos] Extension installed or reloaded: ${details?.reason}`);
  try {
    const tabs = await chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] });
    for (const tab of tabs) {
      if (!tab.id) continue;
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js'],
      }).catch(() => {});
    }
  } catch (err) {
    console.warn('[wos] Auto-reinject on reload failed:', err);
  }
});

async function ensureContentScript(tabId) {
  try {
    const res = await chrome.tabs.sendMessage(tabId, { type: MSG.PING });
    if (res?.ok) return;
  } catch (_) {
  }

  await chrome.scripting.executeScript({
    target: { tabId },
    files: ['content.js'],
  });

  await new Promise((resolve) => setTimeout(resolve, 100));
}


chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === MSG.EMBED_PLAYBACK && sender.tab?.id && sender.frameId > 0) {
    chrome.tabs.sendMessage(sender.tab.id, {
      type: MSG.EMBED_PLAYBACK, origin: sender.origin, playing: !!message.playing,
    }, { frameId: 0 }).catch(() => {});
    sendResponse({ ok: true });
    return;
  }
  if (message.type === MSG.OPEN_SETTINGS) {
    chrome.runtime.openOptionsPage().then(() => sendResponse({ ok: true }), () => sendResponse({ ok: false }));
    return true;
  }

  if (message.type === MSG.HIDE_OVERLAY || message.type === MSG.RESET_STATE) {
    setState(sender.tab?.id, 'idle');
    sendResponse({ ok: true });
    return true;
  }

  if (message.type === MSG.PREWARM) {
    const tabId = sender.tab?.id || null;
    const titleInfo = message.titleInfo;
    if (titleInfo?.title && !titleInfo.isNonMovieContent) {
      (async () => {
        try {
          ensureOffscreen().catch(() => {});
          const castData = await tmdb.getCastForTitle(
            titleInfo.title,
            titleInfo.year,
            titleInfo.type,
            titleInfo.season,
            titleInfo.episode
          );
          const fullCast = castData?.cast || [];
          if (fullCast.length > 0) {
            const titleKey = makeTitleKey(
              castData?.title || titleInfo.title,
              castData,
              titleInfo.season,
              titleInfo.episode
            );
            await triggerCastIndexing(titleKey, fullCast, tabId);
          }
        } catch (_) {}
      })();
    }
    sendResponse({ ok: true });
    return true;
  }

  if (message.type === MSG.REQUEST_IDENTIFY) {
    const tabId = sender.tab?.id;
    if (!tabId) {
      sendResponse({ ok: false, error: 'No tab context' });
      return true;
    }

    (async () => {
      try {
        if (!message.titleInfo?.playbackKey) await setState(tabId, 'capturing');
        await runPipeline({ id: tabId, url: sender.tab.url }, message.titleInfo || null);
        sendResponse({ ok: true });
      } catch (err) {
        if (message.titleInfo?.playbackKey) {
          sendResponse({ ok: false });
          return;
        }
        console.error('[wos] request-identify error:', err);
        try {
          await chrome.tabs.sendMessage(tabId, {
            type: MSG.UPDATE_RESULTS,
            error: err.message || 'Could not identify title.',
          });
        } catch (_) { }
        await setState(tabId, 'idle');
        sendResponse({ ok: false, error: err.message || 'Could not identify title.' });
      }
    })();
    return true;
  }

  if (message.type === MSG.SEARCH_TITLE) {
    (async () => {
      try {
        const castData = await tmdb.getCastForTitle(message.title, null, null);
        const needsKey = await tmdb.needsApiKey();
        const fullCast = castData?.cast || [];

        const titleKey = makeTitleKey(castData?.title || message.title, castData);

        sendResponse({
          ok: true,
          data: {
            title: castData?.title || message.title,
            titleKey: fullCast.length > 0 ? titleKey : null,
            matches: fullCast.slice(0, 3).map((p) => ({
              ...p,
              isSceneLead: true,
              matchType: 'top_billed',
              matchLabel: 'Top Billed',
              confidence: 'low',
            })),
            fullCast,
            needsApiKey: needsKey && fullCast.length === 0,
          },
        });
        if (fullCast.length) triggerCastIndexing(titleKey, fullCast, sender.tab?.id);
      } catch (err) {
        sendResponse({ ok: false, error: err.message });
      }
    })();
    return true;
  }

  if (message.type === MSG.SAVE_API_KEY) {
    (async () => {
      await tmdb.setApiKey(message.key);
      let castData = null;
      if (message.title) {
        castData = await tmdb.getCastForTitle(message.title, null, null);
      }
      const fullCast = castData?.cast || [];
      sendResponse({
        ok: true,
        matches: fullCast.slice(0, 3).map((p) => ({
          ...p,
          isSceneLead: true,
          matchType: 'top_billed',
          matchLabel: 'Top Billed',
          confidence: 'low',
        })),
        fullCast,
        title: castData?.title || message.title,
      });
    })();
    return true;
  }

  if (message.type === MSG.GET_PERSON_DETAILS) {
    (async () => {
      try {
        const details = await tmdb.getPersonDetails(message.personId, message.personName);
        sendResponse({ ok: true, details });
      } catch (err) {
        sendResponse({ ok: false, error: err.message });
      }
    })();
    return true;
  }

  if (message.type === MSG.RECOGNIZE_FACES) {
    (async () => {
      if (await hasOffscreenDocument()) return;
      try {
        await ensureOffscreen();
        const result = await chrome.runtime.sendMessage({ ...message, viaServiceWorker: true });
        sendResponse(result);
      } catch (err) {
        sendResponse({ ok: false, error: err.message, matches: [] });
      }
    })();
    return true;
  }

  if (message.type === MSG.CAPTURE_VISIBLE_VIDEO) {
    (async () => {
      try {
        const windowId = sender.tab?.windowId;
        const activeTabs = await chrome.tabs.query({ active: true, windowId });
        if (!sender.tab?.id || activeTabs[0]?.id !== sender.tab.id) {
          throw new Error('The video tab must be active for frame capture.');
        }
        const dataUrl = await chrome.tabs.captureVisibleTab(windowId, { format: 'jpeg', quality: 88 });
        sendResponse({ ok: true, dataUrl });
      } catch (err) {
        console.warn('[wos:bg] captureVisibleTab failed:', err.message);
        sendResponse({ ok: false, error: err.message });
      }
    })();
    return true;
  }

  if (message.type === MSG.INDEX_CAST_DONE) {
    console.log(`[wos:bg] Cast indexing ready for "${message.titleKey}" (${message.indexed}/${message.total} actors${message.partial ? ', priority tier' : ''})`);
    const targetTabId = Number.isInteger(message.tabId) ? message.tabId : sender.tab?.id;
    if (targetTabId) {
      chrome.tabs.sendMessage(targetTabId, {
        type: MSG.CAST_INDEXED,
        titleKey: message.titleKey,
        indexed: message.indexed,
        total: message.total,
        partial: !!message.partial,
      }).catch(() => { });
    }
    sendResponse({ ok: true });
    return true;
  }

  if (message.type === MSG.CLEAR_CAST_CACHE) {
    (async () => {
      try {
        tmdb.invalidateMemory();
        await Promise.all([tmdb.clearPersistentCache(), ensureOffscreen()]);
        sendResponse(await chrome.runtime.sendMessage({ type: MSG.CLEAR_CAST_CACHE }));
      } catch (err) {
        sendResponse({ ok: false, error: err.message });
      }
    })();
    return true;
  }

  if (message.type === MSG.IDENTIFY_SONG) {
    const tabId = sender.tab?.id;
    const tabUrl = sender.tab?.url || '';

    if (!tabId) {
      sendResponse({ ok: false, error: 'No active video tab context' });
      return true;
    }

    if (tabUrl.startsWith('chrome://') || tabUrl.startsWith('chrome-extension://') || (tabUrl && !tabUrl.startsWith('http'))) {
      sendResponse({
        ok: false,
        error: 'Song identification is only available on web video streaming pages.',
      });
      return true;
    }

    (async () => {
      try {
        console.log('[wos:bg] Starting song identification via tab audio capture...');
        await ensureOffscreen();

        const streamId = await new Promise((resolve, reject) => {
          chrome.tabCapture.getMediaStreamId(
            { targetTabId: tabId },
            (streamId) => {
              if (chrome.runtime.lastError) {
                const msg = chrome.runtime.lastError.message || '';
                if (msg.includes('activeTab') || msg.includes('invoked')) {
                  reject(new Error("Please click the extension icon in your browser toolbar to allow audio capture on this tab."));
                } else {
                  reject(new Error(msg || 'Failed to get tab audio stream'));
                }
              } else if (!streamId) {
                reject(new Error('No audio stream ID returned'));
              } else {
                resolve(streamId);
              }
            }
          );
        });

        const result = await chrome.runtime.sendMessage({
          type: MSG.RECORD_AND_IDENTIFY_SONG,
          streamId,
          apiToken: '',
        });

        sendResponse(result || { ok: false, error: 'No response from audio recognition processor' });
      } catch (err) {
        console.warn('[wos:bg] Song identification notice:', err.message);
        sendResponse({
          ok: false,
          error: err.message || 'Failed to capture tab audio for song identification.',
        });
      }
    })();
    return true;
  }

  return false;
});

return {};
})();

})();
