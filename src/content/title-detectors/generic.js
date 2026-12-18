/**
 * WhosOnScreen – Title Detector: Universal HTML5 Player & Generic Sites
 *
 * Core Universal Strategy:
 *  1. Open Graph / Twitter meta tags
 *  2. Schema.org JSON-LD structured data (Movie, TVSeries, TVEpisode, VideoObject)
 *  3. Nearby headings (h1, h2 near player or in page header/article)
 *  4. document.title (cleaned of file extensions, resolution tags, streaming site noise)
 *  5. Captures release year and season/episode numbers.
 */

import { getActiveVideoElement } from '../video-tracker.js';

export const genericDetector = {
  name: 'generic',

  matches() {
    // Always matches — used as the universal path & fallback
    return true;
  },

  detect() {
    let rawTitle = null;
    let type = null;
    let year = null;
    let season = null;
    let episode = null;

    // 1. JSON-LD structured data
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

    // 2. Open Graph & Twitter meta tags
    if (!rawTitle) {
      const ogTitle = document.querySelector(
        'meta[property="og:title"], meta[name="twitter:title"], meta[name="title"], meta[itemprop="name"]'
      );
      if (ogTitle?.content && ogTitle.content.trim().length > 1) {
        rawTitle = ogTitle.content.trim();
      }
    }

    // Check og:type for movie/tv hint
    if (!type) {
      const ogType = document.querySelector('meta[property="og:type"]')?.content?.toLowerCase() || '';
      if (ogType.includes('movie') || ogType.includes('film')) type = 'movie';
      else if (ogType.includes('tv') || ogType.includes('series') || ogType.includes('episode')) type = 'tv';
    }

    // 3. Nearby Headings near active video or main player container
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

    // 4. Primary Page Heading
    if (!rawTitle) {
      const mainHeading = document.querySelector('h1.entry-title, h1.movie-title, .post-title h1, h1.title, h1');
      if (mainHeading && mainHeading.textContent.trim().length > 2) {
        rawTitle = mainHeading.textContent.trim();
      }
    }

    // 5. Page document.title
    if (!rawTitle) {
      rawTitle = document.title ? document.title.trim() : null;
    }

    if (!rawTitle) return null;

    let title = rawTitle;

    // ── Clean Raw Title ────────────────────────────────────────────────────────

    // Strip video file extensions (e.g. .mp4, .mkv, .avi, .webm)
    title = title.replace(/\.(mp4|mkv|avi|mov|wmv|flv|webm|m4v)\b/gi, '');

    // Extract release year before stripping (e.g. (2022) or [2022])
    if (!year) {
      const yearMatch = title.match(/[\(\[\b\s]((?:19|20)\d{2})[\)\]\b\s]/);
      if (yearMatch) {
        year = parseInt(yearMatch[1], 10);
      }
    }

    // Extract Season / Episode (e.g. S02E05 or Season 2 Episode 5)
    const seMatch = title.match(
      /(?:S(?:eason\s*)?(\d+)[.\s_-]*E(?:pisode\s*)?(\d+)|Season\s*(\d+).*?Episode\s*(\d+))/i
    );
    if (seMatch) {
      type = 'tv';
      season = parseInt(seMatch[1] || seMatch[3], 10);
      episode = parseInt(seMatch[2] || seMatch[4], 10);
    }

    // Strip current hostname branding (e.g. site.com, site.to, - site)
    try {
      const host = window.location.hostname.replace(/^www\./i, '');
      const hostBase = host.split('.')[0];
      if (hostBase && hostBase.length > 2) {
        const escapedHost = host.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const escapedBase = hostBase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        title = title
          .replace(new RegExp(`\\s*[-–|:]?\\s*(?:on\\s+)?(?:${escapedHost}|${escapedBase})\\b.*$`, 'i'), '')
          .replace(new RegExp(`\\s+on\\s+${escapedBase}\\b.*$`, 'i'), '');
      }
    } catch (_) {}

    // Clean common pirate & streaming prefixes
    title = title.replace(/^(?:Watch\s+|Watch\s+Online\s+|Stream\s+|Streaming\s+|Download\s+)+/i, '');

    // Strip known streaming/pirate site suffixes
    title = title
      .replace(/\s*[-–|:]\s*(?:on\s+)?(?:Cinejoy|123movies|Gomovies|Fmovies|Soap2day|Bflix|Lookmovie|Sflix|Filmyzilla|Moviesda|Vegamovies|Katmoviehd|Todaypk).*$/i, '')
      .replace(/\s+on\s+[A-Za-z0-9\-\.]+(?:\.(?:pk|to|is|ru|cx|com|net|org|cc|gd))?\s*$/i, '');

    // Strip resolution, quality, codec tags & audio dubs
    title = title
      .replace(/\s*[-–|:]\s*(Watch\s+Online|Stream\s+Online|Watch\s+Free|Free\s+HD|Full\s+Movie|Full\s+Episode|HD\s*Online).*$/i, '')
      .replace(/\s*[-–|]\s*(Disney\+?|Hulu|HBO|Peacock|YouTube|Crunchyroll).*$/i, '')
      .replace(
        /\s*[\(\[]?\s*(?:Full\s+Movie|Full\s+Episode|Watch\s+Online|Free\s+Online|Online\s+Free|Free\s+HD|Hindi\s+Dubbed|Dual\s+Audio|English\s+Subbed|HD\s*Rip|Web-?DL|WebRip|BluRay|BRRip|BDRip|DVDRip|1080p|720p|480p|4K|2160p|UHD|HDR|HDRip|CAMRip|HQ|x264|x265|HEVC|AAC)\s*[\)\]]?/gi,
        ''
      )
      .replace(/[\(\[]\s*(?:19|20)\d{2}\s*[\)\]]/g, '')
      .replace(/\s*[-–|:]?\s*(?:S\d+E\d+|Season\s*\d+|Episode\s*\d+).*$/i, '')
      .replace(/^[\s"'\-:–—]+|[\s"'\-:–—]+$/g, '')
      .trim();

    if (!title || title.length < 2) {
      title = rawTitle;
    }

    console.log(`[wos:generic] Raw: "${rawTitle}" → Cleaned: "${title}" (year: ${year || 'none'}, type: ${type || 'unknown'})`);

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
