import overlayStyles from './overlay.css';
import { MSG } from '../shared/messages.js';
import { detectNowPlaying } from './now-playing.js';
import { musicCache } from '../shared/music-cache.js';
import { getActiveVideoElement } from './video-tracker.js';

import { icon } from './icons.js';

export class WOSOverlay {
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

  // ─── Lifecycle ─────────────────────────────────────────────────────────────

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

  // ─── State Transitions ────────────────────────────────────────────────────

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

    // Default to top billed if no matches yet full cast is available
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

    // Keyboard focus trap + Backspace/Alt+Left back-navigation inside panel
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

  // ─── View Switching ───────────────────────────────────────────────────────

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

    // 1. Headshot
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

    // 2. Info: Name + Character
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

    // 3. Trailing Status Pill + Chevron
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

  // ─── Detailed Profile View ────────────────────────────────────────────────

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

    // Back button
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

    // Hero: Large Photo + Name + Role + Clean Single Meta Line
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

    // Clean, minimalist metadata line: e.g. "38 yrs • Mumbai, India" or "Born 1985 • Mumbai, India"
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

    // Biography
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

    // Famous Movies & Series filmography credits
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

        // Poster image or warm minimal fallback poster card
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

        // Media type & rating badges over poster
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

    // External links (TMDB & IMDb) — accurately linked to prevent Lisa Simpson / random IDs
    const linksRow = document.createElement('div');
    linksRow.className = 'wos-detail-links';

    const actorName = person.name || 'Actor';
    const actorQuery = encodeURIComponent(actorName);

    // Only link directly by ID if verified real TMDB ID (> 10000).
    // Otherwise link to TMDB person search so clicking TMDB opens the real actor and their real famous movies/series!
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

  // ─── Quiet Music Row (Prime X-Ray style: compact single line) ─────────────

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

    // Quiet trigger to identify track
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

  // ─── Manual Search / Title Identification ─────────────────────────────────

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

  // ─── Helpers & Placeholders ───────────────────────────────────────────────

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
