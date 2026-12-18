import { getActivePlayerElement, getElementViewportRect } from './video-tracker.js';
import { detectTitle } from './title-detectors/registry.js';
import { titleSignature } from '../shared/title.js';

// Observe actual playback, including players mounted after document_idle.
// Retry incomplete metadata without repeatedly querying the catalog.
export function observePlayback(overlay, request) {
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
