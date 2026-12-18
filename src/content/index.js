import { MSG } from '../shared/messages.js';
import { WOSOverlay } from './overlay.js';
import { WOSFloatingTrigger } from './floating-trigger.js';
import { WOSFaceEngine } from './face-engine.js';
import { detectTitle } from './title-detectors/registry.js';
import { getActiveVideoInfo, getActivePlayerElement, detectSeasonAndEpisode, resetSubtitleHistory } from './video-tracker.js';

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
  let lastDetectedTitle = null;
  let lastIdentifiedUrl = window.location.href;
  let navDebounceTimer = null;

  // Floating trigger button attached to video player
  const floatingTrigger = new WOSFloatingTrigger(() => toggleOverlay());
  floatingTrigger.mount();
  overlay.onHide = () => floatingTrigger.setOverlayOpen(false);

  // Hook up instant re-scan action
  overlay.onRescan = async () => {
    if (!overlay._fullCast || overlay._fullCast.length === 0) return;

    overlay.setLoading(overlay._title || 'Scanning shot…');
    try {
      const playerEl = getActivePlayerElement();
      const vInfo = getActiveVideoInfo();
      let matches = [];
      let faceResult = null;

      if (playerEl) {
        faceResult = await faceEngine.analyzeFrame(
          playerEl,
          overlay._fullCast,
          vInfo?.subtitleCue,
          vInfo?.recentDialogue,
          overlay._indexTitleKey || overlay._title,
          { forceHiRes: true }
        );
        if (faceResult && faceResult.matches && faceResult.matches.length > 0) {
          matches = faceResult.matches;
        }
      }

      if (matches.length === 0) {
        matches = overlay._fullCast.slice(0, 3).map((p) => ({
          ...p,
          isSceneLead: true,
          matchType: 'top_billed',
          matchLabel: 'Top Billed',
          confidence: 'low',
        }));
      }

      overlay.setResults({
        title: overlay._title,
        titleKey: overlay._indexTitleKey,
        matches,
        mode: faceResult?.mode || 'top_billed',
        confidence: faceResult?.confidence || 'low',
        isDrmBlocked: !!faceResult?.isDrmBlocked,
        faceCount: faceResult?.faceCount || 0,
        fullCast: overlay._fullCast,
        season: overlay._season,
        episode: overlay._episode,
        videoInfo: vInfo,
        durationMs: faceResult?.durationMs || null,
      });
    } catch (err) {
      console.warn('[wos] re-scan error:', err);
      overlay.setResults({
        title: overlay._title,
        matches: overlay._fullCast.slice(0, 3).map((p) => ({
          ...p,
          isSceneLead: true,
          matchType: 'top_billed',
          matchLabel: 'Top Billed',
          confidence: 'low',
        })),
        mode: 'top_billed',
        confidence: 'low',
        fullCast: overlay._fullCast,
      });
    }
  };

  function showOverlay() {
    overlay.show();
    floatingTrigger.setOverlayOpen(true);
    chrome.runtime.sendMessage({ type: MSG.REQUEST_IDENTIFY });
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
  setInterval(() => {
    if (overlay.isOpen()) {
      const info = getActiveVideoInfo();
      if (info) {
        overlay.updateVideoTime(info);
      }
    }
  }, 1000);

  // Debounced seek listener: instantly resolves cached music when scrubbing/fast-forwarding
  let seekDebounceTimer = null;
  document.addEventListener(
    'seeked',
    (e) => {
      if (e.target && e.target.tagName === 'VIDEO') {
        clearTimeout(seekDebounceTimer);
        seekDebounceTimer = setTimeout(() => {
          if (overlay.isOpen()) {
            overlay.onSeek(e.target.currentTime);
          }
        }, 500);
      }
    },
    true
  );

  // Auto-open on pause (if setting is enabled by user)
  document.addEventListener(
    'pause',
    async (e) => {
      if (e.target && e.target.tagName === 'VIDEO') {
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
    },
    true
  );

  // Global Capture-Phase Keyboard Shortcuts (Alt+W / Option+W / Cmd+Shift+W)
  const keydownHandler = (e) => {
    // 1. Escape closes the overlay only while focus is inside it; the host
    // page keeps its normal Escape behavior when focus is elsewhere.
    if (e.key === 'Escape' && overlay.isOpen() && overlay.shadow?.activeElement) {
      e.preventDefault();
      hideOverlay();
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

      case MSG.GET_TITLE: {
        const titleInfo = detectTitle() || {};
        const detectedTitleKey = titleInfo.title || null;
        if (detectedTitleKey && detectedTitleKey !== lastDetectedTitle) {
          resetSubtitleHistory();
          lastDetectedTitle = detectedTitleKey;
        }
        const seInfo = detectSeasonAndEpisode();
        const videoInfo = getActiveVideoInfo();
        lastIdentifiedUrl = window.location.href;

        sendResponse({
          title: titleInfo.title || null,
          type: titleInfo.type || null,
          year: titleInfo.year || null,
          platform: titleInfo.platform || null,
          isNonMovieContent: !!titleInfo.isNonMovieContent,
          season: titleInfo.season ?? seInfo.season ?? null,
          episode: titleInfo.episode ?? seInfo.episode ?? null,
          videoInfo,
        });
        break;
      }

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

      case MSG.UPDATE_RESULTS:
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
        const currentTitleKey = overlay._indexTitleKey || String(overlay._title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
        if (message.titleKey && currentTitleKey && message.titleKey !== currentTitleKey) {
          sendResponse({ ok: true, ignored: true });
          break;
        }
        overlay._isIndexing = false;
        console.log(`[wos] Cast indexing complete (${message.indexed} actors). Re-scanning active frame...`);
        if (overlay.isOpen() && overlay._fullCast && overlay._fullCast.length > 0) {
          (async () => {
            if (overlay.currentView !== 'onscreen') return;

            const playerEl = getActivePlayerElement();
            if (!playerEl) {
              overlay._renderCurrentView();
              return;
            }

            const vInfo = getActiveVideoInfo();
            try {
              const faceResult = await faceEngine.analyzeFrame(
                playerEl,
                overlay._fullCast,
                vInfo?.subtitleCue,
                vInfo?.recentDialogue,
                overlay._indexTitleKey || overlay._title,
                { forceHiRes: true }
              );

              // Do not interrupt a profile or cast view if the user navigated
              // while the background scan was running.
              if (!overlay.isOpen()) return;
              if (overlay.currentView !== 'onscreen') return;

              if (faceResult?.matches && faceResult.matches.length > 0 && faceResult.mode === 'face_detected') {
                console.log('[wos] Updating overlay with newly indexed face matches:', faceResult.matches.map(m => m.name));
                overlay.setResults({
                  title: overlay._title,
                  titleKey: overlay._indexTitleKey,
                  matches: faceResult.matches,
                  mode: faceResult.mode,
                  confidence: faceResult.confidence,
                  isDrmBlocked: !!faceResult.isDrmBlocked,
                  fullCast: overlay._fullCast,
                  season: overlay._season,
                  episode: overlay._episode,
                  videoInfo: vInfo,
                  durationMs: faceResult.durationMs || null,
                  onnxReady: true,
                });
              } else {
                overlay._renderCurrentView();
              }
            } catch (err) {
              console.warn('[wos] Initial scene scan failed:', err);
            }
          })();
        }
        sendResponse({ ok: true });
        break;
      }

      default:
        break;
    }
    return true;
  };

  chrome.runtime.onMessage.addListener(messageListener);

  // Dynamic scene sync runs at a deliberately modest cadence. It keeps the
  // answer fresh without competing with video playback for every second.
  let isSceneScanning = false;
  const syncInterval = setInterval(async () => {
    if (document.visibilityState !== 'visible' || !overlay.isOpen() || overlay.currentView !== 'onscreen' || isSceneScanning) return;
    const playerEl = getActivePlayerElement();
    if (!playerEl || (playerEl.tagName === 'VIDEO' && playerEl.paused) || !overlay._fullCast || overlay._fullCast.length === 0) return;

    isSceneScanning = true;
    try {
      const vInfo = getActiveVideoInfo();
      const faceResult = await faceEngine.analyzeFrame(
        playerEl,
        overlay._fullCast,
        vInfo?.subtitleCue,
        vInfo?.recentDialogue,
        overlay._indexTitleKey || overlay._title
      );
      if (faceResult?.matches && faceResult.matches.length > 0 && faceResult.mode === 'face_detected') {
        const currentIds = (overlay._matches || []).map(m => m.id).sort().join(',');
        const newIds = faceResult.matches.map(m => m.id).sort().join(',');
        if (currentIds !== newIds) {
          console.log(`[wos] ⚡ Scene change detected (${faceResult.durationMs}ms)! Updating on-screen actors:`, faceResult.matches.map(m => m.name));
          overlay.setResults({
            title: overlay._title,
            titleKey: overlay._indexTitleKey,
            matches: faceResult.matches,
            mode: faceResult.mode,
            confidence: faceResult.confidence,
            isDrmBlocked: !!faceResult.isDrmBlocked,
            faceCount: faceResult.faceCount || 0,
            fullCast: overlay._fullCast,
            season: overlay._season,
            episode: overlay._episode,
            videoInfo: vInfo,
            durationMs: faceResult.durationMs || null,
          });
        }
      }
    } catch (err) {
      console.warn('[wos] Scene sync scan error:', err);
    } finally {
      isSceneScanning = false;
    }
  }, 2000);

  // Refresh title detection when SPA sites (YouTube, Netflix, Prime, Hotstar) switch videos/episodes
  function handlePlaybackNavigation() {
    clearTimeout(navDebounceTimer);
    navDebounceTimer = setTimeout(() => {
      const currentUrl = window.location.href;
      if (currentUrl === lastIdentifiedUrl) return;
      lastIdentifiedUrl = currentUrl;
      lastDetectedTitle = null;
      resetSubtitleHistory();

      if (overlay.isOpen()) {
        overlay.setLoading('Detecting title…');
        chrome.runtime.sendMessage({ type: MSG.REQUEST_IDENTIFY }).catch(() => {});
      } else {
        chrome.runtime.sendMessage({ type: MSG.RESET_STATE }).catch(() => {});
      }
    }, 550);
  }

  const onVideoPlaying = (e) => {
    if (e.target && e.target.tagName === 'VIDEO' && window.location.href !== lastIdentifiedUrl) {
      handlePlaybackNavigation();
    }
  };
  window.addEventListener('yt-navigate-finish', handlePlaybackNavigation);
  window.addEventListener('popstate', handlePlaybackNavigation);
  document.addEventListener('playing', onVideoPlaying, true);

  window.__wosCleanup = () => {
    clearInterval(syncInterval);
    clearTimeout(navDebounceTimer);
    try { overlay.unmount(); } catch (_) {}
    try { floatingTrigger.unmount(); } catch (_) {}
    document.querySelectorAll('wos-overlay, wos-floating-trigger').forEach((el) => {
      try { el.remove(); } catch (_) {}
    });
    window.removeEventListener('keydown', keydownHandler, true);
    window.removeEventListener('yt-navigate-finish', handlePlaybackNavigation);
    window.removeEventListener('popstate', handlePlaybackNavigation);
    document.removeEventListener('playing', onVideoPlaying, true);
    chrome.runtime.onMessage.removeListener(messageListener);
  };
})();

