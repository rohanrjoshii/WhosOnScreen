/**
 * WhosOnScreen – Overlay Component (Prime Video X-Ray Inspired)
 *
 * Strict Design:
 *  - One primary list: "IN THIS SCENE"
 *  - Strong name hierarchy (actor name bold white, character quiet)
 *  - Almost zero badges in main view (no TOP BILLED, no CHILD ACTOR, no LED/confidence bars)
 *  - Detail view opens only when clicking an actor
 *  - Full cast accessible via quiet "Full Cast →" link
 *  - Dark, flat, calm, lots of breathing room
 *  - Quiet optional music row
 *  - Footer: just brand + shortcut
 */

import overlayStyles from './overlay.css';
import { MSG } from '../shared/messages.js';
import { detectNowPlaying } from './now-playing.js';
import { musicCache } from '../shared/music-cache.js';
import { getActiveVideoElement } from './video-tracker.js';

const CLOSE_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
const SEARCH_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`;
const SETTINGS_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1Z"/></svg>`;

export class WOSOverlay {
  constructor() {
    this.host = null;
    this.shadow = null;
    this.panel = null;
    this.content = null;
    this.closeBtn = null;
    this.searchToggleBtn = null;
    this.titleText = null;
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

    this._matches = [];
    this._fullCast = [];
    this._title = '';
    this._season = null;
    this._episode = null;
    this._selectedPerson = null;
    this._personDetails = null;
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
      'position: fixed; top: 0; left: 0; width: 0; height: 0; margin: 0; padding: 0; border: 0; z-index: 2147483647; pointer-events: none;';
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
      } catch (_) {
        if (this.host.parentNode !== document.documentElement) {
          document.documentElement.appendChild(this.host);
        }
      }
    }
  }

  unmount() {
    try { this.host?.hidePopover?.(); } catch (_) { }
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

  show() {
    if (!this.panel) this.mount();
    if (!this.isOpen()) {
      this._previouslyFocused = document.activeElement;
    }
    this.panel.inert = false;
    this.panel.setAttribute('aria-hidden', 'false');
    this.panel.classList.add('wos-visible');
    try { this.host.showPopover?.(); } catch (_) { }
    this.state = 'loading';
    this._renderLoading();
    this._startNowPlayingPolling();
    requestAnimationFrame(() => this.closeBtn?.focus({ preventScroll: true }));
  }

  hide() {
    if (!this.panel) return;
    const wasVisible = this.isOpen();
    this.panel.classList.remove('wos-visible');
    try { this.host.hidePopover?.(); } catch (_) { }
    this.panel.setAttribute('aria-hidden', 'true');
    this.panel.inert = true;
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
    this.state = 'loading';
    this.content?.setAttribute('aria-busy', 'true');
    if (title && this.titleText) {
      this.titleText.textContent = title;
    }
    this._renderLoading();
  }

  updateVideoTime(videoInfo) {
    if (!videoInfo) return;
    this._videoTime = videoInfo;
  }

  setResults(data, fullCast, title) {
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      this._matches = Array.isArray(data.matches) ? data.matches : [];
      this._fullCast = Array.isArray(data.fullCast) ? data.fullCast : [];
      this._detectedTitle = data.detectedTitle || '';
      this._title = data.title || data.detectedTitle || '';
      this._indexTitleKey = data.titleKey || this._normalizeTitleKey(this._title);
      this._season = data.season || null;
      this._episode = data.episode || null;
      this._needsManualSearch = data.needsManualSearch || false;
      this._isNonMovieContent = data.isNonMovieContent || false;
      this._needsApiKey = !!data.needsApiKey;
      this._isDrmBlocked = !!data.isDrmBlocked;
      this._popularSuggestions = data.popularSuggestions || [];
      this._alternates = Array.isArray(data.alternates) ? data.alternates : [];
      this._durationMs = data.durationMs || null;
      this._mode = data.mode || null;
      this._isIndexing = data.onnxReady === false && this._fullCast.length > 0;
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

    if (this.titleText) {
      this.titleText.textContent = this._title || (this._needsManualSearch ? "Who's On Screen" : "X-Ray");
      this.titleText.title = this._title || '';
    }

    this.state = 'results';
    this.currentView = 'onscreen';
    this.previousListView = 'onscreen';
    this._selectedPerson = null;
    this._personDetails = null;

    this.content?.setAttribute('aria-busy', 'false');
    this._renderCurrentView();
  }

  setError(message) {
    this.state = 'error';
    if (this.titleText) this.titleText.textContent = "Who's On Screen";
    this.content?.setAttribute('aria-busy', 'false');
    this._renderError(message);
  }

  // ─── Build Panel Structure ────────────────────────────────────────────────

  _buildPanel() {
    const panel = document.createElement('div');
    panel.className = 'wos-panel';
    panel.tabIndex = -1;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'false');
    panel.setAttribute('aria-label', "Who's On Screen X-Ray");
    panel.setAttribute('aria-hidden', 'true');
    panel.inert = true;

    // Header: [ Title               ✕ ]
    const header = document.createElement('div');
    header.className = 'wos-header';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'wos-header-title-wrap';

    this.titleText = document.createElement('span');
    this.titleText.className = 'wos-title-text';
    this.titleText.textContent = "Who's On Screen";

    this.searchToggleBtn = document.createElement('button');
    this.searchToggleBtn.type = 'button';
    this.searchToggleBtn.className = 'wos-search-toggle';
    this.searchToggleBtn.setAttribute('aria-label', 'Search or change title');
    this.searchToggleBtn.title = 'Change title';
    this.searchToggleBtn.innerHTML = SEARCH_SVG;
    this.searchToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this._toggleSearchBar();
    });

    titleWrap.append(this.titleText, this.searchToggleBtn);
    titleWrap.addEventListener('click', () => this._toggleSearchBar());

    const headerActions = document.createElement('div');
    headerActions.className = 'wos-header-actions';

    const settingsBtn = document.createElement('button');
    settingsBtn.type = 'button';
    settingsBtn.className = 'wos-close-btn wos-settings-btn';
    settingsBtn.setAttribute('aria-label', 'Extension settings');
    settingsBtn.title = 'Settings (TMDB Key & Auto-Pause)';
    settingsBtn.innerHTML = SETTINGS_SVG;
    settingsBtn.addEventListener('click', () => {
      chrome.runtime.sendMessage({ type: MSG.OPEN_SETTINGS }).catch(() => { });
    });

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'wos-close-btn';
    closeBtn.setAttribute('aria-label', 'Close');
    closeBtn.title = 'Close';
    closeBtn.innerHTML = CLOSE_SVG;
    this.closeBtn = closeBtn;
    closeBtn.addEventListener('click', () => {
      this.hide();
      chrome.runtime.sendMessage({ type: MSG.HIDE_OVERLAY });
    });

    headerActions.append(settingsBtn, closeBtn);
    header.append(titleWrap, headerActions);

    // Inline Search Bar (hidden by default)
    this.searchBar = document.createElement('div');
    this.searchBar.className = 'wos-search-bar';
    this.searchBar.style.display = 'none';

    const searchRow = document.createElement('div');
    searchRow.className = 'wos-search-row';

    this.searchInput = document.createElement('input');
    this.searchInput.className = 'wos-search-input';
    this.searchInput.type = 'search';
    this.searchInput.setAttribute('aria-label', 'Search movie or show title');
    this.searchInput.placeholder = 'Search movie or show…';
    this.searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this._handleSearchSubmit();
      if (e.key === 'Escape') this._toggleSearchBar(false);
    });

    const searchSubmit = document.createElement('button');
    searchSubmit.type = 'button';
    searchSubmit.className = 'wos-search-submit';
    searchSubmit.textContent = 'Find';
    searchSubmit.addEventListener('click', () => this._handleSearchSubmit());

    searchRow.append(this.searchInput, searchSubmit);

    this.alternatesRow = document.createElement('div');
    this.alternatesRow.className = 'wos-alternates-row';
    this.alternatesRow.style.display = 'none';

    this.searchBar.append(searchRow, this.alternatesRow);

    // Scrollable Content Container
    this.content = document.createElement('div');
    this.content.className = 'wos-content';
    this.content.setAttribute('aria-live', 'polite');
    this.content.setAttribute('aria-busy', 'false');

    // Quiet Minimal Footer: just brand + shortcut
    const footer = document.createElement('div');
    footer.className = 'wos-footer';

    const platform = navigator.userAgentData?.platform || navigator.platform || '';
    const isMac = platform.toLowerCase().includes('mac');

    footer.innerHTML = `
      <span class="wos-footer-brand">WhosOnScreen</span>
      <span class="wos-footer-dot">•</span>
      <span class="wos-footer-shortcut">${isMac ? '⌥W' : 'Alt+W'}</span>
    `;

    panel.append(header, this.searchBar, this.content, footer);

    // Keyboard focus trap inside panel
    panel.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab') return;
      const focusable = Array.from(
        panel.querySelectorAll('button:not([disabled]), input, a[href]')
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
    const shouldShow = typeof forceState === 'boolean'
      ? forceState
      : this.searchBar.style.display === 'none';

    this.searchBar.style.display = shouldShow ? 'flex' : 'none';
    if (shouldShow) {
      this.searchInput.value = this._title || '';
      this._renderAlternatePills();
      setTimeout(() => {
        this.searchInput.focus();
        this.searchInput.select();
      }, 50);
    }
  }

  _renderAlternatePills() {
    if (!this.alternatesRow) return;
    this.alternatesRow.innerHTML = '';
    const alts = Array.isArray(this._alternates) ? this._alternates.slice(0, 3) : [];
    if (alts.length === 0) {
      this.alternatesRow.style.display = 'none';
      return;
    }
    const label = document.createElement('span');
    label.className = 'wos-alternates-label';
    label.textContent = 'Switch:';
    this.alternatesRow.appendChild(label);

    alts.forEach((alt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'wos-alt-pill';
      const suffix = [alt.type === 'tv' ? 'TV' : 'Film', alt.year].filter(Boolean).join(' · ');
      btn.textContent = suffix ? `${alt.title} (${suffix})` : alt.title;
      btn.addEventListener('click', () => {
        this._handleSearchSubmit(alt.title, alt.id, alt.type);
      });
      this.alternatesRow.appendChild(btn);
    });
    this.alternatesRow.style.display = 'flex';
  }

  // ─── View Switching ───────────────────────────────────────────────────────

  _switchView(view) {
    this.currentView = view;
    if (view !== 'detail') {
      this.previousListView = view;
    }
    this._renderCurrentView();
  }

  // ─── Render Views ─────────────────────────────────────────────────────────

  _renderCurrentView() {
    this.content.innerHTML = '';
    this.content?.setAttribute('aria-busy', 'false');

    // 1. Detail View
    if (this.currentView === 'detail' && this._selectedPerson) {
      this._renderActorDetail(this._selectedPerson);
      return;
    }

    // 2. Manual Search / Unidentified Title View
    if (this._needsManualSearch || (this._matches.length === 0 && this._fullCast.length === 0)) {
      this._renderManualSearchCard();
      const musicRow = this._buildQuietMusicRow();
      if (musicRow) this.content.appendChild(musicRow);
      return;
    }

    // 3. Primary "IN THIS SCENE" View
    if (this.currentView === 'onscreen') {
      let list = this._matches && this._matches.length > 0 ? this._matches : [];

      if (list.length === 0 && this._fullCast.length > 0) {
        list = this._fullCast.slice(0, 3);
      }

      if (list.length === 0) {
        this._renderEmptyOnScreen();
        const musicRow = this._buildQuietMusicRow();
        if (musicRow) this.content.appendChild(musicRow);
        return;
      }

      const listWrapper = document.createElement('div');
      listWrapper.className = 'wos-list-container';

      const sectionTitle = document.createElement('div');
      sectionTitle.className = 'wos-section-title';

      const titleSpan = document.createElement('span');
      titleSpan.className = 'wos-section-title-text';
      titleSpan.textContent = 'IN THIS SCENE';
      sectionTitle.appendChild(titleSpan);

      const sectionActions = document.createElement('div');
      sectionActions.className = 'wos-section-actions';

      if (this._durationMs) {
        const badge = document.createElement('span');
        badge.className = 'wos-timing-badge';
        badge.innerHTML = `<span class="wos-timing-bolt">⚡</span> ${this._durationMs}ms`;
        badge.title = `Identified in ${this._durationMs} milliseconds`;
        sectionActions.appendChild(badge);
      } else if (this._mode === 'face_detected' || (list && list.some(m => m.matchType === 'face_match'))) {
        const badge = document.createElement('span');
        badge.className = 'wos-timing-badge';
        badge.innerHTML = `<span class="wos-timing-bolt">⚡</span> Live Match`;
        sectionActions.appendChild(badge);
      } else if (this._isIndexing) {
        const badge = document.createElement('span');
        badge.className = 'wos-timing-badge';
        badge.innerHTML = `<span class="wos-timing-bolt">⚡</span> Indexing…`;
        badge.title = 'Preparing local face matching for this cast';
        sectionActions.appendChild(badge);
      }

      if (typeof this.onRescan === 'function') {
        const rescanBtn = document.createElement('button');
        rescanBtn.type = 'button';
        rescanBtn.className = 'wos-rescan-btn';
        rescanBtn.title = 'Re-scan current video frame';
        rescanBtn.setAttribute('aria-label', 'Re-scan current video frame');
        rescanBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>`;
        rescanBtn.addEventListener('click', () => this.onRescan?.());
        sectionActions.appendChild(rescanBtn);
      }

      if (sectionActions.childElementCount > 0) {
        sectionTitle.appendChild(sectionActions);
      }

      listWrapper.appendChild(sectionTitle);

      const cardsContainer = document.createElement('div');
      cardsContainer.className = 'wos-cards-list';
      list.forEach((person, i) => {
        cardsContainer.appendChild(this._createCard(person, i));
      });
      listWrapper.appendChild(cardsContainer);

      // Full Cast Link at bottom of on-screen list
      if (this._fullCast.length > 0) {
        const fullCastRow = document.createElement('div');
        fullCastRow.className = 'wos-fullcast-row';

        const fullCastBtn = document.createElement('button');
        fullCastBtn.type = 'button';
        fullCastBtn.className = 'wos-fullcast-link';
        fullCastBtn.innerHTML = `<span>Full Cast (${this._fullCast.length})</span> <span class="wos-arrow">→</span>`;
        fullCastBtn.addEventListener('click', () => {
          this._switchView('fullcast');
        });

        fullCastRow.appendChild(fullCastBtn);
        listWrapper.appendChild(fullCastRow);
      }

      this.content.appendChild(listWrapper);

      const musicRow = this._buildQuietMusicRow();
      if (musicRow) this.content.appendChild(musicRow);
      return;
    }

    // 4. "FULL CAST" View
    if (this.currentView === 'fullcast') {
      if (this._fullCast.length === 0) {
        this._renderEmpty();
        return;
      }

      const listWrapper = document.createElement('div');
      listWrapper.className = 'wos-list-container';

      const backRow = document.createElement('div');
      backRow.className = 'wos-back-row';

      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'wos-back-link';
      backBtn.innerHTML = `<span>← In This Scene</span>`;
      backBtn.addEventListener('click', () => {
        this._switchView('onscreen');
      });
      backRow.appendChild(backBtn);
      listWrapper.appendChild(backRow);

      const sectionTitle = document.createElement('div');
      sectionTitle.className = 'wos-section-title';
      sectionTitle.textContent = `ALL CAST (${this._fullCast.length})`;
      listWrapper.appendChild(sectionTitle);

      const cardsContainer = document.createElement('div');
      cardsContainer.className = 'wos-cards-list';
      this._fullCast.forEach((person, i) => {
        cardsContainer.appendChild(this._createCard(person, i));
      });
      listWrapper.appendChild(cardsContainer);

      this.content.appendChild(listWrapper);

      const musicRow = this._buildQuietMusicRow();
      if (musicRow) this.content.appendChild(musicRow);
    }
  }

  // ─── Actor Card (Prime X-Ray Style with Match Badges & Arrow) ───────────

  _createCard(person, index) {
    const card = document.createElement('div');
    card.className = 'wos-card';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `${person.name || 'Actor'}${person.character ? ` as ${person.character}` : ''}`);
    card.title = `View ${person.name || 'actor'}'s profile & notable works`;
    card.addEventListener('click', () => this._openActorDetail(person));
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
      img.src = person.profileUrl;
      img.alt = person.name || 'Actor';
      img.loading = 'lazy';
      img.onerror = () => img.replaceWith(this._createPhotoPlaceholder(person.name));
      photoWrap.appendChild(img);
    } else {
      photoWrap.appendChild(this._createPhotoPlaceholder(person.name));
    }
    card.appendChild(photoWrap);

    // 2. Info: Name + Character + Optional Live Match Pill
    const info = document.createElement('div');
    info.className = 'wos-info';

    const nameRow = document.createElement('div');
    nameRow.className = 'wos-actor-name-row';

    const name = document.createElement('div');
    name.className = 'wos-actor-name';
    name.textContent = person.name || 'Unknown';
    nameRow.appendChild(name);

    if (person.matchLabel && person.matchLabel !== 'Top Billed') {
      const tag = document.createElement('span');
      const isLive = person.matchLabel === 'On Screen' || person.matchLabel === 'Speaking';
      tag.className = `wos-match-pill ${isLive ? 'wos-match-pill-live' : ''}`;
      tag.textContent = person.matchLabel;
      nameRow.appendChild(tag);
    }
    info.appendChild(nameRow);

    if (person.character) {
      const character = document.createElement('div');
      character.className = 'wos-character-name';
      character.textContent = `as ${person.character}`;
      info.appendChild(character);
    }

    card.appendChild(info);

    // Minimal right arrow
    const arrow = document.createElement('div');
    arrow.className = 'wos-card-arrow';
    arrow.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`;
    card.appendChild(arrow);

    card.style.setProperty('--wos-i', index);
    return card;
  }

  // ─── Detailed Profile View ────────────────────────────────────────────────

  _openActorDetail(person) {
    this._selectedPerson = person;
    this.currentView = 'detail';
    this.content.innerHTML = '';
    this._renderActorDetail(person);

    chrome.runtime.sendMessage(
      {
        type: MSG.GET_PERSON_DETAILS,
        personId: person.id,
        personName: person.name,
      },
      (res) => {
        if (res?.ok && res.details && this._selectedPerson?.id === person.id) {
          if (res.details.birthday) person.birthday = res.details.birthday;
          if (res.details.age !== undefined && res.details.age !== null) person.age = res.details.age;
          if (res.details.deathday) person.deathday = res.details.deathday;
          this._personDetails = res.details;
          this._renderActorDetail(person, res.details);
        }
      }
    );
  }

  _renderActorDetail(person, details = this._personDetails) {
    this.content.innerHTML = '';

    const container = document.createElement('div');
    container.className = 'wos-detail-view';

    // Back button
    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'wos-detail-back-btn';
    const backTarget = this.previousListView === 'onscreen' ? 'In This Scene' : 'Full Cast';
    backBtn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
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

    // Hero quick subtitle shown before async details arrive
    const bday = details?.birthday || person.birthday;
    const dday = details?.deathday || person.deathday;
    const age = details?.age ?? person.age ?? this._calculateAge(bday, dday);
    const heightInfo = this._formatHeight(details?.heightCm ?? person.heightCm ?? null);

    let cleanPlace = null;
    if (details?.placeOfBirth) {
      const parts = details.placeOfBirth.split(',').map((p) => p.trim()).filter(Boolean);
      cleanPlace = parts.length > 2 ? `${parts[0]}, ${parts[parts.length - 1]}` : details.placeOfBirth;
    }

    hero.appendChild(heroInfo);
    container.appendChild(hero);

    // ─── Vital Stats Grid (Age · Height · Origin · Credits) ──────────────────
    const stats = details?.stats || null;
    const vitals = [];
    if (age !== null && age !== undefined) {
      vitals.push({
        label: 'Age',
        value: `${age} yrs`,
        sub: bday ? this._formatDate(bday) : null,
      });
    } else if (bday) {
      vitals.push({
        label: 'Born',
        value: String(bday).slice(0, 4),
        sub: this._formatDate(bday),
      });
    }
    if (heightInfo) {
      vitals.push({
        label: 'Height',
        value: heightInfo.imperial,
        sub: heightInfo.metric,
      });
    } else if (!details) {
      vitals.push({
        label: 'Height',
        value: 'Checking…',
        sub: 'Wikipedia · Wikidata',
      });
    }
    if (cleanPlace) {
      vitals.push({
        label: 'Origin',
        value: cleanPlace.split(',')[0].trim(),
        sub: cleanPlace.includes(',') ? cleanPlace.split(',').slice(1).join(',').trim() : null,
      });
    } else if (details?.knownForDepartment && details.knownForDepartment !== 'Acting') {
      vitals.push({
        label: 'Craft',
        value: details.knownForDepartment,
        sub: null,
      });
    }
    if (stats?.totalCredits) {
      vitals.push({
        label: 'Credits',
        value: `${stats.totalCredits}`,
        sub: stats.firstYear && stats.latestYear
          ? (stats.firstYear === stats.latestYear ? `${stats.firstYear}` : `${stats.firstYear} – ${stats.latestYear}`)
          : 'Film & TV',
      });
    }

    if (vitals.length > 0) {
      const vitalsGrid = document.createElement('div');
      vitalsGrid.className = 'wos-vitals-grid';
      vitals.slice(0, 4).forEach((item) => {
        const card = document.createElement('div');
        card.className = 'wos-vital-tile';
        card.innerHTML = `
          <div class="wos-vital-label">${this._escapeHtml(item.label)}</div>
          <div class="wos-vital-value">${this._escapeHtml(item.value)}</div>
          ${item.sub ? `<div class="wos-vital-sub">${this._escapeHtml(item.sub)}</div>` : ''}
        `;
        vitalsGrid.appendChild(card);
      });
      container.appendChild(vitalsGrid);
    }

    // ─── Career Mix & Activity Infographic ────────────────────────────────────
    if (stats && stats.totalCredits > 0) {
      container.appendChild(this._buildCareerInfographic(stats));
    }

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

      const filmList = document.createElement('div');
      filmList.className = 'wos-film-list';

      const filmPlaceholderSvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m10 9 5 3-5 3V9Z"/></svg>`;

      credits.slice(0, 6).forEach((item) => {
        const row = document.createElement('div');
        row.className = 'wos-film-row';
        row.setAttribute('role', 'button');
        row.setAttribute('tabindex', '0');
        row.title = `Search "${item.title}" on TMDB`;
        const openWork = () => {
          window.open(`https://www.themoviedb.org/search?query=${encodeURIComponent(item.title)}`, '_blank', 'noopener,noreferrer');
        };
        row.addEventListener('click', openWork);
        row.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openWork();
          }
        });

        const thumbWrap = document.createElement('div');
        thumbWrap.className = 'wos-film-thumb-wrap';

        if (item.posterUrl) {
          const poster = document.createElement('img');
          poster.className = 'wos-film-poster';
          poster.src = item.posterUrl;
          poster.alt = item.title;
          poster.loading = 'lazy';
          poster.onerror = () => {
            thumbWrap.innerHTML = `<div class="wos-film-thumb-placeholder">${filmPlaceholderSvg}</div>`;
          };
          thumbWrap.appendChild(poster);
        } else {
          thumbWrap.innerHTML = `<div class="wos-film-thumb-placeholder">${filmPlaceholderSvg}</div>`;
        }

        const info = document.createElement('div');
        info.className = 'wos-film-info';
        const kindLabel = item.mediaType === 'tv' ? 'Series' : item.mediaType === 'movie' ? 'Film' : '';
        const roleLabel = item.role && item.role !== 'Cast' && item.role !== 'Notable Work' ? item.role : '';
        const subParts = [item.year, kindLabel, roleLabel].filter(Boolean);

        info.innerHTML = `
          <div class="wos-film-title">${this._escapeHtml(item.title)}</div>
          ${subParts.length > 0 ? `<div class="wos-film-sub">${this._escapeHtml(subParts.join(' · '))}</div>` : ''}
        `;

        row.append(thumbWrap, info);

        if (item.rating) {
          const ratingWrap = document.createElement('div');
          ratingWrap.className = 'wos-film-rating';
          const pct = Math.max(10, Math.min(100, Math.round((Number(item.rating) / 10) * 100)));
          ratingWrap.innerHTML = `
            <span class="wos-film-rating-val">★ ${item.rating}</span>
            <span class="wos-film-rating-bar"><span class="wos-film-rating-fill" style="width:${pct}%"></span></span>
          `;
          row.appendChild(ratingWrap);
        }

        filmList.appendChild(row);
      });

      filmSection.appendChild(filmList);
      container.appendChild(filmSection);
    }

    // External links (TMDB & IMDb) — accurately linked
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
    tmdbLink.textContent = 'TMDB Profile ↗';

    const validImdbId = details?.imdbId && /^nm\d+$/.test(details.imdbId)
      ? details.imdbId
      : null;

    const imdbLink = document.createElement('a');
    imdbLink.className = 'wos-detail-link wos-imdb-link';
    imdbLink.href = validImdbId
      ? `https://www.imdb.com/name/${validImdbId}`
      : `https://www.imdb.com/find/?q=${actorQuery}&s=nm`;
    imdbLink.target = '_blank';
    imdbLink.rel = 'noopener noreferrer';
    imdbLink.title = `View ${actorName} on IMDb`;
    imdbLink.textContent = 'IMDb ↗';

    linksRow.append(imdbLink, tmdbLink);
    container.appendChild(linksRow);

    this.content.appendChild(container);
  }

  _formatHeight(heightCm) {
    const cm = Number(heightCm);
    if (!Number.isFinite(cm) || cm < 100 || cm > 240) return null;
    const totalInches = Math.round(cm / 2.54);
    const feet = Math.floor(totalInches / 12);
    const inches = totalInches % 12;
    return {
      imperial: `${feet}'${inches}"`,
      metric: `${Math.round(cm)} cm`,
    };
  }

  _buildCareerInfographic(stats) {
    const card = document.createElement('div');
    card.className = 'wos-career-card';

    const header = document.createElement('div');
    header.className = 'wos-career-header';
    header.innerHTML = `
      <span class="wos-detail-section-title">Career Snapshot</span>
      ${stats.avgRating ? `<span class="wos-career-avg">★ ${stats.avgRating} avg</span>` : ''}
    `;
    card.appendChild(header);

    // Split bar: Films vs Series
    const splitTrack = document.createElement('div');
    splitTrack.className = 'wos-split-track';
    splitTrack.innerHTML = `
      ${stats.moviePct > 0 ? `<div class="wos-split-film" style="width:${stats.moviePct}%"></div>` : ''}
      ${stats.tvPct > 0 ? `<div class="wos-split-tv" style="width:${stats.tvPct}%"></div>` : ''}
    `;

    const legend = document.createElement('div');
    legend.className = 'wos-split-legend';
    legend.innerHTML = `
      <span class="wos-legend-item"><span class="wos-dot wos-dot-film"></span>${stats.movieCount} Films (${stats.moviePct}%)</span>
      <span class="wos-legend-item"><span class="wos-dot wos-dot-tv"></span>${stats.tvCount} Series (${stats.tvPct}%)</span>
    `;
    card.append(splitTrack, legend);

    // Minimalist SVG activity timeline bars
    if (Array.isArray(stats.timeline) && stats.timeline.length >= 2) {
      const timelineWrap = document.createElement('div');
      timelineWrap.className = 'wos-timeline-wrap';

      const w = 280;
      const h = 30;
      const gap = 6;
      const count = stats.timeline.length;
      const barW = (w - gap * (count - 1)) / count;
      const peakIdx = stats.timeline.reduce((best, b, idx, arr) => (b.count > arr[best].count ? idx : best), 0);

      const barsSvg = stats.timeline
        .map((bucket, i) => {
          const barH = bucket.count === 0 ? 3 : Math.max(5, Math.round((bucket.pct / 100) * (h - 2)));
          const x = Math.round(i * (barW + gap));
          const y = h - barH;
          const fill = i === peakIdx ? '#38bdf8' : bucket.count > 0 ? 'rgba(129, 140, 248, 0.52)' : 'rgba(255, 255, 255, 0.08)';
          return `<rect x="${x}" y="${y}" width="${Math.floor(barW)}" height="${barH}" rx="2.5" fill="${fill}"><title>${this._escapeHtml(bucket.label)}: ${bucket.count} credit${bucket.count === 1 ? '' : 's'}</title></rect>`;
        })
        .join('');

      timelineWrap.innerHTML = `
        <svg class="wos-timeline-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${barsSvg}</svg>
        <div class="wos-timeline-axis">
          <span>${stats.firstYear}</span>
          <span class="wos-timeline-peak">Peak ${this._escapeHtml(stats.timeline[peakIdx].label)}</span>
          <span>${stats.latestYear}</span>
        </div>
      `;
      card.appendChild(timelineWrap);
    }

    if (Array.isArray(stats.topGenres) && stats.topGenres.length > 0) {
      const genresRow = document.createElement('div');
      genresRow.className = 'wos-genre-pills';
      stats.topGenres.forEach((genre) => {
        const pill = document.createElement('span');
        pill.className = 'wos-genre-pill';
        pill.textContent = genre;
        genresRow.appendChild(pill);
      });
      card.appendChild(genresRow);
    }

    return card;
  }

  // ─── Quiet Music Row (Prime X-Ray style: compact single line) ─────────────

  _buildQuietMusicRow() {
    const row = document.createElement('div');
    row.className = 'wos-quiet-music-row';

    if (this._lastNowPlaying && this._lastNowPlaying.title) {
      const info = this._lastNowPlaying;
      row.innerHTML = `
        <span class="wos-music-icon">♫</span>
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
      <span class="wos-music-icon">♫</span>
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
    if (!this.panel || !this.isOpen()) return;

    const video = getActiveVideoElement();
    const currentTime = video?.currentTime;

    if (this._title && typeof currentTime === 'number') {
      const cached = await musicCache.getSongAtTime(this._title, currentTime);
      if (cached) {
        if (!this._lastNowPlaying || this._lastNowPlaying.title !== cached.title) {
          this._lastNowPlaying = cached;
          this._renderCurrentView();
        }
        return;
      }
    }

    const info = detectNowPlaying();
    if (!info) {
      if (this._lastNowPlaying) {
        this._lastNowPlaying = null;
        this._renderCurrentView();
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
    this._renderCurrentView();
  }

  async onSeek(currentTime) {
    if (!this.panel || !this.isOpen()) return;
    if (this._title && typeof currentTime === 'number') {
      const cached = await musicCache.getSongAtTime(this._title, currentTime);
      if (cached) {
        this._lastNowPlaying = cached;
        this._renderCurrentView();
        return;
      }
    }
    this._pollNowPlaying();
  }

  async _identifySong(btn) {
    if (btn._wosIdentifying) return;

    btn._wosIdentifying = true;
    btn.disabled = true;
    btn.innerHTML = `<span class="wos-music-icon">♫</span><span>Listening…</span>`;

    try {
      const response = await new Promise((resolve) => {
        chrome.runtime.sendMessage({ type: MSG.IDENTIFY_SONG }, (res) => resolve(res));
      });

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
        this._renderCurrentView();
      } else {
        btn.innerHTML = `<span class="wos-music-icon">♫</span><span>No song found</span>`;
        const errorMsg = response?.error && (response.error.includes('toolbar') || response.error.includes('activeTab'))
          ? 'Click toolbar icon once'
          : response?.error || 'No song found';
        btn.innerHTML = `<span class="wos-music-icon">♫</span><span>${this._escapeHtml(errorMsg.slice(0, 24))}</span>`;
        if (response?.error) btn.title = response.error;
        setTimeout(() => {
          btn._wosIdentifying = false;
          btn.disabled = false;
          btn.title = '';
          btn.innerHTML = `<span class="wos-music-icon">♫</span><span>What song is this?</span>`;
        }, 3000);
      }
    } catch (_) {
      btn.innerHTML = `<span class="wos-music-icon">♫</span><span>Couldn't identify</span>`;
      setTimeout(() => {
        btn._wosIdentifying = false;
        btn.disabled = false;
        btn.innerHTML = `<span class="wos-music-icon">♫</span><span>What song is this?</span>`;
      }, 3000);
    }
  }

  // ─── Manual Search / Title Identification ─────────────────────────────────

  _renderManualSearchCard() {
    this.content.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'wos-search-prompt-card';

    card.innerHTML = `
      <div class="wos-prompt-title">Identify Movie or Show</div>
      <p class="wos-prompt-sub">${this._needsApiKey
        ? 'No automatic match found. Search below or add a free TMDB API key in extension Settings for full catalog coverage:'
        : 'Search to load cast & detect on-screen actors:'
      }</p>
    `;

    const inputRow = document.createElement('div');
    inputRow.className = 'wos-prompt-input-row';

    const input = document.createElement('input');
    input.className = 'wos-search-input';
    input.type = 'search';
    input.placeholder = 'e.g. Oppenheimer, Panchayat, Inception…';
    if (this._detectedTitle && !this._isNonMovieContent) {
      input.value = this._detectedTitle;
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

    // Popular suggestions pills
    const suggestions = this._popularSuggestions && this._popularSuggestions.length > 0
      ? this._popularSuggestions
      : ['Oppenheimer', 'Inception', 'The Night Manager', 'Panchayat', 'Stranger Things', 'Shōgun'];

    const pillsWrap = document.createElement('div');
    pillsWrap.className = 'wos-pills-wrap';

    suggestions.forEach((title) => {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'wos-pill';
      pill.textContent = title;
      pill.addEventListener('click', () => {
        input.value = title;
        this._handleSearchSubmit(title);
      });
      pillsWrap.appendChild(pill);
    });

    card.appendChild(pillsWrap);

    if (this._needsApiKey) {
      const settingsLink = document.createElement('button');
      settingsLink.type = 'button';
      settingsLink.className = 'wos-fullcast-link';
      settingsLink.style.marginTop = '8px';
      settingsLink.innerHTML = `<span>Open Settings (TMDB Key)</span> <span class="wos-arrow">→</span>`;
      settingsLink.addEventListener('click', () => {
        chrome.runtime.sendMessage({ type: MSG.OPEN_SETTINGS }).catch(() => { });
      });
      card.appendChild(settingsLink);
    }

    this.content.appendChild(card);
    setTimeout(() => input.focus(), 60);
  }

  _handleSearchSubmit(titleParam, tmdbId = null, mediaType = null) {
    const query = (typeof titleParam === 'string' ? titleParam : this.searchInput?.value || '').trim();
    if (!query) return;

    this._needsManualSearch = false;
    this._toggleSearchBar(false);
    this.setLoading(query);

    chrome.runtime.sendMessage(
      { type: MSG.SEARCH_TITLE, title: query, tmdbId, mediaType },
      (res) => {
        if (res?.ok && res.data) {
          this.setResults({
            title: res.data.title,
            titleKey: res.data.titleKey,
            matches: res.data.matches,
            fullCast: res.data.fullCast,
            alternates: res.data.alternates || [],
            needsApiKey: res.data.needsApiKey,
          });
          requestAnimationFrame(() => this.onRescan?.());
        } else {
          this.setError(this._friendlyError(res?.error || `No matches found for "${query}".`));
        }
      }
    );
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

  _renderEmptyOnScreen() {
    this.content.innerHTML = '';
    const empty = document.createElement('div');
    empty.className = 'wos-empty';
    empty.innerHTML = `
      <div class="wos-empty-title">No Faces in Current Shot</div>
      <p class="wos-empty-sub">Showing scene leads or view all cast members:</p>
    `;

    if (this._fullCast.length > 0) {
      const fullCastBtn = document.createElement('button');
      fullCastBtn.type = 'button';
      fullCastBtn.className = 'wos-fullcast-link';
      fullCastBtn.style.marginTop = '12px';
      fullCastBtn.innerHTML = `<span>Full Cast (${this._fullCast.length})</span> <span class="wos-arrow">→</span>`;
      fullCastBtn.addEventListener('click', () => this._switchView('fullcast'));
      empty.appendChild(fullCastBtn);
    }

    this.content.appendChild(empty);
  }

  _renderEmpty() {
    this.content.innerHTML = '';
    const empty = document.createElement('div');
    empty.className = 'wos-empty';
    empty.innerHTML = `
      <div class="wos-empty-title">No Cast Found</div>
      <p class="wos-empty-sub">Search for a title using the search icon above.</p>
    `;
    this.content.appendChild(empty);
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
    el.textContent = (name || '?')[0].toUpperCase();
    return el;
  }

  _normalizeTitleKey(title) {
    return String(title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  }

  _friendlyError(message) {
    const text = String(message || '');
    if (/TMDB HTTP 401|unauthori[sz]ed|api key/i.test(text)) {
      return 'TMDB API token needed. Open Settings to configure.';
    }
    if (/HTTP 429|rate limit/i.test(text)) {
      return 'Rate limit reached. Please wait a moment.';
    }
    return text || 'Something went wrong.';
  }

  _formatDate(isoDate) {
    if (!isoDate) return '';
    try {
      const [yearStr, monthStr, dayStr] = isoDate.split('-');
      const year = Number(yearStr);
      const month = Number(monthStr);
      const day = Number(dayStr);
      if (!year || !month || !day) return isoDate;
      const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      const monthName = months[month - 1];
      if (!monthName) return isoDate;
      return `${monthName} ${day}, ${year}`;
    } catch (_) {
      return isoDate;
    }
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
