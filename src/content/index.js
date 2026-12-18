import { observePlayback } from './playback.js';
import { MSG } from '../shared/messages.js';
import { WOSOverlay } from './overlay.js';
import { WOSFloatingTrigger } from './floating-trigger.js';
import { WOSFaceEngine } from './face-engine.js';
import { detectTitle } from './title-detectors/registry.js';
import { getActiveVideoInfo, getActivePlayerElement, detectSeasonAndEpisode, resetSubtitleHistory, trackSubtitles } from './video-tracker.js';

// Clean up any previously mounted instance on extension reload / re-injection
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

  // Floating trigger button attached to video player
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

  // One frame in flight, one pending request. Seek, pause and index events
  // supersede stale work, while periodic ticks never interrupt a slow scan.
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
    // The browser command and the in-page shortcut can fire for the same key
    // press. Debounce both paths so one gesture never toggles twice.
    const now = Date.now();
    if (now - lastToggleAt < 250) return;
    lastToggleAt = now;

    if (overlay.isOpen()) {
      hideOverlay();
    } else {
      showOverlay();
    }
  }

  // Periodically sync video playback time if overlay is visible
  const timeSyncInterval = setInterval(() => {
    if (overlay.isOpen() && !document.hidden && overlay._fullCast.length) {
      const info = getActiveVideoInfo(false);
      if (info) {
        overlay.updateVideoTime(info);
      }
    }
  }, 1000);

  // Debounced seek listener: resolves cached music & immediately rescans the shot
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

  // On pause: auto-open if enabled, or immediately refresh visible frame if already open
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
          // Only trigger on substantial video playback (> 25s), avoid micro-ad clips
          if (!video.duration || video.duration > 25) {
            toggleOverlay();
          }
        }
      } catch (_) {}
    }
  };
  document.addEventListener('pause', pauseHandler, true);

  // Global Capture-Phase Keyboard Shortcuts (Alt+W / Option+W / Cmd+Shift+W)
  const keydownHandler = (e) => {
    // 1. Escape closes the overlay only while focus is inside it; the host
    // page keeps its normal Escape behavior when focus is elsewhere.
    if (e.key === 'Escape' && overlay.isOpen() && overlay.shadow?.activeElement) {
      e.preventDefault();
      e.stopPropagation();
      if (!overlay.back()) hideOverlay();
      return;
    }

    // 2. Alt + W (Windows/Linux & Mac ⌥W) or ⇧⌘W on Mac.
    // Ctrl+Shift+W is intentionally excluded: it closes the Chrome window
    // on Windows/Linux and cannot be safely intercepted by a content script.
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

          // Render a useful answer as soon as the title and cast arrive. Face
          // matching can involve a first-use model load and should refine this
          // view, never hold it behind a skeleton.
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

