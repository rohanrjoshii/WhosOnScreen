/**
 * WhosOnScreen – Title Detector Registry
 *
 * Modular registry of per-platform title detectors.
 * Each detector is a self-contained module that can be updated independently.
 * The registry tries them in order (most specific → generic fallback).
 */

import { netflixDetector } from './netflix.js';
import { primeDetector } from './prime.js';
import { hotstarDetector } from './hotstar.js';
import { youtubeDetector } from './youtube.js';
import { genericDetector } from './generic.js';

import { getActiveVideoElement } from '../video-tracker.js';
import { parseTitle } from '../../shared/title.js';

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

export function detectTitle() {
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
