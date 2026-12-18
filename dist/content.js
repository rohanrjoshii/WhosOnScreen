(() => {
"use strict";
const mod2 = (() => {


function collectAllVideos(root = document) {
  const list = [];
  try {
    const videos = root.querySelectorAll('video');
    for (const v of videos) list.push(v);
  } catch (_) {}

  try {
    const all = root.querySelectorAll('*');
    for (const el of all) {
      if (el.shadowRoot) {
        list.push(...collectAllVideos(el.shadowRoot));
      }
    }
  } catch (_) {}

  return list;
}

let activeVideo = null;
let nextLookup = 0;
function getActiveVideoElement() {
  const now = performance.now();
  if (now < nextLookup && (!activeVideo || activeVideo.isConnected)) return activeVideo;
  activeVideo = findActiveVideo();
  nextLookup = now + (activeVideo ? 250 : 750);
  return activeVideo;
}

function findActiveVideo() {
  let videos = collectAllVideos(document);

  try {
    const iframes = Array.from(document.querySelectorAll('iframe'));
    for (const iframe of iframes) {
      try {
        const doc = iframe.contentDocument || iframe.contentWindow?.document;
        if (doc) {
          videos.push(...collectAllVideos(doc));
        }
      } catch (_) {}
    }
  } catch (_) {}

  if (videos.length === 0) return null;

  const valid = videos.filter((v) => {
    try {
      const rect = v.getBoundingClientRect();
      return rect.width >= 160 && rect.height >= 90;
    } catch (_) {
      return false;
    }
  });

  if (valid.length === 0) return videos[0] || null;

  const playing = valid.find((v) => !v.paused && v.currentTime > 0);
  if (playing) return playing;

  const scored = valid.map((v) => {
    const rect = v.getBoundingClientRect();
    const area = rect.width * rect.height;
    const inViewport = rect.top < window.innerHeight && rect.bottom > 0 && rect.left < window.innerWidth && rect.right > 0;
    const hasSource = !!(v.currentSrc || v.src || v.querySelector('source'));
    const score = area + (inViewport ? 1_000_000 : 0) + (hasSource ? 500_000 : 0);
    return { video: v, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.video || valid[0];
}


function getActivePlayerElement() {
  const video = getActiveVideoElement();
  if (video) return video;

  const iframes = Array.from(document.querySelectorAll('iframe'));
  const validIframes = iframes.filter((iframe) => {
    try {
      const rect = iframe.getBoundingClientRect();
      return (
        rect.width >= 280 &&
        rect.height >= 150 &&
        rect.top < window.innerHeight &&
        rect.bottom > 0
      );
    } catch (_) {
      return false;
    }
  });

  if (validIframes.length > 0) {
    validIframes.sort((a, b) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      return (rb.width * rb.height) - (ra.width * ra.height);
    });
    return validIframes[0];
  }

  const playerContainers = Array.from(
    document.querySelectorAll('#player, .player, #video-player, .video-player, .jwplayer, .video-js, #player-container, .player-holder')
  );
  for (const el of playerContainers) {
    const rect = el.getBoundingClientRect();
    if (rect.width >= 280 && rect.height >= 150) {
      return el;
    }
  }

  return null;
}

function getElementViewportRect(element) {
  if (!element?.getBoundingClientRect) return null;
  const rect = element.getBoundingClientRect();
  let result = {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
    right: rect.right,
    bottom: rect.bottom,
  };

  try {
    let frame = element.ownerDocument?.defaultView?.frameElement;
    while (frame) {
      const frameRect = frame.getBoundingClientRect();
      result = {
        left: result.left + frameRect.left,
        top: result.top + frameRect.top,
        width: result.width,
        height: result.height,
        right: result.right + frameRect.left,
        bottom: result.bottom + frameRect.top,
      };
      frame = frame.ownerDocument?.defaultView?.frameElement;
    }
  } catch (_) {}

  return result;
}

function getActiveVideoInfo(includeDialogue = true) {
  const activeVideo = getActiveVideoElement();
  if (!activeVideo || isNaN(activeVideo.duration)) {
    return null;
  }

  const currentTime = Number.isFinite(activeVideo.currentTime) ? activeVideo.currentTime : 0;
  const duration = activeVideo.duration;
  const hasFiniteDuration = Number.isFinite(duration) && duration > 0;

  return {
    currentTime,
    duration: hasFiniteDuration ? duration : null,
    formattedTime: formatTime(currentTime),
    formattedDuration: hasFiniteDuration ? formatTime(duration) : 'Live',
    progressPercent: hasFiniteDuration ? Math.min(100, (currentTime / duration) * 100) : 0,
    isPaused: activeVideo.paused,
    subtitleCue: includeDialogue ? getCurrentSubtitleCues() : null,
    recentDialogue: includeDialogue ? getRecentSubtitleDialogue(45) : null,
  };
}

const subtitleBuffer = [];
let lastSampledText = '';

function resetSubtitleHistory() {
  subtitleBuffer.length = 0;
  lastSampledText = '';
  subtitleCache = { value: null, expiresAt: 0 };
}


function sampleSubtitleHistory() {
  if (document.hidden || !document.querySelector('video, iframe')) return;
  const cue = getCurrentSubtitleCues();
  if (!cue || cue === lastSampledText) return;
  lastSampledText = cue;

  const video = getActiveVideoElement();
  const vTime = video ? (video.currentTime || 0) : 0;
  const now = Date.now();

  subtitleBuffer.push({
    videoTime: vTime,
    realTime: now,
    text: cue,
  });

  if (subtitleBuffer.length > 50) {
    subtitleBuffer.shift();
  }
}

function trackSubtitles() {
  const timer = setInterval(sampleSubtitleHistory, 750);
  return () => clearInterval(timer);
}


function getRecentSubtitleDialogue(windowSeconds = 45) {
  sampleSubtitleHistory();
  const video = getActiveVideoElement();
  const vTime = video ? (video.currentTime || 0) : 0;
  const now = Date.now();

  const relevant = subtitleBuffer.filter((entry) => {
    if (vTime > 0 && Math.abs(entry.videoTime - vTime) <= windowSeconds) return true;
    return (now - entry.realTime) <= windowSeconds * 1000;
  });

  const texts = relevant.map((r) => r.text);
  const current = getCurrentSubtitleCues();
  if (current && !texts.includes(current)) {
    texts.push(current);
  }
  return texts.join('\n');
}


let subtitleCache = { value: null, expiresAt: 0 };

function getCurrentSubtitleCues() {
  const now = Date.now();
  if (now < subtitleCache.expiresAt) return subtitleCache.value;

  const selectors = [
    '.player-timedtext',
    '.player-timedtext-text-container',
    '.player-timedtext-text-container span',
    '.rendererContainer',
    '.atvwebplayersdk-captions-overlay',
    '.timedTextOverlay',
    'span.timedTextOverlay',
    '.ytp-caption-segment',
    '.caption-window',
    '.shaka-text-container',
    '.bmpui-ui-subtitle-label',
    '[data-testid="subtitles-container"]',
    '[data-testid="player-caption"]',
    '.caption-style',
    '.subtitle-text',
    '.timedTextContainer',
    '[class*="timed-text"]',
    '[class*="timedtext"]',
    '[class*="subtitle"]',
    '[class*="caption"]',
  ];

  for (const sel of selectors) {
    try {
      const el = document.querySelector(sel);
      if (el && el.innerText && el.innerText.trim().length > 0) {
        const value = el.innerText.trim();
        subtitleCache = { value, expiresAt: now + 250 };
        return value;
      }
    } catch (_) {}
  }

  const videos = Array.from(document.querySelectorAll('video'));
  for (const v of videos) {
    try {
      if (v.textTracks) {
        for (let i = 0; i < v.textTracks.length; i++) {
          const track = v.textTracks[i];
          if (track.activeCues && track.activeCues.length > 0) {
            const cue = track.activeCues[0];
            if (cue && cue.text) {
              subtitleCache = { value: cue.text, expiresAt: now + 250 };
              return cue.text;
            }
          }
        }
      }
    } catch (_) {}
  }

  subtitleCache = { value: null, expiresAt: now + 250 };
  return null;
}


function detectSeasonAndEpisode() {
  const pathname = window.location.pathname;
  const text = document.title + ' ' + (document.body?.innerText?.slice(0, 5000) || '');

  const urlMatch = pathname.match(/season[/-](\d+)[/-]episode[/-](\d+)/i) ||
                   pathname.match(/\/s(\d+)[/-]e(\d+)/i);
  if (urlMatch) {
    return { season: parseInt(urlMatch[1], 10), episode: parseInt(urlMatch[2], 10) };
  }

  const textMatch = text.match(/(?:Season|S)\s*(\d+)[^\w\n]{1,5}(?:Episode|Ep|E)\s*(\d+)/i);
  if (textMatch) {
    return { season: parseInt(textMatch[1], 10), episode: parseInt(textMatch[2], 10) };
  }

  const epOnly = text.match(/(?:Episode|Ep)\s*(\d+)/i) || pathname.match(/episode[/-](\d+)/i);
  if (epOnly) {
    return { season: 1, episode: parseInt(epOnly[1], 10) };
  }

  return { season: null, episode: null };
}

function formatTime(seconds) {
  if (!Number.isFinite(Number(seconds)) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;

  if (hrs > 0) {
    return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

return {getActiveVideoElement,getActivePlayerElement,getElementViewportRect,getActiveVideoInfo,resetSubtitleHistory,sampleSubtitleHistory,trackSubtitles,getRecentSubtitleDialogue,getCurrentSubtitleCues,detectSeasonAndEpisode};
})();
const mod4 = (() => {


const netflixDetector = {
  name: 'netflix',

  matches(hostname) {
    return hostname === 'netflix.com' || hostname.endsWith('.netflix.com');
  },

  detect() {
    const url = window.location.href;
    const pathname = window.location.pathname;

    if (!pathname.startsWith('/watch/')) {
      return null;
    }

    const videoIdMatch = pathname.match(/^\/watch\/(\d+)/);
    const videoId = videoIdMatch ? videoIdMatch[1] : null;

    let title = null;
    let type = null;

    const pageTitle = document.title;
    if (pageTitle && pageTitle !== 'Netflix') {
      title = pageTitle.replace(/\s*\|\s*Netflix\s*$/i, '').trim();
    }

    if (!title) {
      const selectors = [
        '[data-uia="video-title"]',
        '.video-title',
        '.ellipsize-text',
        '.title-card-container .title-card',
      ];
      for (const sel of selectors) {
        const el = document.querySelector(sel);
        if (el?.textContent?.trim()) {
          title = el.textContent.trim();
          break;
        }
      }
    }

    if (!title) {
      const jsonLd = extractJsonLd();
      if (jsonLd?.name) {
        title = jsonLd.name;
        type = jsonLd['@type'] === 'TVSeries' ? 'tv' : 'movie';
      }
    }

    if (!title) return null;

    return {
      title,
      type: type || null,
      year: null,
      platform: 'netflix',
      platformId: videoId,
    };
  },
};

function extractJsonLd() {
  const scripts = document.querySelectorAll('script[type="application/ld+json"]');
  for (const script of scripts) {
    try {
      const data = JSON.parse(script.textContent);
      if (data?.name) return data;
    } catch {
    }
  }
  return null;
}

return {netflixDetector};
})();
const mod5 = (() => {


const primeDetector = {
  name: 'prime',

  matches(hostname) {
    return (hostname === 'primevideo.com' || hostname.endsWith('.primevideo.com')) ||
      ((hostname === 'amazon.com' || hostname.endsWith('.amazon.com')) && window.location.pathname.startsWith('/gp/video'));
  },

  detect() {
    const pathname = window.location.pathname;

    let asin = null;
    const asinMatch = pathname.match(/(?:detail|dp)\/([A-Z0-9]{10})/i);
    if (asinMatch) {
      asin = asinMatch[1];
    }

    let title = null;
    let type = null;
    let year = null;

    const pageTitle = document.title;
    if (pageTitle) {
      title = pageTitle
        .replace(/^Watch\s+/i, '')
        .replace(/\s*[-–|]\s*(Prime Video|Amazon\.com).*$/i, '')
        .trim();
    }

    if (!title) {
      const selectors = [
        '[data-automation-id="title"]',
        '.av-detail-section h1',
        'h1[data-testid="title"]',
        '.dv-node-dp-title',
      ];
      for (const sel of selectors) {
        const el = document.querySelector(sel);
        if (el?.textContent?.trim()) {
          title = el.textContent.trim();
          break;
        }
      }
    }

    if (!title) {
      const jsonLd = extractJsonLd();
      if (jsonLd?.name) {
        title = jsonLd.name;
        type = jsonLd['@type'] === 'TVSeries' ? 'tv' : 'movie';
        if (jsonLd.datePublished) {
          year = new Date(jsonLd.datePublished).getFullYear();
        }
      }
    }

    if (!title) {
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle?.content) {
        title = ogTitle.content
          .replace(/\s*[-–|]\s*(Prime Video|Amazon).*$/i, '')
          .trim();
      }
    }

    if (!title) return null;

    return {
      title,
      type: type || null,
      year: year || null,
      platform: 'prime',
      platformId: asin,
    };
  },
};

function extractJsonLd() {
  const scripts = document.querySelectorAll('script[type="application/ld+json"]');
  for (const script of scripts) {
    try {
      const data = JSON.parse(script.textContent);
      if (data?.name) return data;
    } catch {
    }
  }
  return null;
}

return {primeDetector};
})();
const mod6 = (() => {


const hotstarDetector = {
  name: 'hotstar',

  matches(hostname) {
    return (
      hostname === 'jiohotstar.com' || hostname.endsWith('.jiohotstar.com') ||
      hostname === 'hotstar.com' || hostname.endsWith('.hotstar.com') ||
      hostname === 'jiocinema.com' || hostname.endsWith('.jiocinema.com')
    );
  },

  detect() {
    const pathname = window.location.pathname;

    let title = null;
    let type = null;
    let year = null;

    if (pathname.includes('/movies/') || pathname.includes('/movie/')) {
      type = 'movie';
    } else if (
      pathname.includes('/shows/') ||
      pathname.includes('/tv/') ||
      pathname.includes('/tv-shows/') ||
      pathname.includes('/series/')
    ) {
      type = 'tv';
    }

    const domSelectors = [
      '[data-testid="player-title"]',
      '[data-testid="content-title"]',
      '[data-testid="title"]',
      '.shaka-player-title',
      '.player-title',
      '.player-metadata-title',
      '.title-name',
      '.content-title',
      'h1[class*="title" i]',
      'div[class*="player" i] div[class*="title" i]',
    ];

    for (const sel of domSelectors) {
      const el = document.querySelector(sel);
      const text = el?.textContent?.trim();
      if (text && text.length > 1 && !text.toLowerCase().includes('jiohotstar')) {
        title = cleanTitleString(text);
        if (title) break;
      }
    }

    if (!title) {
      const jsonLd = extractJsonLd();
      if (jsonLd?.name) {
        title = cleanTitleString(jsonLd.name);
        if (jsonLd['@type']) {
          const t = jsonLd['@type'].toLowerCase();
          if (t.includes('movie') || t.includes('film')) type = 'movie';
          else if (t.includes('tv') || t.includes('series') || t.includes('episode')) type = 'tv';
        }
        if (jsonLd.datePublished) {
          year = new Date(jsonLd.datePublished).getFullYear();
        }
      }
    }

    if (!title) {
      const meta =
        document.querySelector('meta[property="og:title"]')?.content ||
        document.querySelector('meta[name="twitter:title"]')?.content;
      if (meta) {
        title = cleanTitleString(meta);
      }
    }

    if (!title && document.title) {
      title = cleanTitleString(document.title);
    }

    if (!title || title.length < 2) {
      const slugMatch = pathname.match(
        /(?:\/(?:in|us|ca|gb|my|th|id))?\/(?:movies|movie|shows|tv|tv-shows|watch)\/([a-zA-Z0-9-]+?)(?:\/\d+|$)/i
      );
      if (slugMatch && slugMatch[1]) {
        const rawSlug = slugMatch[1].replace(/-\d+$/, ''); // strip trailing numeric IDs
        title = formatSlugToTitle(rawSlug);
      }
    }

    if (!title || title.length < 2) return null;

    return {
      title,
      type,
      year,
      platform: 'hotstar',
      platformId: null,
    };
  },
};


function cleanTitleString(raw) {
  if (!raw || typeof raw !== 'string') return null;

  let str = raw.trim();

  str = str.replace(/^(Watch|Stream|Play)\s+/i, '');

  str = str.replace(
    /\s*(?:[-–|•:]\s*)?(?:Watch\s+(?:on|in\s+HD\s+on)\s+)?(?:Disney\+?\s*Hotstar|JioHotstar|Hotstar|JioCinema|Disney).*$/i,
    ''
  );

  str = str.replace(
    /\s*(?:in\s+HD|Full\s+HD|Full\s+Movie|All\s+Episodes?|Online(?:\s+Free)?|Free\s+Streaming).*$/i,
    ''
  );
  str = str.replace(/\s*(?:Season\s+\d+|Episode\s+\d+|S\d+\s*E\d+).*$/i, '');

  str = str.replace(/\s*[-–|•:]\s*$/, '').trim();

  return str.length >= 2 ? str : null;
}


function formatSlugToTitle(slug) {
  if (!slug) return null;
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
    .trim();
}

function extractJsonLd() {
  const scripts = document.querySelectorAll('script[type="application/ld+json"]');
  for (const script of scripts) {
    try {
      const data = JSON.parse(script.textContent);
      if (data?.name) return data;
      if (data?.['@graph']) {
        const item = data['@graph'].find((g) => g?.name && (g['@type']?.includes('Movie') || g['@type']?.includes('TV')));
        if (item) return item;
      }
    } catch {
    }
  }
  return null;
}

return {hotstarDetector};
})();
const mod7 = (() => {


const MOVIE_CHANNELS = [
  'rotten tomatoes',
  'movieclips',
  'warner bros',
  'sony pictures',
  'universal pictures',
  'paramount',
  'a24',
  'marvel',
  'dc',
  'lionsgate',
  'walt disney',
  'searchlight',
  'mgm',
  '20th century',
  'netflix',
  'prime video',
  'hbo',
  'filmspot',
  'kinocheck',
];

const MOVIE_KEYWORDS = [
  'trailer',
  'teaser',
  'movie clip',
  'scene clip',
  'official clip',
  'full movie',
  'sneak peek',
  'featurette',
  'buy or rent',
  'free with ads',
];

const youtubeDetector = {
  name: 'youtube',

  matches(hostname) {
    return (hostname === 'youtube.com' || hostname.endsWith('.youtube.com')) &&
      hostname !== 'music.youtube.com' && !hostname.endsWith('.music.youtube.com');
  },

  detect() {
    const path = window.location.pathname;
    if (!path.startsWith('/watch') && !path.startsWith('/embed/')) {
      return null;
    }

    let rawTitle = null;

    const titleEl =
      document.querySelector('h1.ytd-watch-metadata yt-formatted-string') ||
      document.querySelector('h1.title yt-formatted-string') ||
      document.querySelector('.ytp-title-link');

    if (titleEl?.textContent?.trim()) {
      rawTitle = titleEl.textContent.trim();
    } else {
      rawTitle = (document.title || '').replace(/\s*-\s*YouTube\s*$/i, '').trim();
    }

    if (!rawTitle || rawTitle.length < 2) return null;

    const channelEl =
      document.querySelector('ytd-channel-name yt-formatted-string') ||
      document.querySelector('#channel-name yt-formatted-string') ||
      document.querySelector('.ytd-video-owner-renderer #channel-name');

    const channelName = (channelEl?.textContent || '').trim().toLowerCase();

    const badgeText = Array.from(document.querySelectorAll('ytd-badge-supported-renderer, .ytd-badge-supported-renderer'))
      .map(b => b.textContent || '')
      .join(' ')
      .toLowerCase();

    const isRentalOrStore =
      badgeText.includes('buy or rent') ||
      badgeText.includes('free with ads') ||
      badgeText.includes('youtube movies');

    const isStudioChannel = MOVIE_CHANNELS.some(c => channelName.includes(c));

    const lowerRaw = rawTitle.toLowerCase();
    const hasMovieKeywords = MOVIE_KEYWORDS.some(kw => lowerRaw.includes(kw));

    const isMovieContent = isRentalOrStore || isStudioChannel || hasMovieKeywords;

    let year = null;
    const yearMatch = rawTitle.match(/[\(\[]\s*((?:19|20)\d{2})\s*[\)\]]/);
    if (yearMatch) {
      year = parseInt(yearMatch[1], 10);
    }

    let cleaned = rawTitle;

    cleaned = cleaned.replace(/\s*\|\s*(?:Rotten Tomatoes|Movieclips|FilmSpot|Sony Pictures|Warner Bros|Universal|Paramount|Netflix|HBO).*$/i, '');

    cleaned = cleaned
      .replace(/\s*[\(\[]?\s*(?:Official\s+)?(?:Final\s+|Main\s+|Teaser\s+|Extended\s+)?(?:Trailer|Teaser|Sneak\s+Peek|Featurette|Promo|Clip|Scene|Movie\s+Clip|Preview|B-Roll)(?:\s*#?\d+)?\s*[\)\]]?/gi, '')
      .replace(/\s*[\(\[]?\s*(?:4K|HD|1080p|720p|Ultra\s*HD|Remastered|IMAX|Dolby)\s*[\)\]]?/gi, '')
      .replace(/\s*[\(\[]?\s*(?:Full\s+Movie|Complete\s+Film|Hindi\s+Dubbed|Dual\s+Audio)\s*[\)\]]?/gi, '')
      .replace(/\s*[\(\[]\s*(?:19|20)\d{2}\s*[\)\]]/g, '') // remove year from title string since we captured it
      .replace(/\s*-\s*Movie\s*(?:HD|4K)?/gi, '')
      .replace(/^[\s"'\-:–—]+|[\s"'\-:–—]+$/g, '')
      .trim();

    if (cleaned.length < 2) {
      cleaned = rawTitle;
    }

    console.log(`[wos:youtube] Raw: "${rawTitle}" → Cleaned: "${cleaned}" (isMovieContent: ${isMovieContent})`);

    return {
      title: cleaned,
      type: 'movie',
      year,
      platform: 'youtube',
      isNonMovieContent: !isMovieContent,
    };
  },
};

return {youtubeDetector};
})();
const mod8 = (() => {


const { getActiveVideoElement } = mod2;

const genericDetector = {
  name: 'generic',

  matches() {
    return true;
  },

  detect() {
    let rawTitle = null;
    let type = null;
    let year = null;
    let season = null;
    let episode = null;

    const scripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (const script of scripts) {
      try {
        const data = JSON.parse(script.textContent);
        const item = Array.isArray(data) ? data[0] : (data['@graph'] ? data['@graph'][0] : data);
        if (item?.name && (item['@type']?.includes?.('Movie') || item['@type']?.includes?.('TV') || item['@type']?.includes?.('Video'))) {
          rawTitle = item.name;
          type = item['@type']?.includes?.('TV') ? 'tv' : 'movie';
          if (item.datePublished) {
            year = new Date(item.datePublished).getFullYear();
          }
          break;
        }
      } catch (_) {}
    }

    if (!rawTitle) {
      const ogTitle = document.querySelector(
        'meta[property="og:title"], meta[name="twitter:title"], meta[name="title"], meta[itemprop="name"]'
      );
      if (ogTitle?.content && ogTitle.content.trim().length > 1) {
        rawTitle = ogTitle.content.trim();
      }
    }

    if (!type) {
      const ogType = document.querySelector('meta[property="og:type"]')?.content?.toLowerCase() || '';
      if (ogType.includes('movie') || ogType.includes('film')) type = 'movie';
      else if (ogType.includes('tv') || ogType.includes('series') || ogType.includes('episode')) type = 'tv';
    }

    if (!rawTitle) {
      const video = getActiveVideoElement();
      if (video) {
        const container = video.closest(
          '.player, #player, .video-player, #video-player, .jwplayer, .video-js, main, article, section, [role="main"]'
        );
        if (container) {
          const heading = container.querySelector('h1, h2, .title, .video-title, .entry-title');
          if (heading && heading.textContent.trim().length > 2) {
            rawTitle = heading.textContent.trim();
          }
        }
      }
    }

    if (!rawTitle) {
      const mainHeading = document.querySelector('h1.entry-title, h1.movie-title, .post-title h1, h1.title, h1');
      if (mainHeading && mainHeading.textContent.trim().length > 2) {
        rawTitle = mainHeading.textContent.trim();
      }
    }

    if (!rawTitle) {
      rawTitle = document.title ? document.title.trim() : null;
    }

    if (!rawTitle) return null;

    let title = rawTitle;


    title = title.replace(/\.(mp4|mkv|avi|mov|wmv|flv|webm|m4v)\b/gi, '');

    if (!year) {
      const yearMatch = title.match(/[\(\[\b\s]((?:19|20)\d{2})[\)\]\b\s]/);
      if (yearMatch) {
        year = parseInt(yearMatch[1], 10);
      }
    }

    const seMatch = title.match(
      /(?:S(?:eason\s*)?(\d+)[.\s_-]*E(?:pisode\s*)?(\d+)|Season\s*(\d+).*?Episode\s*(\d+))/i
    );
    if (seMatch) {
      type = 'tv';
      season = parseInt(seMatch[1] || seMatch[3], 10);
      episode = parseInt(seMatch[2] || seMatch[4], 10);
    }

    try {
      const host = window.location.hostname.replace(/^www\./i, '');
      const hostBase = host.split('.')[0];
      if (hostBase && hostBase.length > 2) {
        title = title
          .replace(new RegExp(`\\s*[-–|:]?\\s*(?:on\\s+)?(?:${host}|${hostBase})\\b.*$`, 'i'), '')
          .replace(new RegExp(`\\s+on\\s+${hostBase}\\b.*$`, 'i'), '');
      }
    } catch (_) {}

    title = title.replace(/^(?:Watch\s+|Watch\s+Online\s+|Stream\s+|Streaming\s+|Download\s+)+/i, '');

    title = title
      .replace(/\s*[-–|:]\s*(?:on\s+)?(?:Cinejoy|123movies|Gomovies|Fmovies|Soap2day|Bflix|Lookmovie|Sflix|Filmyzilla|Moviesda|Vegamovies|Katmoviehd|Todaypk).*$/i, '')
      .replace(/\s+on\s+[\w.-]+\.[a-z]{2,}\s*$/i, '');

    title = title
      .replace(/\s*[-–|:]\s*(Watch|Stream|Play|Online|Free|Full|HD).*$/i, '')
      .replace(/\s*[-–|]\s*(Disney\+?|Hulu|HBO|Peacock|YouTube|Crunchyroll).*$/i, '')
      .replace(
        /\s*[\(\[]?\s*(?:Full\s+Movie|Full\s+Episode|Watch\s+Online|Free\s+Online|Online\s+Free|Free\s+HD|Hindi\s+Dubbed|Dual\s+Audio|English\s+Subbed|HD\s*Rip|Web-?DL|WebRip|BluRay|BRRip|BDRip|DVDRip|1080p|720p|480p|4K|2160p|UHD|HDR|HDRip|CAMRip|HQ|x264|x265|HEVC|AAC)\s*[\)\]]?/gi,
        ''
      )
      .replace(/[\(\[]\s*(?:19|20)\d{2}\s*[\)\]]/g, '')
      .replace(/(?:S\d+E\d+|Season\s*\d+|Episode\s*\d+).*$/i, '')
      .replace(/^[\s"'\-:–—]+|[\s"'\-:–—]+$/g, '')
      .trim();

    if (!title || title.length < 2) {
      title = rawTitle;
    }


    const isMusicHost = /(^|\.)((music\.youtube\.com)|(open\.spotify\.com)|(music\.apple\.com)|(soundcloud\.com)|(tidal\.com)|(deezer\.com))$/i.test(
      window.location.hostname
    );

    return {
      title,
      type,
      year,
      season,
      episode,
      platform: 'generic',
      platformId: null,
      isNonMovieContent: isMusicHost,
    };
  },
};

return {genericDetector};
})();
const mod9 = (() => {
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
const mod3 = (() => {


const { netflixDetector } = mod4;
const { primeDetector } = mod5;
const { hotstarDetector } = mod6;
const { youtubeDetector } = mod7;
const { genericDetector } = mod8;

const { getActiveVideoElement } = mod2;
const { parseTitle } = mod9;

const detectors = [netflixDetector, primeDetector, hotstarDetector, youtubeDetector, genericDetector];

function playerMetadata(video) {
  const scope = video?.closest?.('[data-player], .player, .video-js, .jwplayer, [class*="player" i]') ||
    video?.getRootNode?.() || document;
  const selectors = [
    '[data-uia="video-title"] h4, [data-uia="video-title"] h1',
    '[data-testid="player-title"], [data-testid="video-title"], [data-testid="content-title"]',
    '[data-automation-id="title"], .player-title, .jw-title-primary, .vjs-title-bar-title, .video-title',
    '[class*="player" i] h1, [class*="player" i] h2, [class*="player" i] [class*="title" i]:not([class*="subtitle" i])',
    '[data-uia="video-title"], [data-testid="title"]',
  ];
  for (const root of new Set([scope, document])) {
    for (const selector of selectors) {
      const el = root.querySelector(selector);
      const parsed = parseTitle(el?.textContent);
      if (parsed) return parsed;
    }
  }
  return parseTitle(video?.getAttribute?.('title')) ||
    parseTitle(globalThis.navigator?.mediaSession?.metadata?.title) ||
    parseTitle(video?.getAttribute?.('aria-label'));
}

function structuredTitle() {
  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const json = JSON.parse(script.textContent);
      for (const entry of [json['@graph'] || json].flat()) {
        const kind = String(entry?.['@type'] || '');
        if (!/Movie|TVSeries|TVEpisode|VideoObject/i.test(kind)) continue;
        const parsed = parseTitle(entry.partOfSeries?.name || entry.name);
        if (parsed) return {
          ...parsed, type: /TV/i.test(kind) ? 'tv' : /Movie/i.test(kind) ? 'movie' : parsed.type,
          year: parsed.year || Number(entry.datePublished?.slice(0, 4)) || null,
          season: Number(entry.partOfSeason?.seasonNumber) || parsed.season,
          episode: Number(entry.episodeNumber) || parsed.episode,
        };
      }
    } catch { /* Other page widgets can publish malformed JSON-LD. */ }
  }
  return null;
}

function detectTitle() {
  const { hostname, pathname } = window.location;
  const detector = detectors.find(d => d.matches(hostname));
  let site;
  try { site = detector.detect(); } catch { /* Metadata may load after the player. */ }
  if (site?.isNonMovieContent) return site;
  const video = getActiveVideoElement();
  const active = detector !== youtubeDetector && playerMetadata(video);
  const structured = structuredTitle();
  const primary = parseTitle(site?.title);
  const path = pathname.match(/\/(?:movies?|shows?|series|tv|watch)\/([^/]+)/i);
  const slug = path && path[1].includes('-')
    ? parseTitle(path[1].replace(/-\d{6,}$/, '').replace(/-/g, ' ')) : null;
  const frameTitle = !video && parseTitle(document.querySelector('iframe[allowfullscreen][title]')?.title);
  const filename = video?.currentSrc?.split(/[?#]/)[0].split('/').pop();
  const file = filename && /\.(?:mp4|webm|mkv|mov)$/i.test(filename)
    ? parseTitle(filename.replace(/%20/g, ' ')) : null;
  const heading = parseTitle(document.querySelector('h1')?.textContent);
  const best = active || (detector === youtubeDetector && primary) || structured ||
    primary || heading || slug || frameTitle || parseTitle(document.title) || file;
  if (!best) return null;
  const related = item => item?.title?.toLowerCase() === best.title.toLowerCase();
  const samePage = related(primary) ? site : null;
  const sameSchema = related(structured) ? structured : null;
  return {
    ...best, platform: site?.platform || detector.name,
    type: best.type || sameSchema?.type || samePage?.type || null,
    year: best.year || sameSchema?.year || samePage?.year || null,
    season: best.season || sameSchema?.season || samePage?.season || null,
    episode: best.episode || sameSchema?.episode || samePage?.episode || null,
    playbackHint: !!(active || structured || slug || frameTitle || detector !== genericDetector || heading ||
      /\/(?:watch|movie|series|tv|video|play)(?:\/|$)/i.test(pathname) ||
      document.querySelector('meta[property="og:video"],meta[property="og:type"][content*="video"],meta[property="og:title"]')),
  };
}

return {detectTitle};
})();
const mod1 = (() => {
const { getActivePlayerElement, getElementViewportRect } = mod2;
const { detectTitle } = mod3;
const { titleSignature } = mod9;

function observePlayback(overlay, request) {
  let enabled = false;
  let disposed = false;
  let timer;
  let embedded = null;
  let previous = '';
  let dismissed = '';
  let pending = '';
  let completed = '';
  let retryAt = 0;
  let attempts = 0;
  let lastRoute = '';
  let lastPlayer = null;
  let manualGeneration = -1;

  const routeKey = () => location.origin + location.pathname + (location.pathname === '/watch' ? location.search : '');
  function rememberPlayer() {
    lastPlayer = getActivePlayerElement();
    lastRoute = routeKey();
    pending = '';
  }

  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(check, 300);
  };

  function check() {
    if (disposed || document.hidden || (!enabled && !overlay.isOpen())) return;
    if (overlay.state === 'loading' || overlay.currentView !== 'onscreen' || !overlay.searchBar.hidden ||
        overlay._editingTitle) return;
    const player = getActivePlayerElement();
    if (!player) return;
    const frame = player.tagName === 'IFRAME';
    const bounds = getElementViewportRect(player);
    if (!bounds || bounds.width < 280 || bounds.height < 150 || bounds.bottom < 80 ||
        bounds.top >= innerHeight - 80 || bounds.left >= innerWidth || bounds.right <= 0) return;
    if (!overlay.isOpen()) {
      if (frame) {
        if (!embedded || embedded !== player) return;
      } else if (player.tagName !== 'VIDEO' || player.paused || player.ended || player.readyState < 2 ||
                 player.loop && player.muted || player.duration > 0 && player.duration <= 25) return;
    }
    const route = routeKey();
    const changed = route !== lastRoute || player !== lastPlayer;
    if (changed) {
      lastRoute = route;
      lastPlayer = player;
      completed = dismissed = previous = pending = '';
      attempts = retryAt = 0;
      manualGeneration = -1;
    }
    if (manualGeneration === overlay._generation) return;
    const info = detectTitle();
    if (!info?.title || info.isNonMovieContent) return;
    if (!overlay.isOpen() && !info.playbackHint && !document.fullscreenElement &&
        !(player.duration >= 1200 && !player.muted)) return;

    const key = titleSignature(info);
    if (previous !== key) {
      previous = key;
      attempts = retryAt = 0;
    }
    if (key === completed || key === pending || key === dismissed || attempts >= 3 || Date.now() < retryAt) return;
    if (overlay.isOpen() && overlay._fullCast.length && !changed &&
        overlay._title.toLowerCase() === info.title.toLowerCase() &&
        (!info.episode || overlay._episode === info.episode && overlay._season === info.season)) {
      completed = key;
      return;
    }
    pending = key;
    attempts++;
    retryAt = Date.now() + (attempts === 1 ? 3500 : 12000);
    request(info, key).catch(() => {}).finally(() => {
      if (pending === key) pending = '';
    });
  }

  function settings(changes, area) {
    if (area !== 'local') return;
    if (changes.wosAutoPlay) enabled = changes.wosAutoPlay.newValue !== false;
    if (changes.tmdbApiKey) {
      completed = '';
      attempts = retryAt = 0;
    }
    schedule();
  }
  chrome.storage.local.get('wosAutoPlay').then(values => {
    if (disposed) return;
    enabled = values.wosAutoPlay !== false;
    schedule();
  }).catch(() => {});
  chrome.storage.onChanged.addListener(settings);
  const events = ['playing', 'loadedmetadata', 'visibilitychange', 'fullscreenchange'];
  for (const event of events) document.addEventListener(event, schedule, true);
  const interval = setInterval(() => {
    if (!document.hidden && (overlay.isOpen() || embedded || document.querySelector('video'))) check();
  }, 2500);
  return {
    embed(origin, playing) {
      const frame = getActivePlayerElement();
      if (frame?.tagName !== 'IFRAME' || !frame.src) return;
      try { if (new URL(frame.src).origin !== origin) return; } catch { return; }
      embedded = playing ? frame : null;
      schedule();
    },
    accept(key) {
      if (disposed || document.hidden || (!enabled && !overlay.isOpen()) || key !== pending ||
          previous !== key || dismissed === key || overlay._editingTitle || !overlay.searchBar.hidden ||
          overlay.currentView !== 'onscreen' || manualGeneration === overlay._generation ||
          lastPlayer !== getActivePlayerElement() || !lastPlayer?.isConnected) return false;
      if (titleSignature(detectTitle() || {}) !== key) return false;
      completed = key;
      return true;
    },
    dismiss() { rememberPlayer(); dismissed = previous || titleSignature(detectTitle() || {}); },
    manual() { rememberPlayer(); manualGeneration = overlay._generation; },
    stop() {
      disposed = true;
      clearInterval(interval);
      clearTimeout(timer);
      for (const event of events) document.removeEventListener(event, schedule, true);
      chrome.storage.onChanged.removeListener(settings);
    },
  };
}

return {observePlayback};
})();
const mod10 = (() => {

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
const mod12 = ":host {\n  --accent: #85ddff;\n  --line: #ffffff18;\n  --muted: #b3c3d2;\n  color-scheme: dark;\n}\n*, *::before, *::after { box-sizing: border-box; }\n[hidden] { display: none !important; }\n.wos-panel {\n  position: fixed;\n  inset: 18px 18px auto auto;\n  width: min(390px, 100vw - 36px);\n  max-height: min(730px, 100dvh - 36px);\n  display: none;\n  flex-direction: column;\n  overflow: hidden;\n  border: 1px solid #ffffff24;\n  border-radius: 18px;\n  background: radial-gradient(ellipse at 0 0, #20445788, transparent 64%), linear-gradient(155deg, #111d2af7, #0a0e16f5);\n  box-shadow: 0 20px 65px #0008, 0 2px 10px #0005;\n  color-scheme: dark;\n  color: #fafaff;\n  font: 14px/1.45 -apple-system, BlinkMacSystemFont, \"Segoe UI\", system-ui, sans-serif;\n  text-align: left;\n  -webkit-font-smoothing: antialiased;\n  direction: ltr;\n}\n.wos-panel.wos-visible {\n  display: flex;\n  pointer-events: auto;\n  animation: enter 160ms ease-out;\n}\n@keyframes enter { from { opacity: 0; transform: translateY(-6px); } }\n@keyframes turn { to { transform: rotate(360deg); } }\n@keyframes pulse { to { opacity: .4; } }\nh1, h2, p { margin: 0; }\nbutton, input, a { color: inherit; font: inherit; }\nbutton, input { background: none; border: 0; padding: 0; }\nbutton, a, [role=button] { cursor: pointer; text-decoration: none; }\nbutton { border-radius: 9px; font-weight: 550; }\nbutton:disabled { cursor: wait; opacity: .6; }\nbutton, a, .wos-card { transition: color 120ms, background 120ms; }\n:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }\nsvg { flex: none; display: block; }\n.wos-header, .wos-wordmark, nav, .wos-heading, .wos-section-title, .wos-card, .wos-card-trailing,\n.wos-footer, .wos-quiet-music-row, .wos-quiet-music-btn, .wos-detail-back-btn,\n.wos-filter, .wos-search-bar, .wos-prompt-input-row, .wos-detail-hero, .wos-detail-link {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n.wos-header, nav, .wos-heading, .wos-footer, .wos-search-bar { flex: none; }\n.wos-header { padding: 13px 12px 10px 18px; gap: 2px; }\n.wos-wordmark { flex: 1; font-size: 14px; font-weight: 670; letter-spacing: -.35px; }\n.wos-wordmark svg, .wos-footer svg { color: var(--accent); }\n.wos-icon-btn { width: 34px; height: 34px; display: grid; place-items: center; color: #c3c2d1; }\n.wos-icon-btn:hover, .wos-icon-btn.wos-active, .wos-card:hover, .wos-card:focus-visible,\n.wos-detail-link:hover, .wos-pill:hover, .wos-film-card:hover { background: #ffffff0e; color: white; }\n.wos-spinning svg { animation: turn .75s linear infinite; }\n.wos-heading { padding: 4px 19px 12px; justify-content: space-between; }\n.wos-title-text, .wos-actor-name, .wos-character-name, .wos-film-title, .wos-film-sub, .wos-music-text {\n  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;\n}\n.wos-title-text { font-size: 22px; letter-spacing: -.7px; line-height: 1.3; font-weight: 670; }\n.wos-episode-eyebrow, .wos-section-title span, kbd { color: var(--muted); font-size: 12px; font-variant-numeric: tabular-nums; }\n.wos-episode-eyebrow { flex: none; white-space: pre; }\nnav { border-bottom: 1px solid var(--line); padding: 0 14px 0 18px; gap: 20px; }\n[data-view] {\n  height: 41px; border-radius: 0; padding-inline: 2px;\n  border-bottom: 2px solid transparent; font-size: 14px; color: var(--muted);\n}\n[data-view]:hover { color: white; }\n[data-view][aria-pressed=true] { color: var(--accent); border-color: var(--accent); }\n[data-view] span { margin-left: 3px; background: #ffffff10; font-size: 11px; padding: 2px 6px; border-radius: 6px; }\nnav .wos-icon-btn { margin-left: auto; }\n.wos-content {\n  min-height: 0;\n  padding: 10px 12px 14px;\n  overflow: auto;\n  scrollbar-width: thin;\n  scrollbar-color: #ffffff30 transparent;\n  overscroll-behavior: contain;\n}\n.wos-section-title { padding: 4px 9px 8px; justify-content: space-between; }\n.wos-section-title strong, .wos-detail-section-title {\n  color: #bfbdcd; font-size: 11px; font-weight: 670; text-transform: uppercase; letter-spacing: 1.2px;\n}\n.wos-section-title strong::before {\n  content: \"\"; display: inline-block; width: 6px; height: 6px; margin: 0 7px 2px 0;\n  background: #9492a5; border-radius: 50%;\n}\n.wos-section-title[data-live=true] strong::before { background: #76dfba; box-shadow: 0 0 0 3px #76dfba18; }\n.wos-card, .wos-skeleton { border-radius: 13px; gap: 14px; padding: 9px; }\n.wos-card + .wos-card { margin-top: 2px; }\n.wos-photo-wrap, .wos-skeleton-photo { flex: none; width: 52px; height: 62px; border-radius: 11px; overflow: hidden; }\n.wos-photo, .wos-photo-placeholder, .wos-film-poster, .wos-film-poster-placeholder {\n  display: block; width: 100%; height: 100%; object-fit: cover; object-position: center 26%;\n}\n.wos-photo-placeholder, .wos-detail-photo-placeholder, .wos-film-poster-placeholder {\n  display: grid; place-items: center; color: #dfd6ff; font-size: 17px; font-weight: 600;\n  background: linear-gradient(145deg, #51486c, #2a273f);\n}\n[data-tint=\"1\"] { background: linear-gradient(145deg, #324e64, #202b40); color: #c4e7ff; }\n[data-tint=\"2\"] { background: linear-gradient(145deg, #634351, #3d2837); color: #ffd4e6; }\n.wos-info { min-width: 0; flex: 1; }\n.wos-actor-name { font-size: 15px; font-weight: 625; letter-spacing: -.2px; }\n.wos-character-name { font-size: 13px; margin-top: 3px; color: var(--muted); }\n.wos-card-trailing { gap: 4px; }\n.wos-card-arrow { color: #8d8b9f; }\n.wos-card:hover .wos-card-arrow { color: white; }\n.wos-match-pill { color: var(--accent); font-size: 11px; font-weight: 550; }\n.wos-match-pill-live { color: #87deb9; }\n.wos-footer { border-top: 1px solid var(--line); padding: 10px 18px; justify-content: space-between; gap: 14px; }\n.wos-quiet-music-row { min-width: 0; color: #d2d1e1; font-size: 13px; min-height: 32px; }\n.wos-quiet-music-btn { min-height: 32px; }\n.wos-quiet-music-btn:hover { color: var(--accent); }\nkbd { flex: none; font-family: inherit; border: 1px solid #ffffff26; padding: 2px 7px; border-radius: 6px; }\n.wos-search-bar { padding: 0 18px 12px; }\n.wos-search-input, .wos-filter {\n  width: 100%; min-width: 0; height: 40px; border-radius: 10px; background: #ffffff09;\n  padding: 0 12px; border: 1px solid #ffffff24;\n}\n.wos-filter { margin: 3px 8px 7px; width: auto; color: var(--muted); }\n.wos-filter input { flex: 1; min-width: 0; height: 100%; color: white; outline: none; }\n.wos-filter:focus-within { border-color: var(--accent); }\ninput::placeholder { color: #aaa8bb; }\n.wos-search-submit { padding: 0 16px; min-height: 40px; background: var(--accent); color: #211a35; }\n.wos-search-submit:hover { background: #d5caff; }\n.wos-search-prompt-card, .wos-empty { padding: 3px 9px 11px; }\n.wos-prompt-title, .wos-empty-title { font-size: 22px; font-weight: 650; letter-spacing: -.6px; }\n.wos-prompt-sub, .wos-empty-sub { font-size: 14px; line-height: 1.55; color: #bab9ca; margin: 7px 0 16px; overflow-wrap: anywhere; }\n.wos-pills-wrap { display: flex; gap: 7px; flex-wrap: wrap; margin-top: 14px; }\n.wos-pill, .wos-detail-link { color: #d8d5e5; border: 1px solid #ffffff20; padding: 7px 11px; font-size: 12px; border-radius: 10px; }\n.wos-detail-view { padding: 0 8px 6px; }\n.wos-anim-forward { animation: enter 140ms ease-out; }\n.wos-detail-back-btn, .wos-bio-more-btn { min-height: 32px; color: var(--accent); font-size: 13px; }\n.wos-detail-hero { gap: 16px; margin-block: 12px 20px; }\n.wos-detail-photo, .wos-detail-photo-placeholder { width: 94px; height: 122px; object-fit: cover; border-radius: 14px; flex: none; }\n.wos-detail-hero-info { min-width: 0; overflow-wrap: anywhere; }\n.wos-detail-name { font-size: 21px; letter-spacing: -.6px; line-height: 1.22; }\n.wos-detail-role { margin-top: 6px; color: #e1dcee; }\n.wos-detail-submeta { margin-top: 8px; color: var(--muted); font-size: 12px; }\n.wos-detail-section { border-top: 1px solid var(--line); padding: 15px 0; }\n.wos-detail-section-title { margin-bottom: 9px; }\n.wos-detail-bio { color: #d6d5df; line-height: 1.6; overflow-wrap: anywhere; }\n.wos-detail-bio.clamped { display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }\n.wos-film-grid { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 15px 10px; }\n.wos-film-card { border-radius: 9px; }\n.wos-film-poster-wrap { position: relative; aspect-ratio: 2/3; overflow: hidden; border-radius: 9px; }\n.wos-film-poster-placeholder { text-align: center; padding: 6px; font-size: 12px; overflow-wrap: anywhere; }\n.wos-film-rating-badge, .wos-film-type-badge { position: absolute; left: 5px; bottom: 5px; font-size: 10px; background: #101018dd; border-radius: 5px; padding: 2px 5px; }\n.wos-film-type-badge { left: auto; right: 5px; top: 5px; bottom: auto; }\n.wos-film-title { margin-top: 6px; font-size: 12px; font-weight: 600; }\n.wos-film-sub { font-size: 11px; color: var(--muted); }\n.wos-detail-links { display: flex; flex-wrap: wrap; gap: 8px; }\n.wos-detail-link { flex: 1; justify-content: center; white-space: nowrap; }\n.wos-link-icon { font-weight: 700; color: var(--accent); }\n.wos-skeleton { display: flex; align-items: center; animation: pulse 800ms ease-in-out infinite alternate; }\n.wos-skeleton-info { flex: 1; }\n.wos-skeleton-photo, .wos-skeleton-name, .wos-skeleton-char { background: #ffffff13; }\n.wos-skeleton-name, .wos-skeleton-char { width: 65%; height: 13px; border-radius: 4px; }\n.wos-skeleton-char { width: 45%; height: 11px; margin-top: 8px; }\n/* The scene rail has space for up to three portraits. The cast list keeps\n   its denser vertical rows so keyboard filtering stays predictable. */\n.wos-heading { position: relative; margin-bottom: 5px; }\n.wos-heading::after {\n  content: \"\"; position: absolute; bottom: 0; height: 2px; inset-inline: 19px;\n  background: linear-gradient(90deg,var(--accent) var(--progress,0%),#ffffff14 var(--progress,0%));\n  border-radius: 4px;\n}\n.wos-portraits { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 7px; padding: 2px 3px 0; }\n.wos-portraits .wos-card {\n  display: flex; flex-direction: column; align-items: stretch; gap: 8px;\n  padding: 3px 3px 8px; margin: 0; position: relative; min-width: 0;\n}\n.wos-portraits .wos-photo-wrap { width: 100%; height: auto; aspect-ratio: 4/5; border-radius: 10px; }\n.wos-portraits .wos-photo { transition: transform 180ms ease; }\n.wos-portraits .wos-card:hover .wos-photo { transform: scale(1.045); }\n.wos-portraits .wos-photo-placeholder { font-size: 26px; font-weight: 550; letter-spacing: -.8px; }\n.wos-portraits .wos-info { padding-inline: 2px; }\n.wos-portraits .wos-actor-name, .wos-portraits .wos-character-name {\n  white-space: normal; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2;\n  font-size: 13px; line-height: 1.32; overflow-wrap: anywhere;\n}\n.wos-portraits .wos-character-name { font-size: 12px; }\n.wos-portraits .wos-card-arrow { display: none; }\n.wos-portraits .wos-card-trailing { position: absolute; top: 9px; left: 9px; }\n.wos-portraits .wos-match-pill { border-radius: 6px; padding: 3px 6px; background: #090f1ede; }\n.wos-portraits:has(.wos-card:only-child) { display: block; }\n.wos-portraits .wos-card:only-child { flex-direction: row; align-items: center; gap: 15px; }\n.wos-portraits .wos-card:only-child .wos-photo-wrap { width: 86px; }\n.wos-portraits .wos-card:only-child .wos-actor-name { font-size: 18px; }\n.wos-portraits .wos-card:only-child .wos-character-name { font-size: 14px; }\n.wos-portraits:has(.wos-card:nth-child(2):last-child) { grid-template-columns: repeat(2, minmax(0,1fr)); }\n.wos-portraits:has(.wos-card:nth-child(2):last-child) .wos-photo-wrap { aspect-ratio: 6/5; }\n.wos-expand { display: none; }\n.wos-panel.wos-mini {\n  flex-direction: row; width: fit-content; max-width: min(340px, 100vw - 36px);\n  align-items: center; border-radius: 16px; padding: 4px 5px 4px 11px;\n}\n.wos-mini > :not(.wos-header,.wos-expand), .wos-mini .wos-header > :not(.wos-close-btn) { display: none; }\n.wos-mini .wos-header { order: 2; padding: 0; }\n.wos-mini .wos-expand {\n  display: flex; min-width: 0; align-items: center; gap: 9px;\n  font-size: 13px; padding: 6px; text-align: left;\n}\n.wos-mini .wos-expand::before { content: \"Cast\"; font-size: 12px; color: var(--accent); }\n.wos-expand span { white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }\n.wos-retry { color: var(--accent); display: flex; gap: 7px; align-items: center; padding: 6px 0; margin-top: 12px; font-size: 13px; }\n@media (max-width: 400px), (max-height: 450px) {\n  .wos-panel { inset: 7px 7px auto auto; width: min(355px,100vw - 14px); max-height: calc(100dvh - 14px); border-radius: 16px; }\n  .wos-header, .wos-heading, .wos-footer { padding-block: 5px; }\n  .wos-title-text { font-size: 18px; }\n  .wos-card { gap: 9px; padding: 6px; }\n  .wos-photo-wrap { width: 44px; height: 52px; }\n}\n@media (max-width: 320px) { .wos-wordmark { font-size: 0; gap: 0; } }\n@media (max-height: 330px) { .wos-footer, .wos-heading { display: none; } }\n@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }\n";
const mod13 = (() => {





function detectNowPlaying() {
  try {
    const msResult = detectMediaSession();
    if (msResult) return msResult;
  } catch (e) {
    console.warn('[wos:now-playing] MediaSession error:', e);
  }

  const domDetectors = [
    detectYouTubeMusic,
    detectYouTube,
    detectSpotify,
    detectAppleMusic,
    detectSoundCloud,
    detectAmazonMusic,
    detectTidal,
    detectDeezer,
  ];

  for (const detector of domDetectors) {
    try {
      const info = detector();
      if (info && info.title) return info;
    } catch (_) {}
  }

  try {
    const generic = detectGenericAudio();
    if (generic) return generic;
  } catch (_) {}

  return null;
}


function detectMediaSession() {
  if (!navigator.mediaSession) return null;

  const host = location.hostname;
  const musicHost = [
    'music.youtube.com',
    'open.spotify.com',
    'music.apple.com',
    'soundcloud.com',
    'music.amazon',
    'tidal.com',
    'deezer.com',
  ].some((domain) => host === domain || host.endsWith(`.${domain}`));
  if (!musicHost && document.querySelector('video')) return null;

  const meta = navigator.mediaSession.metadata;
  if (!meta || !meta.title) return null;

  let artworkUrl = null;
  if (meta.artwork && meta.artwork.length > 0) {
    const sorted = [...meta.artwork].sort((a, b) => {
      const sizeA = parseInt(a.sizes?.split('x')[0]) || 0;
      const sizeB = parseInt(b.sizes?.split('x')[0]) || 0;
      return sizeB - sizeA;
    });
    artworkUrl = sorted[0]?.src || null;
  }

  let isPlaying = true;
  if (navigator.mediaSession.playbackState === 'paused') {
    isPlaying = false;
  } else if (navigator.mediaSession.playbackState === 'none') {
    const mediaElements = [...document.querySelectorAll('audio, video')];
    isPlaying = mediaElements.some((el) => !el.paused && el.currentTime > 0);
  }

  let source = 'media-session';
  if (host.includes('music.youtube.com')) source = 'youtube-music';
  else if (host.includes('youtube.com')) source = 'youtube';
  else if (host.includes('spotify.com')) source = 'spotify';
  else if (host.includes('music.apple.com')) source = 'apple-music';
  else if (host.includes('soundcloud.com')) source = 'soundcloud';
  else if (host.includes('music.amazon')) source = 'amazon-music';
  else if (host.includes('tidal.com')) source = 'tidal';
  else if (host.includes('deezer.com')) source = 'deezer';

  return {
    title: meta.title.trim(),
    artist: (meta.artist || 'Unknown Artist').trim(),
    album: meta.album ? meta.album.trim() : null,
    artworkUrl,
    source,
    isPlaying,
  };
}


function detectYouTubeMusic() {
  if (!location.hostname.includes('music.youtube.com')) return null;

  const titleEl = document.querySelector(
    'ytmusic-player-bar .title.ytmusic-player-bar, ' +
    '.content-info-wrapper .title'
  );
  const artistEl = document.querySelector(
    'ytmusic-player-bar .byline.ytmusic-player-bar a, ' +
    '.content-info-wrapper .byline a, ' +
    'ytmusic-player-bar .subtitle .byline a'
  );
  const artEl = document.querySelector(
    'ytmusic-player-bar .image img, ' +
    'ytmusic-player-bar img.image'
  );

  const title = titleEl?.textContent?.trim();
  if (!title) return null;

  const video = document.querySelector('video');
  return {
    title,
    artist: artistEl?.textContent?.trim() || 'Unknown Artist',
    album: null,
    artworkUrl: artEl?.src || null,
    source: 'youtube-music',
    isPlaying: video ? !video.paused : true,
  };
}


function detectYouTube() {
  if (!location.hostname.includes('youtube.com') || location.hostname.includes('music.youtube.com')) return null;

  const infoRows = document.querySelectorAll(
    '#info-rows ytd-info-row-renderer, ' +
    'ytd-video-description-music-section-renderer ytd-info-row-renderer'
  );
  let songFromInfo = null;
  let artistFromInfo = null;

  infoRows.forEach((row) => {
    const label = (
      row.querySelector('#title')?.textContent?.trim() ||
      row.querySelector('.ytd-info-row-renderer:first-child')?.textContent?.trim() ||
      ''
    ).toLowerCase();
    const value = (
      row.querySelector('#default-metadata yt-formatted-string')?.textContent?.trim() ||
      row.querySelector('#default-metadata a')?.textContent?.trim() ||
      ''
    );
    if ((label === 'song' || label.includes('song')) && value) songFromInfo = value;
    if ((label === 'artist' || label.includes('artist')) && value) artistFromInfo = value;
  });

  if (songFromInfo) {
    const video = document.querySelector('video');
    return {
      title: songFromInfo,
      artist: artistFromInfo || 'Unknown Artist',
      album: null,
      artworkUrl: null,
      source: 'youtube',
      isPlaying: video ? !video.paused : true,
    };
  }

  const categoryMeta = document.querySelector('meta[itemprop="genre"]');
  const category = categoryMeta?.content?.toLowerCase() || '';
  const isMusicCategory = category === 'music';

  if (!isMusicCategory) return null;

  const videoTitle = document.querySelector(
    'h1.ytd-watch-metadata yt-formatted-string, ' +
    '#title h1 yt-formatted-string, ' +
    '#info-contents h1'
  )?.textContent?.trim();

  const channelName = document.querySelector(
    '#owner #channel-name yt-formatted-string a, ' +
    'ytd-video-owner-renderer #channel-name a'
  )?.textContent?.trim();

  if (!videoTitle) return null;

  let parsedTitle = videoTitle;
  let parsedArtist = channelName || 'Unknown Artist';

  const dashSplit = videoTitle.match(/^(.+?)\s*[-–—]\s*(.+)$/);
  if (dashSplit) {
    parsedArtist = dashSplit[1].trim();
    parsedTitle = dashSplit[2].trim();
  }

  parsedTitle = parsedTitle
    .replace(/\s*\(?\s*(Official\s*)?(Music\s*)?Video\s*\)?\s*/gi, '')
    .replace(/\s*\[?\s*(Official\s*)?(Audio|Lyric|Lyrics)\s*\]?\s*/gi, '')
    .replace(/\s*\|\s*.+$/, '')
    .trim();

  const video = document.querySelector('video');
  return {
    title: parsedTitle || videoTitle,
    artist: parsedArtist,
    album: null,
    artworkUrl: null,
    source: 'youtube',
    isPlaying: video ? !video.paused : true,
  };
}


function detectSpotify() {
  if (!location.hostname.includes('open.spotify.com')) return null;

  const titleEl = document.querySelector(
    '[data-testid="now-playing-widget"] [data-testid="context-item-link"], ' +
    '.Root__now-playing-bar [data-testid="context-item-info-title"]'
  );
  const artistEl = document.querySelector(
    '[data-testid="now-playing-widget"] [data-testid="context-item-info-artist"], ' +
    '.Root__now-playing-bar span[data-testid="context-item-info-subtitles"] a'
  );
  const artEl = document.querySelector(
    '[data-testid="now-playing-widget"] img, ' +
    '.Root__now-playing-bar img.cover-art-image'
  );

  const title = titleEl?.textContent?.trim();
  if (!title) return null;

  return {
    title,
    artist: artistEl?.textContent?.trim() || 'Unknown Artist',
    album: null,
    artworkUrl: artEl?.src || null,
    source: 'spotify',
    isPlaying: !document.querySelector('[data-testid="control-button-playpause"] [data-testid="play-icon"]'),
  };
}


function detectAppleMusic() {
  if (!location.hostname.includes('music.apple.com')) return null;

  const titleEl = document.querySelector(
    '.web-chrome-playback-lcd__song-name-scroll-inner, ' +
    '.lcd-meta__primary'
  );
  const artistEl = document.querySelector(
    '.web-chrome-playback-lcd__sub-copy-scroll-inner a, ' +
    '.lcd-meta__secondary a'
  );
  const artEl = document.querySelector(
    '.web-chrome-playback-lcd__artwork img, ' +
    '.player-artwork img'
  );

  const title = titleEl?.textContent?.trim();
  if (!title) return null;

  return {
    title,
    artist: artistEl?.textContent?.trim() || 'Unknown Artist',
    album: null,
    artworkUrl: artEl?.src || null,
    source: 'apple-music',
    isPlaying: true,
  };
}


function detectSoundCloud() {
  if (!location.hostname.includes('soundcloud.com')) return null;

  const titleEl = document.querySelector(
    '.playbackSoundBadge__titleLink span[aria-hidden="true"], ' +
    '.playbackSoundBadge__title span'
  );
  const artistEl = document.querySelector('.playbackSoundBadge__lightLink');
  const artEl = document.querySelector('.playbackSoundBadge .sc-artwork span');

  const title = titleEl?.textContent?.trim();
  if (!title) return null;

  let artworkUrl = null;
  if (artEl) {
    const style = artEl.style.backgroundImage;
    const match = style?.match(/url\("?(.+?)"?\)/);
    if (match) artworkUrl = match[1];
  }

  return {
    title,
    artist: artistEl?.textContent?.trim() || 'Unknown Artist',
    album: null,
    artworkUrl,
    source: 'soundcloud',
    isPlaying: !!document.querySelector('.playControl.playing'),
  };
}


function detectAmazonMusic() {
  if (!location.hostname.includes('music.amazon')) return null;

  const titleEl = document.querySelector(
    '[class*="playerControls"] [class*="trackTitle"], ' +
    '.nowPlayingDetail .trackTitle'
  );
  const artistEl = document.querySelector(
    '[class*="playerControls"] [class*="artistLink"], ' +
    '.nowPlayingDetail .trackArtist a'
  );
  const artEl = document.querySelector(
    '[class*="playerControls"] img[class*="artwork"], ' +
    '.nowPlayingDetail img'
  );

  const title = titleEl?.textContent?.trim();
  if (!title) return null;

  return {
    title,
    artist: artistEl?.textContent?.trim() || 'Unknown Artist',
    album: null,
    artworkUrl: artEl?.src || null,
    source: 'amazon-music',
    isPlaying: true,
  };
}


function detectTidal() {
  if (!location.hostname.includes('tidal.com')) return null;

  const titleEl = document.querySelector(
    '[data-test="footer-track-title"], ' +
    '.now-playing__name'
  );
  const artistEl = document.querySelector(
    '[data-test="footer-track-artists"] a, ' +
    '.now-playing__artists a'
  );
  const artEl = document.querySelector(
    '[data-test="current-media-imagery"] img, ' +
    '.now-playing__artwork img'
  );

  const title = titleEl?.textContent?.trim();
  if (!title) return null;

  return {
    title,
    artist: artistEl?.textContent?.trim() || 'Unknown Artist',
    album: null,
    artworkUrl: artEl?.src || null,
    source: 'tidal',
    isPlaying: true,
  };
}


function detectDeezer() {
  if (!location.hostname.includes('deezer.com')) return null;

  const titleEl = document.querySelector(
    '.track-link .track-link-text, ' +
    '.player-track-title a'
  );
  const artistEl = document.querySelector(
    '.track-link-container .track-link:last-child .track-link-text, ' +
    '.player-track-artist a'
  );

  const title = titleEl?.textContent?.trim();
  if (!title) return null;

  return {
    title,
    artist: artistEl?.textContent?.trim() || 'Unknown Artist',
    album: null,
    artworkUrl: null,
    source: 'deezer',
    isPlaying: true,
  };
}


function detectGenericAudio() {
  const audios = Array.from(document.querySelectorAll('audio'));
  const playing = audios.find((a) => !a.paused && a.currentTime > 0);
  if (!playing) return null;

  const parent = playing.closest('[class*="player"], [id*="player"], [class*="track"], [class*="song"]');
  let title = null;
  let artist = null;

  if (parent) {
    const titleEl = parent.querySelector('[class*="title"], [class*="name"], h3, h4');
    const artistEl = parent.querySelector('[class*="artist"], [class*="author"], [class*="subtitle"]');
    title = titleEl?.textContent?.trim();
    artist = artistEl?.textContent?.trim();
  }

  if (!title) return null;

  return {
    title,
    artist: artist || 'Unknown Artist',
    album: null,
    artworkUrl: null,
    source: 'generic',
    isPlaying: true,
  };
}

return {detectNowPlaying};
})();
const mod14 = (() => {


const KEY_PREFIX = 'wos_mc_';
const BUCKET_SIZE_SEC = 15; // 15-second intervals for timestamp caching
const CACHE_TTL_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

function musicScope() {
  try {
    return location.origin || 'extension';
  } catch (_) {
    return 'extension';
  }
}


function normalizeTitle(title) {
  if (!title) return '';
  return title
    .replace(/[\(\[](?:official\s*(?:video|audio|music\s*video|lyric\s*video|hd|4k)?|audio|lyrics?|visualizer|video|hd|4k)[\)\]]/gi, '')
    .replace(/[\(\[](?:feat\.|ft\.|with)[^\)\]]+[\)\]]/gi, '')
    .replace(/\s*\|\s*.*$/g, '') // remove trailing channel/uploader suffixes
    .replace(/\s+/g, ' ')
    .trim();
}


function normalizeArtist(artist) {
  if (!artist) return '';
  return artist
    .replace(/[\(\[](?:feat\.|ft\.|with)[^\)\]]+[\)\]]/gi, '')
    .replace(/\s*-\s*Topic$/i, '') // remove YouTube's auto-generated " - Topic"
    .replace(/\s+/g, ' ')
    .trim();
}

class MusicCacheManager {
  constructor() {
    this._mem = new Map();
    this._persisted = new Map();
    try {
      chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== 'local') return;
        const removed = Object.entries(changes).some(
          ([key, change]) => key.startsWith(KEY_PREFIX) && change.newValue === undefined
        );
        if (removed) this.clearMemory();
      });
    } catch (_) {}
  }

  _makeTimeKey(titleKey, currentTime) {
    const bucket = Math.floor((currentTime || 0) / BUCKET_SIZE_SEC);
    const cleanTitle = (titleKey || 'general').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return `${musicScope()}|${cleanTitle}:t${bucket}`;
  }

  
  async getSongAtTime(titleKey, currentTime) {
    if (typeof currentTime !== 'number' || isNaN(currentTime)) return null;

    const key = this._makeTimeKey(titleKey, currentTime);
    const now = Date.now();

    if (this._mem.has(key)) {
      const entry = this._mem.get(key);
      if (now <= entry.expiresAt) {
        return entry.song;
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
      this._persisted.set(key, entry);
      return entry.song;
    } catch (_) {
      return null;
    }
  }

  
  async cacheSongAtTime(titleKey, currentTime, song, ttlMs = CACHE_TTL_MS) {
    if (!song || !song.title) return;

    const now = Date.now();
    const normalizedSong = {
      ...song,
      title: normalizeTitle(song.title) || song.title,
      artist: normalizeArtist(song.artist) || song.artist,
    };
    const entry = { song: normalizedSong, expiresAt: now + ttlMs };

    const baseBucket = Math.max(0, Math.floor((currentTime || 0) / BUCKET_SIZE_SEC));
    const cleanTitle = `${musicScope()}|${(titleKey || 'general').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    const bucketsToCache = [baseBucket];

    const storagePayload = {};
    let needsWrite = false;
    for (const b of bucketsToCache) {
      const key = `${cleanTitle}:t${b}`;
      const previous = this._persisted.get(key) || this._mem.get(key);
      this._mem.set(key, entry);

      if (
        !previous ||
        previous.expiresAt <= now ||
        !isSameSong(previous.song, normalizedSong)
      ) {
        storagePayload[KEY_PREFIX + key] = entry;
        needsWrite = true;
      }
    }

    if (!needsWrite) return;

    try {
      await chrome.storage.local.set(storagePayload);
      for (const key of Object.keys(storagePayload)) {
        this._persisted.set(key.slice(KEY_PREFIX.length), entry);
      }
    } catch (err) {
      console.warn('[wos:music-cache] Storage set error:', err);
    }
  }

  
  clearMemory() {
    this._mem.clear();
    this._persisted.clear();
  }
}

function isSameSong(a, b) {
  return (
    a?.title === b?.title &&
    a?.artist === b?.artist &&
    (a?.album || null) === (b?.album || null) &&
    (a?.source || null) === (b?.source || null)
  );
}

const musicCache = new MusicCacheManager();

return {normalizeTitle,normalizeArtist,musicCache};
})();
const mod15 = (() => {
const paths = {
  scan: '<path d="M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3m-8 0H5a2 2 0 0 1-2-2v-3"/><circle cx="12" cy="10" r="3"/><path d="M7 17c1-4 9-4 10 0"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  refresh: '<path d="M20 7v5h-5M4 17v-5h5M4.5 9a8 8 0 0 1 15 1M19.5 15a8 8 0 0 1-15-1"/>',
  sound: '<path d="M3 10v4m4.5-8v12M12 3v18m4.5-14v10M21 10v4"/>',
  settings: '<path d="M4 7h6m4 0h6M4 17h10m4 0h2"/><circle cx="12" cy="7" r="2.5"/><circle cx="16" cy="17" r="2.5"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
};

function icon(name, size = 18) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}

return {icon};
})();
const mod11 = (() => {
const overlayStyles = mod12;
const { MSG } = mod10;
const { detectNowPlaying } = mod13;
const { musicCache } = mod14;
const { getActiveVideoElement } = mod2;

const { icon } = mod15;

class WOSOverlay {
  constructor() {
    this.host = null;
    this.shadow = null;
    this.panel = null;
    this.content = null;
    this.closeBtn = null;
    this.searchToggleBtn = null;
    this.rescanBtn = null;
    this.titleText = null;
    this.episodeEyebrow = null;
    this.searchBar = null;
    this.searchInput = null;

    this._nowPlayingInterval = null;
    this._lastNowPlaying = null;
    this.onHide = null;
    this.onRescan = null;
    this._previouslyFocused = null;

    this.state = 'hidden';
    this.currentView = 'onscreen'; // 'onscreen' | 'fullcast' | 'detail'
    this.previousListView = 'onscreen';
    this._navDirection = 'none'; // 'forward' | 'back' | 'none'

    this._matches = [];
    this._fullCast = [];
    this._title = '';
    this._season = null;
    this._episode = null;
    this._selectedPerson = null;
    this._personDetails = null;
    this._personCache = new Map();
    this._personPrefetchInFlight = new Map();
    this._castFilter = '';
    this._generation = 0;
    this._indexingInProgress = false;
    this._lastRenderSignature = '';
    this._videoTime = null;
    this._isDrmBlocked = false;
    this._needsApiKey = false;
    this._needsManualSearch = false;
    this._indexTitleKey = null;
    this._popularSuggestions = [];
  }


  mount() {
    if (this.host) return;

    this.host = document.createElement('wos-overlay');
    this.host.setAttribute('popover', 'manual');
    this.host.style.cssText =
      'all: initial; position: fixed; top: 0; left: 0; width: 0; height: 0; overflow: visible; margin: 0; padding: 0; border: 0; z-index: 2147483647; pointer-events: none;';
    document.documentElement.appendChild(this.host);

    this.shadow = this.host.attachShadow({ mode: 'closed' });
    this._fullscreenHandler = () => this._syncFullscreenParent();
    window.addEventListener('fullscreenchange', this._fullscreenHandler);
    this._syncFullscreenParent();

    const style = document.createElement('style');
    style.textContent = overlayStyles;
    this.shadow.appendChild(style);

    this.panel = this._buildPanel();
    this.shadow.appendChild(this.panel);
  }

  _syncFullscreenParent() {
    if (!this.host) return;
    const parent = document.fullscreenElement || document.documentElement;
    if (this.host.parentNode !== parent) {
      try {
        parent.appendChild(this.host);
        if (this.isOpen()) this.host.showPopover?.();
      } catch (_) {
        if (this.host.parentNode !== document.documentElement) {
          document.documentElement.appendChild(this.host);
        }
      }
    }
  }

  unmount() {
    this._editingTitle = false;
    this._generation++;
    this.state = 'hidden';
    try { this.host?.hidePopover?.(); } catch (_) { }
    clearTimeout(this._miniTimer);
    this._stopNowPlayingPolling();
    if (this._fullscreenHandler) {
      window.removeEventListener('fullscreenchange', this._fullscreenHandler);
      this._fullscreenHandler = null;
    }
    if (this.host) {
      this.host.remove();
      this.host = null;
      this.shadow = null;
      this.panel = null;
    }
  }

  isOpen() {
    return this.panel?.classList.contains('wos-visible') ?? false;
  }


  show(focus = true) {
    if (!this.panel) this.mount();
    if (!this.isOpen()) {
      this._previouslyFocused = focus ? document.activeElement : null;
    }
    this.panel.inert = false;
    this.panel.setAttribute('aria-hidden', 'false');
    this.panel.classList.add('wos-visible');
    try { this.host.showPopover?.(); } catch (_) { }
    this.setLoading('Finding title…');
    if (!focus) {
      this._miniTimer = setTimeout(() => {
        if (this.isOpen() && this._fullCast.length && this.currentView === 'onscreen' &&
            !this.panel.matches(':hover') && !this.shadow.activeElement && this.searchBar.hidden &&
            !getActiveVideoElement()?.paused) this.panel.classList.add('wos-mini');
      }, 8500);
    }
    this._startNowPlayingPolling();
    if (focus) requestAnimationFrame(() => this.closeBtn?.focus({ preventScroll: true }));
  }

  hide() {
    if (!this.panel) return;
    clearTimeout(this._miniTimer);
    const wasVisible = this.isOpen();
    this._editingTitle = false;
    this.currentView = 'onscreen';
    this._toggleSearchBar(false);
    this.panel.classList.remove('wos-visible');
    try { this.host.hidePopover?.(); } catch (_) { }
    this.panel.setAttribute('aria-hidden', 'true');
    this.panel.inert = true;
    this._editingTitle = false;
    this._generation++;
    this.state = 'hidden';
    this._stopNowPlayingPolling();
    this._selectedPerson = null;
    this._personDetails = null;
    if (wasVisible && typeof this.onHide === 'function') {
      this.onHide();
    }
    if (wasVisible && this._previouslyFocused?.isConnected) {
      this._previouslyFocused.focus({ preventScroll: true });
    }
    this._previouslyFocused = null;
  }

  setLoading(title) {
    clearTimeout(this._miniTimer);
    this._generation++;
    this._lastNowPlaying = null;
    this._updateMusicRow();
    this._indexFailed = false;
    this._editingTitle = false;
    this._lookupError = null;
    this.panel.classList.remove('wos-mini');
    this.state = 'loading';
    this.currentView = 'onscreen';
    this._lastRenderSignature = '';
    this._fullCast = [];
    this._matches = [];
    this._title = '';
    this._castFilter = '';
    this._indexTitleKey = null;
    this._indexingInProgress = false;
    this._videoTime = null;
    this._toggleSearchBar(false);
    this.titleText.textContent = title;
    this.titleText.title = '';
    this.heading.hidden = false;
    this.episodeEyebrow.hidden = this.tabs.hidden = this.rescanBtn.hidden = true;
    this.miniBtn.hidden = this.searchToggleBtn.hidden = this.searchToggleBtn.disabled = true;
    this._renderLoading();
  }

  setIndexingStatus(ready) {
    this._indexingInProgress = !ready;
    if (this.state === 'results' && this.currentView === 'onscreen') this._updateSceneHeaderStatus();
  }

  setRescanning(spinning) {
    this.rescanBtn.disabled = spinning;
    this.rescanBtn.classList.toggle('wos-spinning', spinning);
  }

  updateVideoTime(videoInfo) {
    if (!videoInfo) return;
    this._videoTime = videoInfo;
    this.panel.style.setProperty('--progress', Math.max(0, Math.min(100, videoInfo.progressPercent || 0)) + '%');
    const episode = this._season && this._episode ? `S${this._season} · E${this._episode}` : '';
    const clock = videoInfo.formattedTime;
    const label = [episode, clock].filter(Boolean).join('   /   ');
    if (this.episodeEyebrow.textContent !== label) this.episodeEyebrow.textContent = label;
    this.episodeEyebrow.hidden = !label;
  }

  setResults(data, fullCast, title) {
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      this._matches = Array.isArray(data.matches) ? data.matches : [];
      this._fullCast = Array.isArray(data.fullCast) ? data.fullCast : [];
      this._title = data.title || data.detectedTitle || '';
      this._indexTitleKey = data.titleKey || this._normalizeTitleKey(this._title);
      this._season = data.season || null;
      this._episode = data.episode || null;
      this._needsManualSearch = data.needsManualSearch || false;
      this._isNonMovieContent = data.isNonMovieContent || false;
      this._needsApiKey = !!data.needsApiKey;
      this._lookupError = data.lookupError;
      this._isDrmBlocked = !!data.isDrmBlocked;
      this._popularSuggestions = data.popularSuggestions || [];
      this._durationMs = data.durationMs || null;
      this._mode = data.mode || null;
      if (typeof data.onnxReady === 'boolean') {
        this._indexingInProgress = !data.onnxReady && this._fullCast.length > 0;
      } else if (this._mode === 'face_detected') {
        this._indexingInProgress = false;
      }
      if (data.videoInfo) {
        this.updateVideoTime(data.videoInfo);
      }
    } else {
      this._matches = Array.isArray(data) ? data : [];
      this._fullCast = Array.isArray(fullCast) ? fullCast : [];
      this._title = title || '';
      this._indexTitleKey = this._normalizeTitleKey(this._title);
      this._needsManualSearch = false;
      this._needsApiKey = false;
      this._popularSuggestions = [];
      this._durationMs = null;
      this._mode = null;
    }

    if (this._matches.length === 0 && this._fullCast.length > 0) {
      this._matches = this._fullCast.slice(0, 3).map((p) => ({
        ...p,
        isSceneLead: true,
      }));
    }

    this.titleText.textContent = this._title;
    this.miniBtn.hidden = !this._fullCast.length;
    this.titleText.title = this._title;
    this.heading.hidden = !this._fullCast.length;
    this.searchToggleBtn.disabled = false;
    this.searchToggleBtn.hidden = !this._fullCast.length;
    this.updateVideoTime(this._videoTime || {});

    this.state = 'results';
    this.currentView = 'onscreen';
    this.previousListView = 'onscreen';
    this._navDirection = 'none';
    this._selectedPerson = null;
    this._personDetails = null;

    this.content?.setAttribute('aria-busy', 'false');
    this._renderCurrentView();
  }

  setError(message) {
    this.state = 'error';
    this.heading.hidden = this.tabs.hidden = this.rescanBtn.hidden = true;
    this.searchToggleBtn.disabled = false;
    this.searchToggleBtn.hidden = true;
    this.content.setAttribute('aria-busy', 'false');
    this._renderError(message);
    this.content.querySelector('button')?.focus({ preventScroll: true });
  }

  _buildPanel() {
    const panel = document.createElement('div');
    panel.className = 'wos-panel';
    panel.tabIndex = -1;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-label', "Who's On Screen X-Ray");
    panel.setAttribute('aria-hidden', 'true');
    panel.inert = true;

    panel.innerHTML = `
      <header class="wos-header">
        <div class="wos-wordmark">${icon('scan', 23)} WhosOnScreen</div>
        <button class="wos-icon-btn" aria-label="Change title" title="Change title" aria-expanded="false">${icon('search')}</button>
        <button class="wos-icon-btn wos-settings" aria-label="Open settings" title="Settings">${icon('settings')}</button>
        <button class="wos-icon-btn wos-minimize" aria-label="Minimize cast" title="Minimize cast" hidden><svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" stroke-width="2"><path d="M4 12h12"/></svg></button>
        <button class="wos-icon-btn wos-close-btn" aria-label="Close" title="Close (Esc)">${icon('close', 20)}</button>
      </header>
      <button class="wos-expand" aria-label="Expand cast"><span></span></button>
      <div class="wos-heading">
        <h1 class="wos-title-text"></h1><span class="wos-episode-eyebrow" hidden></span>
      </div>
      <form class="wos-search-bar" hidden>
        <input type="search" class="wos-search-input" required aria-label="Movie or show title" placeholder="Movie or show title" />
        <button class="wos-search-submit">Find</button>
      </form>
      <nav aria-label="Cast views" hidden>
        <button data-view="onscreen">Scene</button>
        <button data-view="fullcast">Full cast <span></span></button>
        <button class="wos-icon-btn" aria-label="Rescan current frame" title="Rescan current frame">${icon('refresh', 16)}</button>
      </nav>
      <div class="wos-content" aria-live="polite"></div>
      <footer class="wos-footer"><kbd>${/mac/i.test(navigator.userAgentData?.platform || navigator.platform) ? '⌥ W' : 'Alt + W'}</kbd></footer>`;
    const find = (selector) => panel.querySelector(selector);
    this.miniBtn = find('.wos-minimize');
    this.expandBtn = find('.wos-expand');
    this.miniBtn.onclick = () => {
      clearTimeout(this._miniTimer);
      this._toggleSearchBar(false);
      panel.classList.add('wos-mini');
      this.expandBtn.focus({ preventScroll: true });
    };
    this.expandBtn.onclick = () => {
      panel.classList.remove('wos-mini');
      this.miniBtn.focus({ preventScroll: true });
    };
    this.heading = find('.wos-heading');
    this.titleText = find('h1');
    this.episodeEyebrow = find('.wos-episode-eyebrow');
    this.closeBtn = find('.wos-close-btn');
    this.closeBtn.onclick = () => {
      this.hide();
      chrome.runtime.sendMessage({ type: MSG.HIDE_OVERLAY });
    };
    find('.wos-settings').onclick = () => chrome.runtime.sendMessage({ type: MSG.OPEN_SETTINGS });
    this.searchToggleBtn = find('header button');
    this.searchToggleBtn.onclick = () => this._toggleSearchBar();
    this.searchBar = find('form');
    this.searchInput = find('input');
    this.searchBar.onsubmit = (event) => {
      event.preventDefault();
      this._handleSearchSubmit();
    };
    this.tabs = find('nav');
    this.rescanBtn = find('nav .wos-icon-btn');
    this.rescanBtn.onclick = () => this.onRescan?.(true);
    for (const button of panel.querySelectorAll('[data-view]')) {
      button.onclick = () => this._switchView(button.dataset.view);
    }
    this.content = find('.wos-content');
    this.footer = find('footer');

    panel.addEventListener('keydown', (event) => {
      if (
        (event.key === 'Backspace' || (event.altKey && event.key === 'ArrowLeft')) &&
        this.shadow?.activeElement?.tagName !== 'INPUT'
      ) {
        if (this.currentView === 'detail') {
          event.preventDefault();
          this._selectedPerson = null;
          this._personDetails = null;
          this._switchView(this.previousListView);
          return;
        }
        if (this.currentView === 'fullcast') {
          event.preventDefault();
          this._switchView('onscreen');
          return;
        }
      }

      if (event.key !== 'Tab') return;
      const focusable = Array.from(
        panel.querySelectorAll('button:not([disabled]), input, a[href], [tabindex="0"]')
      ).filter((el) => el.offsetParent !== null || el === this.shadow?.activeElement);
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && this.shadow?.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && this.shadow?.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    return panel;
  }

  _toggleSearchBar(forceState) {
    if (!this.searchBar) return;
    const isCurrentlyOpen = !this.searchBar.hidden;
    const shouldShow = typeof forceState === 'boolean' ? forceState : !isCurrentlyOpen;

    this.searchBar.hidden = !shouldShow;
    this.searchToggleBtn.setAttribute('aria-expanded', String(shouldShow));
    if (!shouldShow && isCurrentlyOpen) this.searchToggleBtn.focus();
    this.searchToggleBtn?.classList.toggle('wos-active', shouldShow);
    if (shouldShow) {
      this.searchInput.value = this._title || '';
      requestAnimationFrame(() => {
        this.searchInput.focus();
        this.searchInput.select();
      });
    }
  }


  back() {
    if (this.panel?.classList.contains('wos-mini')) {
      this.expandBtn.click();
    } else if (!this.searchBar.hidden) {
      this._toggleSearchBar(false);
    } else if (this.currentView === 'detail') {
      this._switchView(this.previousListView);
    } else if (this.currentView === 'fullcast') {
      this._switchView('onscreen');
    } else {
      return false;
    }
    return true;
  }

  _switchView(view) {
    const restoring = this.currentView === 'detail';
    this._selectedPerson = this._personDetails = null;
    this.currentView = this.previousListView = view;
    this._lastRenderSignature = '';
    this._renderCurrentView();
    this.content.scrollTop = restoring ? this._listScroll : 0;
    if (restoring) {
      const row = [...this.content.querySelectorAll('.wos-card')].find(el => el.dataset.key === this._returnKey);
      row?.focus({ preventScroll: true });
    } else {
      this.tabs.querySelector(`[data-view="${view}"]`).focus({ preventScroll: true });
    }
    if (view === 'onscreen') this.onRescan?.();
  }

  _renderCurrentView() {
    this.content.setAttribute('aria-busy', 'false');
    this.tabs.hidden = !this._fullCast.length || this._needsManualSearch;
    if (this.tabs.hidden) {
      this._renderManualSearchCard();
      return;
    }
    const scene = this.currentView === 'onscreen';
    this.expandBtn.firstChild.textContent = this._mode === 'face_detected'
      ? this._matches.map(p => p.name).join('  ·  ') : this._title;
    for (const button of this.tabs.querySelectorAll('[data-view]')) {
      button.setAttribute('aria-pressed', String(button.dataset.view === this.currentView));
    }
    this.tabs.querySelector('span').textContent = this._fullCast.length;
    this.rescanBtn.hidden = !scene;
    if (scene) {
      const sig = JSON.stringify([this._indexTitleKey, this._matches.map(p => [p.id, p.name, p.character, p.matchLabel])]);
      if (sig !== this._lastRenderSignature) {
        this._lastRenderSignature = sig;
        const focused = this.shadow.activeElement;
        const focusedIndex = [...this.content.querySelectorAll('.wos-card')].indexOf(focused);
        this.content.innerHTML = '<div class="wos-section-title"></div><div class="wos-cards-list wos-portraits"></div>';
        const list = this.content.lastElementChild;
        this._matches.forEach((person, i) => list.append(this._createCard(person, i)));
        if (focusedIndex >= 0) (list.children[focusedIndex] || list.firstElementChild)?.focus({ preventScroll: true });
      }
      this._updateSceneHeaderStatus();
      return;
    }

    this.content.innerHTML = `
      <label class="wos-filter">${icon('search', 16)}
        <input type="search" aria-label="Filter cast" placeholder="Actor or character" />
      </label>
      <div class="wos-cards-list"></div>`;
    const input = this.content.querySelector('input');
    const list = this.content.lastElementChild;
    const filter = () => {
      this._castFilter = input.value;
      const term = input.value.trim().toLowerCase();
      const people = this._fullCast.filter(p => [p.name, p.character].some(value => value?.toLowerCase().includes(term)));
      list.replaceChildren(...people.map((person, i) => this._createCard(person, i)));
      if (!people.length) list.innerHTML = '<p class="wos-empty-sub">No matching actor or character.</p>';
      this.content.scrollTop = 0;
    };
    input.value = this._castFilter;
    input.oninput = filter;
    filter();
  }

  _updateSceneHeaderStatus() {
    const el = this.content.querySelector('.wos-section-title');
    if (!el) return;
    const face = this._mode === 'face_detected';
    const source = face ? 'Face matches' : this._mode === 'dialogue_match' ? 'From dialogue'
      : this._mode === 'heuristic' ? 'Possible matches' : 'Top billed';
    const note = face ? (this._videoTime?.isPaused ? 'Paused' : 'Live')
      : this._indexFailed ? 'Face ID unavailable'
      : this._indexingInProgress ? 'Preparing face ID…'
      : this._isDrmBlocked ? 'Frame unavailable' : this._mode === 'top_billed' ? 'No face match' : '';
    const signature = source + note;
    if (el.dataset.status === signature) return;
    el.dataset.status = signature;
    el.dataset.live = String(face);
    el.innerHTML = '<strong></strong><span></span>';
    el.firstChild.textContent = source;
    el.lastChild.textContent = note;
  }

  _createCard(person, index) {
    const card = document.createElement('div');
    card.className = 'wos-card';
    card.dataset.key = this._personCacheKey(person);
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `${person.name || 'Actor'}${person.character ? ` as ${person.character}` : ''}`);
    card.title = `View ${person.name || 'actor'}'s profile & notable works`;
    card.addEventListener('click', () => this._openActorDetail(person));
    card.addEventListener('pointerenter', () => this._prefetchPersonDetails(person), { once: true });
    card.addEventListener('focus', () => this._prefetchPersonDetails(person), { once: true });
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        this._openActorDetail(person);
      }
    });

    const photoWrap = document.createElement('div');
    photoWrap.className = 'wos-photo-wrap';

    if (person.profileUrl) {
      const img = document.createElement('img');
      img.className = 'wos-photo';
      img.referrerPolicy = 'no-referrer';
      img.src = person.profileUrl;
      img.alt = person.name || 'Actor';
      img.decoding = 'async';
      img.loading = index < 6 ? 'eager' : 'lazy';
      img.onerror = () => img.replaceWith(this._createPhotoPlaceholder(person.name));
      photoWrap.appendChild(img);
    } else {
      photoWrap.appendChild(this._createPhotoPlaceholder(person.name));
    }
    card.appendChild(photoWrap);

    const info = document.createElement('div');
    info.className = 'wos-info';

    const name = document.createElement('div');
    name.className = 'wos-actor-name';
    name.textContent = person.name || 'Unknown';
    info.appendChild(name);

    if (person.character) {
      const character = document.createElement('div');
      character.className = 'wos-character-name';
      character.textContent = person.character;
      info.appendChild(character);
    }

    card.appendChild(info);

    const trailing = document.createElement('div');
    trailing.className = 'wos-card-trailing';

    if (person.matchLabel && !['Top Billed', 'In Scene', 'On Screen'].includes(person.matchLabel)) {
      const tag = document.createElement('span');
      const isLive = person.matchLabel === 'On Screen' || person.matchLabel === 'Speaking';
      tag.className = `wos-match-pill ${isLive ? 'wos-match-pill-live' : ''}`;
      tag.textContent = person.matchLabel;
      trailing.appendChild(tag);
    }

    const arrow = document.createElement('div');
    arrow.className = 'wos-card-arrow';
    arrow.innerHTML = icon('next', 16);
    trailing.appendChild(arrow);

    card.appendChild(trailing);
    return card;
  }


  _personCacheKey(person) {
    return `${person?.id || ''}::${person?.name || ''}`;
  }

  _prefetchPersonDetails(person) {
    const key = this._personCacheKey(person);
    if (this._personCache.has(key)) return Promise.resolve(this._personCache.get(key));
    if (!this._personPrefetchInFlight.has(key)) {
      const task = chrome.runtime.sendMessage({
        type: MSG.GET_PERSON_DETAILS, personId: person.id, personName: person.name,
      }).then(res => {
        if (!res?.ok || !res.details) return null;
        if (this._personCache.size >= 60) this._personCache.delete(this._personCache.keys().next().value);
        this._personCache.set(key, res.details);
        return res.details;
      }).catch(() => null).finally(() => this._personPrefetchInFlight.delete(key));
      this._personPrefetchInFlight.set(key, task);
    }
    return this._personPrefetchInFlight.get(key);
  }

  async _openActorDetail(person) {
    clearTimeout(this._miniTimer);
    this._listScroll = this.content.scrollTop;
    this._returnKey = this._personCacheKey(person);
    this._selectedPerson = person;
    this._navDirection = 'forward';
    this.currentView = 'detail';
    this.tabs.hidden = true;
    this._personDetails = this._personCache.get(this._returnKey) || null;
    this._renderActorDetail(person);
    this.content.querySelector('button').focus({ preventScroll: true });
    if (this._personDetails) return;
    const details = await this._prefetchPersonDetails(person);
    if (!details || this._selectedPerson !== person || this.currentView !== 'detail' || this.state !== 'results') return;
    this._personDetails = details;
    const focus = this.shadow.activeElement;
    const restore = this.content.contains(focus);
    const scroll = this.content.scrollTop;
    this._renderActorDetail(person, details);
    if (restore) this.content.querySelector('button').focus({ preventScroll: true });
    this.content.scrollTop = scroll;
  }

  _renderActorDetail(person, details = this._personDetails) {
    this.content.innerHTML = '';

    const container = document.createElement('div');
    container.className = `wos-detail-view ${this._navDirection === 'forward' ? 'wos-anim-forward' : ''}`;
    this._navDirection = 'none';
    this.content.scrollTop = 0;

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'wos-detail-back-btn';
    const backTarget = this.previousListView === 'onscreen' ? 'Scene' : 'Full cast';
    backBtn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
      <span>${backTarget}</span>
    `;
    backBtn.addEventListener('click', () => {
      this._selectedPerson = null;
      this._personDetails = null;
      this._switchView(this.previousListView);
    });
    container.appendChild(backBtn);

    const hero = document.createElement('div');
    hero.className = 'wos-detail-hero';

    const photoUrl =
      details?.profileUrlLarge ||
      details?.profileUrl ||
      person.profileUrlLarge ||
      person.profileUrl;

    if (photoUrl) {
      const photo = document.createElement('img');
      photo.className = 'wos-detail-photo';
      photo.src = photoUrl;
      photo.alt = person.name;
      photo.onerror = () => {
        const placeholder = this._createPhotoPlaceholder(person.name);
        placeholder.classList.add('wos-detail-photo-placeholder');
        photo.replaceWith(placeholder);
      };
      hero.appendChild(photo);
    } else {
      const placeholder = document.createElement('div');
      placeholder.className = 'wos-detail-photo-placeholder';
      placeholder.textContent = (person.name || '?')[0].toUpperCase();
      hero.appendChild(placeholder);
    }

    const heroInfo = document.createElement('div');
    heroInfo.className = 'wos-detail-hero-info';

    const name = document.createElement('h2');
    name.className = 'wos-detail-name';
    name.textContent = person.name;

    const role = document.createElement('div');
    role.className = 'wos-detail-role';
    role.textContent = person.character ? `as ${person.character}` : 'Cast Member';

    heroInfo.append(name, role);

    const bday = details?.birthday || person.birthday;
    const dday = details?.deathday || person.deathday;
    const age = details?.age ?? person.age ?? this._calculateAge(bday, dday);
    const metaParts = [];

    if (age !== null && age !== undefined) {
      metaParts.push(`${age} yrs`);
    } else if (bday) {
      const year = String(bday).slice(0, 4);
      if (year) metaParts.push(`Born ${year}`);
    }

    if (details?.placeOfBirth) {
      const parts = details.placeOfBirth.split(',').map((p) => p.trim());
      const cleanPlace = parts.length > 2 ? `${parts[0]}, ${parts[parts.length - 1]}` : details.placeOfBirth;
      metaParts.push(cleanPlace);
    } else if (details?.knownForDepartment && details.knownForDepartment !== 'Acting') {
      metaParts.push(details.knownForDepartment);
    }

    if (metaParts.length > 0) {
      const metaLine = document.createElement('div');
      metaLine.className = 'wos-detail-submeta';
      metaLine.textContent = metaParts.join(' • ');
      heroInfo.appendChild(metaLine);
    }

    hero.appendChild(heroInfo);
    container.appendChild(hero);

    const bioText =
      details?.biography ||
      person.knownFor ||
      `Appearing as ${person.character || 'cast member'} in ${this._title || 'this title'}.`;

    const bioSection = document.createElement('div');
    bioSection.className = 'wos-detail-section';
    const isLong = bioText.length > 180;
    bioSection.innerHTML = `
      <div class="wos-detail-section-title">About</div>
      <p class="wos-detail-bio ${isLong ? 'clamped' : ''}">${this._escapeHtml(bioText)}</p>
      ${isLong ? '<button class="wos-bio-more-btn">Read more</button>' : ''}
    `;

    if (isLong) {
      const moreBtn = bioSection.querySelector('.wos-bio-more-btn');
      const bioP = bioSection.querySelector('.wos-detail-bio');
      moreBtn.addEventListener('click', () => {
        const isClamped = bioP.classList.toggle('clamped');
        moreBtn.textContent = isClamped ? 'Read more' : 'Show less';
      });
    }
    container.appendChild(bioSection);

    let credits = details?.credits || [];
    if (credits.length === 0 && person.knownFor) {
      credits = person.knownFor
        .split(',')
        .map((t, idx) => ({
          id: `kf-${idx}`,
          title: t.trim(),
          role: 'Notable Work',
          year: null,
          posterUrl: null,
        }))
        .filter((c) => Boolean(c.title));
    }

    if (credits.length > 0) {
      const filmSection = document.createElement('div');
      filmSection.className = 'wos-detail-section';

      const filmTitle = document.createElement('div');
      filmTitle.className = 'wos-detail-section-title';
      filmTitle.textContent = 'Notable Works';
      filmSection.appendChild(filmTitle);

      const grid = document.createElement('div');
      grid.className = 'wos-film-grid';

      credits.slice(0, 6).forEach((item) => {
        const card = document.createElement('div');
        card.className = 'wos-film-card';
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');

        const isDirectMedia = item.id && Number(item.id) > 10000 && (item.mediaType === 'tv' || item.mediaType === 'movie');
        const targetUrl = isDirectMedia
          ? `https://www.themoviedb.org/${item.mediaType}/${item.id}`
          : `https://www.themoviedb.org/search?query=${encodeURIComponent(item.title)}`;

        card.title = isDirectMedia ? `Open "${item.title}" on TMDB` : `Search "${item.title}" on TMDB`;
        const openCredit = () => window.open(targetUrl, '_blank', 'noopener,noreferrer');
        card.addEventListener('click', openCredit);
        card.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openCredit();
          }
        });

        const posterWrap = document.createElement('div');
        posterWrap.className = 'wos-film-poster-wrap';

        const renderPosterFallback = () => {
          posterWrap.innerHTML = `
            <div class="wos-film-poster-placeholder">
              <span class="wos-film-poster-text">${this._escapeHtml(item.title)}</span>
            </div>
          `;
        };

        if (item.posterUrl) {
          const poster = document.createElement('img');
          poster.className = 'wos-film-poster';
          poster.src = item.posterUrl;
          poster.alt = item.title;
          poster.decoding = 'async';
          poster.loading = 'lazy';
          poster.onerror = renderPosterFallback;
          posterWrap.appendChild(poster);
        } else {
          renderPosterFallback();
        }

        if (item.rating) {
          const ratingBadge = document.createElement('span');
          ratingBadge.className = 'wos-film-rating-badge';
          ratingBadge.textContent = `★ ${item.rating}`;
          posterWrap.appendChild(ratingBadge);
        }
        if (item.mediaType) {
          const typeBadge = document.createElement('span');
          typeBadge.className = 'wos-film-type-badge';
          typeBadge.textContent = item.mediaType === 'tv' ? 'TV' : 'Film';
          posterWrap.appendChild(typeBadge);
        }

        card.appendChild(posterWrap);

        const info = document.createElement('div');
        info.className = 'wos-film-info';
        const subParts = [];
        if (item.year) subParts.push(item.year);
        if (item.role && item.role !== 'Cast' && item.role !== 'Notable Work') subParts.push(item.role);
        info.innerHTML = `
          <div class="wos-film-title" title="${this._escapeHtml(item.title)}">${this._escapeHtml(item.title)}</div>
          ${subParts.length ? `<div class="wos-film-sub">${this._escapeHtml(subParts.join(' · '))}</div>` : ''}
        `;
        card.appendChild(info);
        grid.appendChild(card);
      });

      filmSection.appendChild(grid);
      container.appendChild(filmSection);
    }

    const linksRow = document.createElement('div');
    linksRow.className = 'wos-detail-links';

    const actorName = person.name || 'Actor';
    const actorQuery = encodeURIComponent(actorName);

    const validTmdbId = details?.id && Number(details.id) > 10000
      ? details.id
      : person.id && Number(person.id) > 10000
        ? person.id
        : null;

    const tmdbLink = document.createElement('a');
    tmdbLink.className = 'wos-detail-link wos-tmdb-link';
    tmdbLink.href = validTmdbId
      ? `https://www.themoviedb.org/person/${validTmdbId}`
      : `https://www.themoviedb.org/search/person?query=${actorQuery}`;
    tmdbLink.target = '_blank';
    tmdbLink.rel = 'noopener noreferrer';
    tmdbLink.title = `View ${actorName}'s full filmography on TMDB`;
    tmdbLink.innerHTML = `<span class="wos-link-icon">TMDB</span><span>Open profile ↗</span>`;

    const imdbId = details?.imdbId || person.imdbId;
    const validImdbId = /^nm\d+$/.test(imdbId) ? imdbId : null;

    const imdbLink = document.createElement('a');
    imdbLink.className = 'wos-detail-link wos-imdb-link';
    imdbLink.href = validImdbId
      ? `https://www.imdb.com/name/${validImdbId}`
      : `https://www.imdb.com/find/?q=${actorQuery}&s=nm`;
    imdbLink.target = '_blank';
    imdbLink.rel = 'noopener noreferrer';
    imdbLink.title = `View ${actorName} on IMDb`;
    imdbLink.innerHTML = `<span class="wos-link-icon">IMDb</span><span>Open profile ↗</span>`;

    linksRow.append(imdbLink, tmdbLink);
    container.appendChild(linksRow);

    this.content.appendChild(container);
  }


  _updateMusicRow() {
    this.footer.querySelector('.wos-quiet-music-row')?.remove();
    this.footer.prepend(this._buildQuietMusicRow());
  }

  _buildQuietMusicRow() {
    const row = document.createElement('div');
    row.className = 'wos-quiet-music-row';

    if (this._lastNowPlaying && this._lastNowPlaying.title) {
      const info = this._lastNowPlaying;
      row.innerHTML = `
        ${icon('sound', 17)}
        <span class="wos-music-text" title="${this._escapeHtml(info.title)} — ${this._escapeHtml(info.artist || '')}">
          <strong>${this._escapeHtml(info.title)}</strong> ${info.artist ? `— ${this._escapeHtml(info.artist)}` : ''}
        </span>
      `;
      return row;
    }

    const identifyBtn = document.createElement('button');
    identifyBtn.type = 'button';
    identifyBtn.className = 'wos-quiet-music-btn';
    identifyBtn.innerHTML = `
      ${icon('sound', 17)}
      <span>What song is this?</span>
    `;
    identifyBtn.addEventListener('click', () => this._identifySong(identifyBtn));
    row.appendChild(identifyBtn);
    return row;
  }

  _startNowPlayingPolling() {
    this._stopNowPlayingPolling();
    this._pollNowPlaying();
    this._nowPlayingInterval = setInterval(() => this._pollNowPlaying(), 3000);
  }

  _stopNowPlayingPolling() {
    if (this._nowPlayingInterval) {
      clearInterval(this._nowPlayingInterval);
      this._nowPlayingInterval = null;
    }
  }

  async _pollNowPlaying() {
    if (!this.panel || !this.isOpen() || document.hidden) return;

    if (this.footer.querySelector('button')?._wosIdentifying) return;
    const generation = this._generation;
    const video = getActiveVideoElement();
    const currentTime = video?.currentTime;

    if (this._title && typeof currentTime === 'number') {
      const cached = await musicCache.getSongAtTime(this._title, currentTime);
      if (generation !== this._generation) return;
      if (cached) {
        if (!this._lastNowPlaying || this._lastNowPlaying.title !== cached.title) {
          this._lastNowPlaying = cached;
          this._updateMusicRow();
        }
        return;
      }
    }

    const info = detectNowPlaying();
    if (!info) {
      if (this._lastNowPlaying) {
        this._lastNowPlaying = null;
        this._updateMusicRow();
      }
      return;
    }

    if (this._title && typeof currentTime === 'number') {
      musicCache.cacheSongAtTime(this._title, currentTime, info);
    }

    if (
      this._lastNowPlaying &&
      this._lastNowPlaying.title === info.title &&
      this._lastNowPlaying.artist === info.artist
    ) {
      return;
    }

    this._lastNowPlaying = info;
    this._updateMusicRow();
  }

  onSeek() {
    return this._pollNowPlaying();
  }

  async _identifySong(btn) {
    if (btn._wosIdentifying) return;

    const generation = this._generation;
    btn._wosIdentifying = true;
    btn.disabled = true;
    btn.innerHTML = `${icon('sound', 17)}<span>Listening…</span>`;

    try {
      const response = await new Promise((resolve) => {
        chrome.runtime.sendMessage({ type: MSG.IDENTIFY_SONG }, (res) => resolve(res));
      });

      if (generation !== this._generation) return;
      if (response?.ok && response.song) {
        const songInfo = {
          title: response.song.title,
          artist: response.song.artist,
          album: response.song.album,
          isPlaying: true,
        };
        this._lastNowPlaying = songInfo;

        const video = getActiveVideoElement();
        if (this._title && typeof video?.currentTime === 'number') {
          musicCache.cacheSongAtTime(this._title, video.currentTime, songInfo);
        }
        this._updateMusicRow();
      } else {
        const errorMsg = response?.error && response.error.includes('toolbar')
          ? 'Click toolbar icon'
          : response?.error || 'No song found';
        btn.innerHTML = `${icon('sound', 17)}<span>${this._escapeHtml(errorMsg.slice(0, 24))}</span>`;
        if (response?.error) btn.title = response.error;
        setTimeout(() => {
          btn._wosIdentifying = false;
          btn.disabled = false;
          btn.title = '';
          btn.innerHTML = `${icon('sound', 17)}<span>What song is this?</span>`;
        }, 3000);
      }
    } catch (_) {
      btn.innerHTML = `${icon('sound', 17)}<span>Couldn't identify</span>`;
      setTimeout(() => {
        btn._wosIdentifying = false;
        btn.disabled = false;
        btn.innerHTML = `${icon('sound', 17)}<span>What song is this?</span>`;
      }, 3000);
    }
  }


  _renderManualSearchCard() {
    this.content.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'wos-search-prompt-card';

    const heading = document.createElement('div');
    heading.className = 'wos-prompt-title';
    heading.textContent = this._title || 'Waiting for the video title';
    const hint = document.createElement('p');
    hint.className = 'wos-prompt-sub';
    hint.textContent = this._lookupError
      ? this._friendlyError(this._lookupError)
      : this._title ? 'No cast found for this title. Check the name or try again.'
        : 'Start playback or reveal the player controls. You can also enter a title below.';
    card.append(heading, hint);

    const inputRow = document.createElement('div');
    inputRow.className = 'wos-prompt-input-row';

    const input = document.createElement('input');
    input.className = 'wos-search-input';
    input.type = 'search';
    input.placeholder = 'Movie or show title';
    input.setAttribute('aria-label', 'Movie or show title');
    if (this._failedQuery) {
      input.value = this._failedQuery;
      card.querySelector('.wos-prompt-title').textContent = 'No cast found';
      this._failedQuery = '';
    }
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const val = input.value.trim();
        if (val) this._handleSearchSubmit(val);
      }
    });

    const submitBtn = document.createElement('button');
    submitBtn.type = 'button';
    submitBtn.className = 'wos-search-submit';
    submitBtn.textContent = 'Find';
    submitBtn.addEventListener('click', () => {
      const val = input.value.trim();
      if (val) this._handleSearchSubmit(val);
    });

    inputRow.append(input, submitBtn);
    card.appendChild(inputRow);

    input.addEventListener('input', () => { this._editingTitle = true; });
    if (!input.value && this._title) input.value = this._title;
    const retry = document.createElement('button');
    retry.className = 'wos-retry';
    retry.innerHTML = icon('refresh', 15) + ' Check player again';
    retry.onclick = () => this.onRetry?.();
    card.append(retry);
    this.content.appendChild(card);
  }

  _handleSearchSubmit(titleParam) {
    const query = (typeof titleParam === 'string' ? titleParam : this.searchInput?.value || '').trim();
    if (!query) return;

    this._needsManualSearch = false;
    this._toggleSearchBar(false);
    this.setLoading(query);
    this.onManualTitle?.();
    this.closeBtn.focus();
    const generation = this._generation;
    chrome.runtime.sendMessage({ type: MSG.SEARCH_TITLE, title: query }).then(res => {
      if (generation !== this._generation || !this.isOpen()) return;
      if (!res?.ok || !res.data) throw new Error(res?.error || 'Search failed.');
      if (!res.data.fullCast?.length) this._failedQuery = query;
      this.setResults({ ...res.data, mode: 'top_billed', onnxReady: false });
    }).catch(error => {
      if (generation === this._generation) this.setError(this._friendlyError(error.message));
    });
  }


  _renderLoading() {
    this.content.innerHTML = '';
    this.content?.setAttribute('aria-busy', 'true');
    for (let i = 0; i < 3; i++) {
      const skel = document.createElement('div');
      skel.className = 'wos-skeleton';
      skel.innerHTML = `
          <div class="wos-skeleton-photo"></div>
          <div class="wos-skeleton-info">
            <div class="wos-skeleton-name"></div>
            <div class="wos-skeleton-char"></div>
          </div>
        `;
      this.content.appendChild(skel);
    }
  }

  _renderError(message) {
    this.content.innerHTML = '';
    const error = document.createElement('div');
    error.className = 'wos-empty';
    error.innerHTML = `
        <div class="wos-empty-title">Could Not Load Cast</div>
        <p class="wos-empty-sub">${this._escapeHtml(message || 'Try searching manually above.')}</p>
      `;
    const searchBtn = document.createElement('button');
    searchBtn.type = 'button';
    searchBtn.className = 'wos-pill';
    searchBtn.style.marginTop = '12px';
    searchBtn.textContent = 'Search another title';
    searchBtn.addEventListener('click', () => this._renderManualSearchCard());
    error.appendChild(searchBtn);
    this.content.appendChild(error);
  }

  _createPhotoPlaceholder(name) {
    const el = document.createElement('div');
    el.className = 'wos-photo-placeholder';
    el.textContent = (name || '?').split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
    el.dataset.tint = String((name || '?').charCodeAt(0) % 3);
    return el;
  }

  _normalizeTitleKey(title) {
    return String(title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }

  _friendlyError(message) {
    const text = String(message || '');
    if (/fetch|timeout|network|timed out|aborted/i.test(text)) return 'The cast service is unreachable. Check your connection and try again.';
    if (/TMDB HTTP 401|unauthori[sz]ed|api key/i.test(text)) {
      return 'TMDB API token needed. Open Settings to configure.';
    }
    if (/HTTP 429|rate limit/i.test(text)) {
      return 'Rate limit reached. Please wait a moment.';
    }
    return text || 'Something went wrong.';
  }

  _calculateAge(birthday, deathday) {
    if (!birthday) return null;
    try {
      const birthDate = new Date(birthday);
      if (isNaN(birthDate.getTime())) return null;
      const endDate = deathday ? new Date(deathday) : new Date();
      return Math.floor((endDate - birthDate) / (365.25 * 24 * 60 * 60 * 1000));
    } catch (_) {
      return null;
    }
  }

  _escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}

return {WOSOverlay};
})();
const mod16 = (() => {


const { getActiveVideoElement, getElementViewportRect } = mod2;

const { icon } = mod15;

class WOSFloatingTrigger {
  constructor(onToggle) {
    this.onToggle = onToggle;
    this.host = null;
    this.shadow = null;
    this.btn = null;
    this.idleTimer = null;
    this.isVisible = false;
    this.overlayOpen = false;
    this._pointerRaf = 0;
    this._fullscreenHandler = null;
    this._pointerActivityHandler = null;
    this._qualifyingTimer = null;
  }

  mount() {
    if (this.host) return;

    this.host = document.createElement('wos-floating-trigger');
    this.host.setAttribute('popover', 'manual');
    this.host.style.cssText =
      'all: initial; position: fixed; top: 24px; right: 24px; width: max-content; height: auto; overflow: visible; margin: 0; padding: 0; border: 0; z-index: 2147483640; pointer-events: none;';
    document.documentElement.appendChild(this.host);
    this._fullscreenHandler = () => this._syncFullscreenParent();
    window.addEventListener('fullscreenchange', this._fullscreenHandler);
    this._syncFullscreenParent();

    this.shadow = this.host.attachShadow({ mode: 'closed' });

    const style = document.createElement('style');
    style.textContent = `
      :host {
        all: initial;
        color-scheme: dark;
        font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', system-ui, sans-serif;
      }
      .wos-float-pill {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 14px 8px 11px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
        border-radius: 12px;
        background: #181722ed;
        border: 1px solid #ffffff32;
        box-shadow: 0 4px 18px #0005;
        color: #fafaff;
        font-size: 12px;
        font-weight: 650;
        letter-spacing: 0.01em;
        cursor: pointer;
        user-select: none;
        transition:
          opacity 200ms ease,
          transform 200ms cubic-bezier(0.16, 1, 0.3, 1),
          background 150ms ease,
          border-color 150ms ease,
          box-shadow 150ms ease;
        opacity: 0;
        transform: translateY(-4px);
        pointer-events: none;
        will-change: transform, opacity;
      }
      .wos-float-pill.wos-visible {
        opacity: 1;
        transform: translateY(0);
        pointer-events: auto;
      }
      .wos-float-pill:hover {
        opacity: 1;
        background: #29253e;
        border-color: #85ddff;
        transform: translateY(-1px);
      }
      .wos-float-pill:active {
        transform: translateY(0);
      }
      .wos-float-pill:focus-visible {
        outline: 2px solid #85ddff;
        outline-offset: 2px;
      }
      @media (prefers-reduced-motion: reduce) {
        .wos-float-pill {
          transition: opacity 140ms ease, background 150ms ease, border-color 150ms ease;
          transform: none;
        }
      }
      .wos-float-icon {
        width: 20px;
        height: 20px;
        color: #85ddff;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .wos-float-text {
        color: #fffdf9;
      }
    `;
    this.shadow.appendChild(style);

    this.btn = document.createElement('button');
    this.btn.inert = true;
    this.btn.type = 'button';
    this.btn.className = 'wos-float-pill';
    this.btn.setAttribute('aria-label', 'Open WhosOnScreen cast');
    this.btn.title = 'Open WhosOnScreen cast (Alt+W / ⌥W)';
    this.btn.innerHTML = `
      <span class="wos-float-icon">${icon('scan', 19)}</span>
      <span class="wos-float-text">Cast</span>
    `;

    this.btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.onToggle) this.onToggle();
    });
    this.btn.addEventListener('mouseenter', () => {
      clearTimeout(this.idleTimer);
    });
    this.btn.addEventListener('mouseleave', () => {
      clearTimeout(this.idleTimer);
      this.idleTimer = setTimeout(() => {
        if (!this.overlayOpen) this.hide();
      }, 2200);
    });

    this.shadow.appendChild(this.btn);

    this._setupListeners();
  }

  _syncFullscreenParent() {
    if (!this.host) return;
    const parent = document.fullscreenElement || document.documentElement;
    if (this.host.parentNode !== parent) {
      try {
        parent.appendChild(this.host);
      } catch (_) {
        if (this.host.parentNode !== document.documentElement) {
          document.documentElement.appendChild(this.host);
        }
      }
    }
  }

  unmount() {
    try { this.host?.hidePopover?.(); } catch (_) {}
    if (this._pointerRaf) cancelAnimationFrame(this._pointerRaf);
    if (this.idleTimer) clearTimeout(this.idleTimer);
    if (this._qualifyingTimer) clearInterval(this._qualifyingTimer);
    if (this._pointerActivityHandler) {
      window.removeEventListener('mousemove', this._pointerActivityHandler);
      window.removeEventListener('pointerdown', this._pointerActivityHandler);
      this._pointerActivityHandler = null;
    }
    if (this._fullscreenHandler) {
      window.removeEventListener('fullscreenchange', this._fullscreenHandler);
      this._fullscreenHandler = null;
    }
    this.host?.remove();
    this.host = null;
    this.shadow = null;
    this.btn = null;
  }

  _setupListeners() {
    const showAndResetTimer = () => {
      if (this.overlayOpen) return;
      this.show();

      clearTimeout(this.idleTimer);
      this.idleTimer = setTimeout(() => {
        this.hide();
      }, 2200);
    };

    const onPointerActivity = () => {
      if (this._pointerRaf || this.overlayOpen || document.hidden) return;
      if (performance.now() < this._nextActivity) return;
      this._nextActivity = performance.now() + 120;
      this._pointerRaf = requestAnimationFrame(() => {
        this._pointerRaf = 0;
        showAndResetTimer();
      });
    };

    this._pointerActivityHandler = onPointerActivity;
    window.addEventListener('mousemove', onPointerActivity, { passive: true });
    window.addEventListener('pointerdown', onPointerActivity, { passive: true });

    this._qualifyingTimer = setInterval(() => {
      if (this.isVisible && !document.hidden) this.show();
    }, 2000);
  }

  show() {
    if (this.overlayOpen || !this.btn) return;
    const video = getActiveVideoElement();
    const bounds = video && getElementViewportRect(video);
    if (!video || !bounds || bounds.width < 280 || bounds.height < 150 ||
        bounds.bottom < 60 || bounds.top > innerHeight - 60 ||
        bounds.right < 100 || bounds.left > innerWidth - 100 ||
        (video.loop && video.muted && video.duration > 0 && video.duration < 15) ||
        !video.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) {
      if (this.isVisible) this.hide();
      return;
    }

    const rect = bounds;
    const isFullscreen = !!document.fullscreenElement;

    if (!isFullscreen && rect.top >= 0 && rect.left >= 0) {
      const topOffset = Math.max(16, rect.top + 16);
      const leftOffset = Math.max(20, rect.left + 20);
      this.host.style.top = `${topOffset}px`;
      this.host.style.left = `${leftOffset}px`;
      this.host.style.right = 'auto';
    } else {
      this.host.style.top = '24px';
      this.host.style.left = '28px';
      this.host.style.right = 'auto';
    }

    this.btn.inert = false;
    this.isVisible = true;
    try { this.host.showPopover?.(); } catch (_) {}
    this.btn.classList.add('wos-visible');
  }

  hide() {
    if (!this.btn) return;
    this.btn.inert = true;
    this.isVisible = false;
    try { this.host.hidePopover?.(); } catch (_) {}
    this.btn.classList.remove('wos-visible');
  }

  setOverlayOpen(isOpen) {
    this.overlayOpen = isOpen;
    if (isOpen) {
      this.hide();
    } else {
      this.show();
      clearTimeout(this.idleTimer);
      this.idleTimer = setTimeout(() => this.hide(), 2500);
    }
  }
}

