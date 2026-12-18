/**
 * WhosOnScreen – Service Worker
 *
 * Pipeline:
 *  1. User clicks icon / presses hotkey
 *  2. Inject content script into current tab (if not already there)
 *  3. Show overlay (loading state)
 *  4. Detect title from page (DOM, URL, meta)
 *  5. Fetch cast from TMDB
 *  6. Trigger ONNX cast indexing in offscreen document
 *  7. Send results to overlay with on-screen actors as primary view
 */

import { MSG } from '../shared/messages.js';
import { TMDBClient } from './tmdb-client.js';
import { matchCastInDialogue } from '../shared/character-matcher.js';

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

// ─── State Management ────────────────────────────────────────────────────────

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

// ─── Offscreen Document Management ───────────────────────────────────────────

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

  // The service worker can restart while the offscreen document remains alive,
  // so check the real context every time instead of trusting only a local flag.
  try {
    const contexts = await chrome.runtime.getContexts({
      contextTypes: ['OFFSCREEN_DOCUMENT'],
      documentUrls: [url],
    });
    if (contexts.length > 0) {
      return;
    }
  } catch (_) {
    // Older Chrome versions may not expose documentUrls; creation below is
    // still safe because calls are serialized.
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

/**
 * Index cast embeddings in the offscreen document.
 * Fire-and-forget: the offscreen doc will cache results.
 */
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

// ─── Main Click Trigger ──────────────────────────────────────────────────────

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

  // If already open, toggle it off
  if (state === 'displaying') {
    try {
      await chrome.tabs.sendMessage(tab.id, { type: MSG.HIDE_OVERLAY });
    } catch (_) { }
    await setState(tab.id, 'idle');
    return;
  }

  // Debounce rapid double-clicks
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

// ─── Pipeline Execution ──────────────────────────────────────────────────────

async function runPipeline(tab, preloadedTitleInfo = null) {
  let titleResponse = preloadedTitleInfo;

  // When invoked from content script, title info is already included — skip 3 IPC hops.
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

  // Prime offscreen WASM + ONNX models concurrently with TMDB metadata lookup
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

  // Fallback for non-movie YouTube content, unknown sites, local files, or unidentified titles:
  // Instead of guessing an obscure movie, prompt with clean universal search & suggestions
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

  // Compute the same gallery key for lookup, indexing and scan requests.
  const titleKey = makeTitleKey(
    castData?.title || detectedTitle,
    castData,
    titleResponse?.season,
    titleResponse?.episode
  );

  // Accurate matching for actors who appear and speak in this scene:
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

  // 6. Update overlay with results (default view is on-screen)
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
  // A warm gallery can notify immediately. Deliver the title key first.
  triggerCastIndexing(titleKey, fullCast, tab.id);
}

// ─── Content Script Injection ────────────────────────────────────────────────

// Automatically re-inject into all open web tabs whenever extension is installed, updated, or reloaded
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
    // Ping failed, inject script
  }

  await chrome.scripting.executeScript({
    target: { tabId },
    files: ['content.js'],
  });

  await new Promise((resolve) => setTimeout(resolve, 100));
}

// ─── Runtime Message Handlers ────────────────────────────────────────────────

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

    // Keep the message channel open until the durable overlay result has been
    // delivered. This prevents MV3 suspension from leaving a tab in loading.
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

        // Trigger indexing for the searched title too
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

  // Forward ONNX recognition requests only when no offscreen document existed
  // when the content script broadcast the message. If one already exists it
  // has received the original message directly; forwarding again would run
  // inference twice.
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

  // Fallback visible tab capture when video canvas is tainted by CORS/DRM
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

  // When offscreen document finishes indexing cast headshots, notify the tab
  // that requested the index rather than whichever tab happens to be active.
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

  // ─── Song Identification (Audio Fingerprinting via AcoustID) ────────────────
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

        // 1. Obtain streamId for tab audio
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

        // 2. Delegate recording and AcoustID querying to the offscreen document.
        //    No user API token needed — AcoustID is free.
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
