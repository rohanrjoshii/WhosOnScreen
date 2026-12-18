/**
 * WhosOnScreen – Title Detector: YouTube
 *
 * Handles YouTube video playback with specialized awareness for:
 *  - Official movie rentals / purchases ("Buy or rent", "YouTube Movies")
 *  - Official trailers & clips (Rotten Tomatoes, Movieclips, Studio channels)
 *  - Noise removal: strips "Official Trailer", "4K", "HD", "#1", etc.
 *  - Non-movie content detection: prevents querying TMDB for vloggers, gaming, tutorials.
 */

// Recognizable movie/TV studio, OTT, & clip distribution channels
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
  'amazon prime',
  'amazon mini',
  'minitv',
  'hotstar',
  'jiohotstar',
  'sonyliv',
  'sony liv',
  'zee5',
  'tvf',
  'the viral fever',
  'yrf',
  'yash raj',
  'dharma productions',
  'red chillies',
  'excel movies',
  't-series',
  'viacom18',
  'hbo',
  'max',
  'hulu',
  'apple tv',
  'peacock',
  'bbc',
  'fx networks',
  'filmspot',
  'kinocheck',
  'imdb',
];

// Patterns indicating TV series / episode content
const TV_KEYWORDS = [
  'episode',
  'full episode',
  'web series',
  'webseries',
  'tv series',
  'series',
  'season',
  'tvf',
];

// Patterns indicating actual film/TV content
const MOVIE_KEYWORDS = [
  'trailer',
  'teaser',
  'movie clip',
  'scene clip',
  'official clip',
  'best scene',
  'opening scene',
  'ending scene',
  'action scene',
  'deleted scene',
  'climax scene',
  'scene',
  'clip',
  'full movie',
  'complete film',
  'sneak peek',
  'featurette',
  'promo',
  'official promo',
  'buy or rent',
  'free with ads',
  'netflix',
  'prime video',
  'hotstar',
  'jiohotstar',
  'sonyliv',
  'zee5',
  'hbo',
  'apple tv',
];