return {WOSFloatingTrigger};
})();
const mod18 = (() => {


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
const mod17 = (() => {


const { matchCastInDialogue } = mod18;
const { MSG } = mod10;
const { getElementViewportRect } = mod2;

class WOSFaceEngine {
  constructor() {
    this._canvas = document.createElement('canvas');
    this._ctx = this._canvas.getContext('2d', { willReadFrequently: true });
    this._profileSignatures = new Map();
    this._profileLoading = new Set();
    this._requestPrefix = crypto.getRandomValues(new Uint32Array(2)).join('-');
    this._frameRequestCounter = 0;
    this._pausedCache = null;
  }

  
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

    try {
      const onnxResult = await this._analyzeFrameONNX(video, castList, subtitleCue, recentDialogue, title);
      if (onnxResult) return onnxResult;
    } catch (err) {
      console.warn('[wos:face-engine] ONNX pipeline error, falling back to heuristic:', err.message);
    }

    return this._analyzeFrameHeuristic(video, castList, subtitleCue, recentDialogue);
  }


  
  async _analyzeFrameONNX(video, castList, subtitleCue, recentDialogue, title = '') {
    const tStart = performance.now();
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


    try {
      this._ctx.drawImage(video, 0, 0, w, h);
      if (!this._isFrameBlack(this._ctx, w, h)) {
        hasUsableFrame = true;
      } else {
        console.warn('[wos:face-engine] Direct canvas frame is black, attempting fallback capture...');
      }
    } catch (err) {
      this._canvas.width = w;
    }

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

      const isBlack = this._isFrameBlack(this._ctx, w, h);
      if (!isBlack) {
        detectedFaces = await this._detectFaces(this._canvas, this._ctx, w, h);

        detectedFaces = detectedFaces.filter((face) => this._passesQualityFilter(face));

        if (detectedFaces.length > 0 && !video.paused) {
          await new Promise((resolve) => setTimeout(resolve, 180));
          try {
            this._ctx.drawImage(video, 0, 0, w, h);
            const secondPass = await this._detectFaces(this._canvas, this._ctx, w, h);
            const validSecond = secondPass ? secondPass.filter((face) => this._passesQualityFilter(face)) : [];
            detectedFaces = this._mergeTemporalFaces(detectedFaces, validSecond);
          } catch (_) {}
        }
      }
    } catch (err) {
      console.warn('[wos:face-engine] canvas capture restricted by CORS/DRM, using scene audio/metadata:', err.message);
      return this._fallbackHeuristic(castList, subtitleCue, recentDialogue);
    }

    if (!detectedFaces || detectedFaces.length === 0) {
      return this._fallbackHeuristic(castList, subtitleCue, recentDialogue);
    }

    detectedFaces.sort((a, b) => ((b.temporalConfidence || 0.85) * b.area) - ((a.temporalConfidence || 0.85) * a.area));

    const matchedCast = [];
    const usedCastIds = new Set();

    const dialogueMatches = matchCastInDialogue(recentDialogue || subtitleCue, castList);
    const dialogueMap = new Map(dialogueMatches.map((m) => [m.actor.id, m]));

    const candidateFaces = detectedFaces.slice(0, 4);

    for (let i = 0; i < candidateFaces.length; i++) {
      const face = candidateFaces[i];
      let bestActor = null;
      let bestScore = -1;

      const searchCast = castList.slice(0, 24);

      for (let cIndex = 0; cIndex < searchCast.length; cIndex++) {
        const actor = searchCast[cIndex];
        if (usedCastIds.has(actor.id)) continue;

        const actorSig = this._getActorSignature(actor);
        if (!actorSig) continue;
        const visualSim = this._calculateVisualSimilarity(face.signature, actorSig);

        let score = visualSim * 0.55;

        const dMatch = dialogueMap.get(actor.id);
        if (dMatch) {
          score += dMatch.isSpeaker ? 0.45 : 0.28;
        }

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

  
  async _detectFaces(canvas, ctx, w, h) {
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

    return this._scanSkinChromaFaces(ctx, w, h);
  }

  
  _scanSkinChromaFaces(ctx, w, h) {
    const step = 8;
    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    const clusters = [];
    const minFaceSize = Math.max(30, Math.round(Math.min(w, h) * 0.1));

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

            if (this._isSkinPixel(r, g, b)) {
              skinVotes++;
            }
            totalVotes++;
          }
        }

        const ratio = skinVotes / (totalVotes || 1);
        if (ratio > 0.42) {
          const faceWidth = Math.round(minFaceSize * 1.25);
          const faceHeight = Math.round(faceWidth * 1.35);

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

  
  _passesQualityFilter(face) {
    if (!face) return false;

    if (face.width < 30 || face.height < 34) return false;

    const aspect = face.height / (face.width || 1);
    if (aspect < 0.95 || aspect > 1.80) return false;

    if (face.signature) {
      const sig = face.signature;
      const luma = 0.299 * sig.r + 0.587 * sig.g + 0.114 * sig.b;
      if (luma < 8 || luma > 248) return false;
    }

    return true;
  }

  
  _mergeTemporalFaces(firstPass, secondPass) {
    const merged = [];

    for (const f1 of firstPass) {
      const isLargeFace = (f1.width >= 48 && f1.height >= 48) || (f1.area >= 2300);
      const isReactionCut = (f1.width >= 36 && f1.height >= 40) || (f1.area >= 1500);

      const matchInSecond = (secondPass || []).find(
        (f2) => Math.abs(f1.x - f2.x) < f1.width * 0.55 && Math.abs(f1.y - f2.y) < f1.height * 0.55
      );

      if (matchInSecond) {
        merged.push({
          ...f1,
          area: Math.max(f1.area, matchInSecond.area),
          temporalConfidence: 1.0,
        });
      } else if (isLargeFace) {
        merged.push({
          ...f1,
          temporalConfidence: 0.94,
          singleFrameOverride: true,
        });
      } else if (isReactionCut) {
        merged.push({
          ...f1,
          temporalConfidence: 0.88,
          singleFrameOverride: true,
        });
      } else {
        merged.push({
          ...f1,
          temporalConfidence: 0.65,
        });
      }
    }

    return merged;
  }

  _isSkinPixel(r, g, b) {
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

    const hairH = Math.max(2, Math.round(safeH * 0.25));
    const hair = this._sampleRegion(ctx, safeX + safeW * 0.2, safeY, safeW * 0.6, hairH);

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
      return null;
    }

    if (!actor.profileUrl) {
      return null;
    }
    return sig;
  }

  _calculateVisualSimilarity(faceSig, actorSig) {
    if (!faceSig || !actorSig) return 0.5;

    const hairDist = Math.hypot(
      (faceSig.hair?.r || 50) - (actorSig.hair?.r || 50),
      (faceSig.hair?.g || 45) - (actorSig.hair?.g || 45),
      (faceSig.hair?.b || 40) - (actorSig.hair?.b || 40)
    ) / 441.67;

    const skinDist = Math.hypot(
      (faceSig.skin?.r || 180) - (actorSig.skin?.r || 180),
      (faceSig.skin?.g || 140) - (actorSig.skin?.g || 140),
      (faceSig.skin?.b || 120) - (actorSig.skin?.b || 120)
    ) / 441.67;

    const aspectDiff = Math.min(1, Math.abs((faceSig.aspect || 1.3) - (actorSig.aspect || 1.3)));

    const sim = 1.0 - (hairDist * 0.45 + skinDist * 0.45 + aspectDiff * 0.10);
    return Math.max(0.1, Math.min(1.0, sim));
  }

  _isFrameBlack(ctx, w, h) {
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

return {WOSFaceEngine};
})();
const mod0 = (() => {
const { observePlayback } = mod1;
const { MSG } = mod10;
const { WOSOverlay } = mod11;
const { WOSFloatingTrigger } = mod16;
const { WOSFaceEngine } = mod17;
const { detectTitle } = mod3;
const { getActiveVideoInfo, getActivePlayerElement, detectSeasonAndEpisode, resetSubtitleHistory, trackSubtitles } = mod2;

if (typeof window.__wosCleanup === 'function') {
  try {
    window.__wosCleanup();
  } catch (_) {}
}
document.querySelectorAll('wos-overlay, wos-floating-trigger').forEach((el) => {
  try { el.remove(); } catch (_) {}
});

(() => {
  const overlay = new WOSOverlay();
  overlay.mount();

  const faceEngine = new WOSFaceEngine();
  faceEngine.overlayBounds = () => overlay.isOpen() ? overlay.panel.getBoundingClientRect() : null;
  let lastDetectedTitle = null;

  const floatingTrigger = new WOSFloatingTrigger(() => toggleOverlay());
  floatingTrigger.mount();
  overlay.onHide = () => {
    playback.dismiss();
    floatingTrigger.setOverlayOpen(false);
  };

  const stopSubtitles = trackSubtitles();
  let scanning = false;
  let queued = null;
  let revision = 0;
  let indexedKey = null;
  const canScan = () => !document.hidden && overlay.isOpen() && overlay.state === 'results' &&
    overlay.currentView === 'onscreen' && overlay._fullCast.length > 0;

  overlay.onRescan = async (force = false, live = false) => {
    if (!canScan() || (live && scanning)) return;
    if (force && overlay._indexFailed) {
      overlay._indexFailed = false;
      overlay.setIndexingStatus(false);
      chrome.runtime.sendMessage({ type: MSG.PREWARM, titleInfo: {
        ...gatherTitleContext(), title: overlay._title, season: overlay._season, episode: overlay._episode,
      } }).catch(() => overlay.setIndexingStatus(true));
      return;
    }
    if (scanning) {
      queued = { force: force || !!queued?.force };
      revision++;
      return;
    }
    const player = getActivePlayerElement();
    if (!player || (live && player.tagName === 'VIDEO' && (player.paused || player.seeking))) return;
    const cast = overlay._fullCast;
    const key = overlay._indexTitleKey;
    const src = player.currentSrc;
    const id = ++revision;
    scanning = true;
    if (!live) overlay.setRescanning(true);
    try {
      const info = getActiveVideoInfo();
      const result = await faceEngine.analyzeFrame(player, cast, info?.subtitleCue, info?.recentDialogue, key, { force });
      if (player.seeking || src !== player.currentSrc || !player.isConnected) return;
      if (id !== revision || !canScan() || cast !== overlay._fullCast || key !== overlay._indexTitleKey) return;
      if (!result?.matches?.length) return;
      overlay.setResults({
        ...result, title: overlay._title, titleKey: key, fullCast: cast,
        season: overlay._season, episode: overlay._episode, videoInfo: info,
      });
    } catch (err) {
      console.warn('[wos] Scene scan failed:', err);
    } finally {
      scanning = false;
      overlay.setRescanning(false);
      const next = queued;
      queued = null;
      if (next && canScan()) overlay.onRescan(next.force);
    }
  };

  function gatherTitleContext(titleInfo = detectTitle() || {}) {
    const detectedTitleKey = titleInfo.title || null;
    if (detectedTitleKey && detectedTitleKey !== lastDetectedTitle) {
      resetSubtitleHistory();
      lastDetectedTitle = detectedTitleKey;
    }
    const seInfo = detectSeasonAndEpisode();
    const videoInfo = getActiveVideoInfo();
    return {
      generation: overlay._generation,
      title: titleInfo.title || null,
      type: titleInfo.type || null,
      year: titleInfo.year || null,
      platform: titleInfo.platform || null,
      isNonMovieContent: !!titleInfo.isNonMovieContent,
      season: titleInfo.season || seInfo.season || null,
      episode: titleInfo.episode || seInfo.episode || null,
      videoInfo,
    };
  }

  const playback = observePlayback(overlay, (info, playbackKey) => chrome.runtime.sendMessage({
    type: MSG.REQUEST_IDENTIFY,
    titleInfo: { ...gatherTitleContext(info), playbackKey },
  }));
  overlay.onManualTitle = () => playback.manual();
  overlay.onRetry = () => {
    overlay.setLoading('Checking player…');
    chrome.runtime.sendMessage({ type: MSG.REQUEST_IDENTIFY, titleInfo: gatherTitleContext() })
      .catch(() => overlay.setError('Reload this tab to reconnect WhosOnScreen.'));
  };

  function showOverlay() {
    overlay.show();
    floatingTrigger.setOverlayOpen(true);
    chrome.runtime.sendMessage({
      type: MSG.REQUEST_IDENTIFY,
      titleInfo: gatherTitleContext(),
    });
  }

  function hideOverlay() {
    overlay.hide();
    floatingTrigger.setOverlayOpen(false);
    chrome.runtime.sendMessage({ type: MSG.HIDE_OVERLAY });
  }

  let lastToggleAt = 0;

  function toggleOverlay() {
    const now = Date.now();
    if (now - lastToggleAt < 250) return;
    lastToggleAt = now;

    if (overlay.isOpen()) {
      hideOverlay();
    } else {
      showOverlay();
    }
  }

  const timeSyncInterval = setInterval(() => {
    if (overlay.isOpen() && !document.hidden && overlay._fullCast.length) {
      const info = getActiveVideoInfo(false);
      if (info) {
        overlay.updateVideoTime(info);
      }
    }
  }, 1000);

  let seekDebounceTimer = null;
  const seekedHandler = (e) => {
    if (e.target && e.target.tagName === 'VIDEO') {
      revision++;
      resetSubtitleHistory();
      clearTimeout(seekDebounceTimer);
      seekDebounceTimer = setTimeout(() => {
        if (overlay.isOpen()) {
          overlay.onSeek();
          if (overlay.currentView === 'onscreen' && overlay._fullCast?.length > 0) {
            overlay.onRescan?.(false);
          }
        }
      }, 180);
    }
  };
  document.addEventListener('seeked', seekedHandler, true);

  const pauseHandler = async (e) => {
    if (e.target && e.target.tagName === 'VIDEO') {
      if (overlay.isOpen() && overlay.currentView === 'onscreen' && overlay._fullCast?.length > 0) {
        if (overlay.panel.classList.contains('wos-mini')) overlay.panel.classList.remove('wos-mini');
        overlay.onRescan?.(false);
        return;
      }
      try {
        const { wosAutoPause = false } = await chrome.storage.local.get('wosAutoPause');
        if (wosAutoPause && !overlay.isOpen()) {
          const video = e.target;
          if (!video.duration || video.duration > 25) {
            toggleOverlay();
          }
        }
      } catch (_) {}
    }
  };
  document.addEventListener('pause', pauseHandler, true);

  const keydownHandler = (e) => {
    if (e.key === 'Escape' && overlay.isOpen() && overlay.shadow?.activeElement) {
      e.preventDefault();
      e.stopPropagation();
      if (!overlay.back()) hideOverlay();
      return;
    }

    const isW = e.code === 'KeyW' || (e.key && e.key.toLowerCase() === 'w');
    const isAltW = e.altKey && isW && !e.ctrlKey && !e.metaKey;
    const isShiftW = e.metaKey && e.shiftKey && isW;

    if (isAltW || isShiftW) {
      e.preventDefault();
      e.stopPropagation();
      toggleOverlay();
    }
  };
  window.addEventListener('keydown', keydownHandler, true);

  const messageListener = (message, sender, sendResponse) => {
    switch (message.type) {
      case MSG.PING:
        sendResponse({ ok: true });
        break;

      case MSG.GET_TITLE:
        sendResponse(gatherTitleContext());
        break;

      case MSG.SHOW_OVERLAY:
        overlay.show();
        floatingTrigger.setOverlayOpen(true);
        sendResponse({ ok: true });
        break;

      case MSG.HIDE_OVERLAY:
        overlay.hide();
        floatingTrigger.setOverlayOpen(false);
        sendResponse({ ok: true });
        break;

      case MSG.EMBED_PLAYBACK:
        playback.embed(message.origin, message.playing);
        sendResponse({ ok: true });
        break;

      case MSG.UPDATE_RESULTS:
        if (message.playbackKey) {
          if (message.generation !== overlay._generation || !playback.accept(message.playbackKey)) {
            sendResponse({ ok: true, ignored: true });
            break;
          }
          if (!overlay.isOpen()) {
            overlay.show(false);
            floatingTrigger.setOverlayOpen(true);
          } else {
            overlay.setLoading(message.title);
          }
          indexedKey = null;
        } else if (!overlay.isOpen() || overlay.state !== 'loading' ||
            (message.generation != null && message.generation !== overlay._generation)) {
          sendResponse({ ok: true, ignored: true });
          break;
        }
        if (message.error) {
          overlay.setError(overlay._friendlyError?.(message.error) || message.error);
          sendResponse({ ok: true });
        } else {
          const fullCast = message.fullCast || [];

          if ((!message.matches || message.matches.length === 0) && fullCast.length > 0) {
            message.matches = fullCast.slice(0, 3).map((person) => ({
              ...person,
              isSceneLead: true,
              matchType: 'top_billed',
              matchLabel: 'Top Billed',
              confidence: 'low',
            }));
            message.mode = 'top_billed';
            message.confidence = 'low';
          }

          overlay.setResults(message);
          sendResponse({ ok: true, staged: fullCast.length > 0 && !message.needsManualSearch });
        }
        return true;

      case MSG.CAST_INDEXED: {
        if (!overlay.isOpen() || message.titleKey !== overlay._indexTitleKey) {
          sendResponse({ ok: true, ignored: true });
          break;
        }
        indexedKey = message.indexed > 0 ? message.titleKey : null;
        if (!message.partial) {
          overlay._indexFailed = !indexedKey;
          overlay.setIndexingStatus(true);
        }
        if (indexedKey) overlay.onRescan(true);
        sendResponse({ ok: true });
        break;
      }

      default:
        break;
    }
    return true;
  };

  chrome.runtime.onMessage.addListener(messageListener);

  const syncInterval = setInterval(() => {
    if (indexedKey && indexedKey === overlay._indexTitleKey) overlay.onRescan(false, true);
  }, 1000);

  window.__wosCleanup = () => {
    stopSubtitles();
    playback.stop();
    clearTimeout(seekDebounceTimer);
    clearInterval(timeSyncInterval);
    clearInterval(syncInterval);
    document.removeEventListener('seeked', seekedHandler, true);
    document.removeEventListener('pause', pauseHandler, true);
    try { overlay.unmount(); } catch (_) {}
    try { floatingTrigger.unmount(); } catch (_) {}
    document.querySelectorAll('wos-overlay, wos-floating-trigger').forEach((el) => {
      try { el.remove(); } catch (_) {}
    });
    window.removeEventListener('keydown', keydownHandler, true);
    chrome.runtime.onMessage.removeListener(messageListener);
  };
})();


return {};
})();

})();