const NON_MOVIE_EXCLUSION_RE =
  /\b(?:explained|ending\s+explained|breakdown|review|reaction|reacts\s+to|roast|parody|spoof|podcast|interview|q\s*&\s*a|tutorial|how\s+to|coding|programming|course|lecture|lesson|gameplay|walkthrough|playthrough|let'?s\s+play|unboxing|vlog|music\s+video|lyric\s+video|audio\s+song|jukebox|recipe|workout|asmr)\b/i;

export const youtubeDetector = {
  name: 'youtube',

  matches(hostname) {
    return (hostname === 'youtube.com' || hostname.endsWith('.youtube.com')) &&
      hostname !== 'music.youtube.com' && !hostname.endsWith('.music.youtube.com');
  },

  detect() {
    // Only process on watch pages or embeds
    const path = window.location.pathname;
    if (!path.startsWith('/watch') && !path.startsWith('/embed/')) {
      return null;
    }

    // 1. Extract raw title from DOM or document.title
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

    // 2. Extract channel name & badges to check if it's film/TV content
    const channelEl =
      document.querySelector('ytd-channel-name yt-formatted-string') ||
      document.querySelector('#channel-name yt-formatted-string') ||
      document.querySelector('.ytd-video-owner-renderer #channel-name');

    const channelName = (channelEl?.textContent || '').trim().toLowerCase();

    // Check for "Buy or rent" or "YouTube Movies" badge
    const badgeText = Array.from(document.querySelectorAll('ytd-badge-supported-renderer, .ytd-badge-supported-renderer'))
      .map(b => b.textContent || '')
      .join(' ')
      .toLowerCase();

    const isRentalOrStore =
      badgeText.includes('buy or rent') ||
      badgeText.includes('free with ads') ||
      badgeText.includes('youtube movies') ||
      badgeText.includes('primetime');

    const isStudioChannel = MOVIE_CHANNELS.some(c => channelName.includes(c));
    const pageGenre = (
      document.querySelector('meta[itemprop="genre"]')?.content || ''
    ).toLowerCase();
    const isFilmGenre = /\b(?:film|movie|movies|shows|drama|comedy|animation)\b/i.test(pageGenre);

    const descText = (
      document.querySelector('#description-inline-expander, #description-inner, ytd-watch-metadata #description')
        ?.textContent || ''
    ).slice(0, 800);
    const hasFilmDescription = /\b(?:starring|directed\s+by|imdb|tmdb|web\s*series|netflix|prime\s+video|jiohotstar|hotstar|sonyliv|zee5|tvf|full\s+episode)\b/i.test(descText);

    const lowerRaw = rawTitle.toLowerCase();
    const seMatch = rawTitle.match(/\bS(?:eason)?\s*(\d{1,2})[\s.\-_:x]*E(?:pisode|p)?\s*(\d{1,3})\b/i);
    const seasonOnlyMatch = rawTitle.match(/\bSeason\s*(\d{1,2})\b/i);
    const epOnlyMatch = rawTitle.match(/\b(?:Episode|Ep\.?)\s*(\d{1,3})\b/i);

    const season = seMatch ? parseInt(seMatch[1], 10) : seasonOnlyMatch ? parseInt(seasonOnlyMatch[1], 10) : null;
    const episode = seMatch ? parseInt(seMatch[2], 10) : epOnlyMatch ? parseInt(epOnlyMatch[1], 10) : null;

    const hasTvKeywords = Boolean(season || episode) || TV_KEYWORDS.some(kw => lowerRaw.includes(kw));
    const hasMovieKeywords = MOVIE_KEYWORDS.some(kw => lowerRaw.includes(kw));
    const hasYearTag = /[\(\[]\s*(?:19|20)\d{2}\s*[\)\]]/.test(rawTitle);
    const isExcludedVideo = !isRentalOrStore && NON_MOVIE_EXCLUSION_RE.test(rawTitle);

    // Determine if this is film/TV content or arbitrary YouTube creator content
    const isMovieContent =
      isRentalOrStore ||
      (!isExcludedVideo && (isStudioChannel || hasTvKeywords || hasMovieKeywords || hasYearTag || isFilmGenre || hasFilmDescription));

    // 3. Extract release year if present: (2024), [2023], etc.
    let year = null;
    const yearMatch = rawTitle.match(/[\(\[]\s*((?:19|20)\d{2})\s*[\)\]]/);
    if (yearMatch) {
      year = parseInt(yearMatch[1], 10);
    }

    // 4. Clean up title
    let cleaned = rawTitle;

    // Strip channel / OTT / trailer attribution suffixes after pipes
    cleaned = cleaned.replace(
      /\s*\|\s*(?:Rotten Tomatoes|Movieclips|FilmSpot|Sony Pictures|Warner Bros|Universal|Paramount|Netflix|Prime Video|Amazon Prime|JioHotstar|Hotstar|SonyLIV|Zee5|TVF|HBO|Apple TV|Official\s+(?:Trailer|Teaser|Promo|Clip)|Web\s*Series|Season\s*\d+|Episode\s*\d+|Ep\.?\s*\d+).*$/i,
      ''
    );

    // Strip common trailer/clip/episode/TV junk
    cleaned = cleaned
      .replace(/\s*[-–|:]?\s*\bS(?:eason)?\s*\d{1,2}[\s.\-_:x]*E(?:pisode|p)?\s*\d{1,3}\b.*$/i, '')
      .replace(/\s*[-–|:]?\s*\b(?:Season|Episode|Ep\.?)\s*\d+\b.*$/i, '')
      .replace(/\s*[\(\[]?\s*(?:Official\s+)?(?:Final\s+|Main\s+|Teaser\s+|Extended\s+)?(?:Trailer|Teaser|Sneak\s+Peek|Featurette|Promo|Clip|Scene|Movie\s+Clip|Best\s+Scene|Ending\s+Scene|Opening\s+Scene|Preview|B-Roll)(?:\s*#?\d+)?\s*[\)\]]?/gi, '')
      .replace(/\s*[\(\[]?\s*(?:4K|HD|1080p|720p|Ultra\s*HD|Remastered|IMAX|Dolby)\s*[\)\]]?/gi, '')
      .replace(/\s*[\(\[]?\s*(?:Full\s+Movie|Complete\s+Film|Full\s+Episode|Web\s*Series|Hindi\s+Dubbed|Dual\s+Audio|In\s+Hindi|Hindi)\s*[\)\]]?/gi, '')
      .replace(/\s*[\(\[]\s*(?:19|20)\d{2}\s*[\)\]]/g, '') // remove year from title string since we captured it
      .replace(/\s*-\s*Movie\s*(?:HD|4K)?/gi, '')
      .replace(/^[\s"'\-:–—|]+|[\s"'\-:–—|]+$/g, '')
      .trim();

    // If cleaned title became empty or too short, use original
    if (cleaned.length < 2) {
      cleaned = rawTitle;
    }

    const explicitMovie = /\b(?:full\s+movie|complete\s+film|movie\s+clip)\b/i.test(rawTitle);
    const detectedType = hasTvKeywords ? 'tv' : (explicitMovie ? 'movie' : null);

    console.log(`[wos:youtube] Raw: "${rawTitle}" → Cleaned: "${cleaned}" (type: ${detectedType || 'multi'}, isMovieContent: ${isMovieContent})`);

    return {
      title: cleaned,
      type: detectedType,
      year,
      season,
      episode,
      platform: 'youtube',
      isNonMovieContent: !isMovieContent,
    };
  },
};
