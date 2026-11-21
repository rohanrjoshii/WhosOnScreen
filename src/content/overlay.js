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
      'all: initial; position: fixed; top: 0; left: 0; width: 0; height: 0; margin: 0; padding: 0; border: 0; z-index: 2147483647; pointer-events: none;';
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
    try { this.host?.hidePopover?.(); } catch (_) {}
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
    try { this.host.showPopover?.(); } catch (_) {}
    this.state = 'loading';
    this._renderLoading();
    this._startNowPlayingPolling();
    requestAnimationFrame(() => this.closeBtn?.focus({ preventScroll: true }));
  }

  hide() {
    if (!this.panel) return;
    const wasVisible = this.isOpen();
    this.panel.classList.remove('wos-visible');
    try { this.host.hidePopover?.(); } catch (_) {}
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
      this._title = data.title || data.detectedTitle || '';
      this._indexTitleKey = data.titleKey || this._normalizeTitleKey(this._title);
      this._season = data.season || null;
      this._episode = data.episode || null;
      this._needsManualSearch = data.needsManualSearch || false;
      this._isNonMovieContent = data.isNonMovieContent || false;
      this._needsApiKey = !!data.needsApiKey;
      this._isDrmBlocked = !!data.isDrmBlocked;
      this._popularSuggestions = data.popularSuggestions || [];
      this._durationMs = data.durationMs || null;
      this._mode = data.mode || null;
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

    titleWrap.append(this.titleText, this.searchToggleBtn);
    titleWrap.addEventListener('click', () => this._toggleSearchBar());
    header.append(titleWrap, closeBtn);

    // Inline Search Bar (hidden by default)
    this.searchBar = document.createElement('div');
    this.searchBar.className = 'wos-search-bar';
    this.searchBar.style.display = 'none';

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

    this.searchBar.append(this.searchInput, searchSubmit);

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
      setTimeout(() => {
        this.searchInput.focus();
        this.searchInput.select();
      }, 50);
    }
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

      if (this._durationMs) {
        const badge = document.createElement('span');
        badge.className = 'wos-timing-badge';
        badge.innerHTML = `<span class="wos-timing-bolt">⚡</span> ${this._durationMs}ms`;
        badge.title = `Identified in ${this._durationMs} milliseconds`;
        sectionTitle.appendChild(badge);
      } else if (this._mode === 'face_detected' || (list && list.some(m => m.matchType === 'face_match'))) {
        const badge = document.createElement('span');
        badge.className = 'wos-timing-badge';
        badge.innerHTML = `<span class="wos-timing-bolt">⚡</span> Live Match`;
        sectionTitle.appendChild(badge);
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

      credits.slice(0, 9).forEach((item) => {
        const card = document.createElement('div');
        card.className = 'wos-film-card';
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.title = `Search "${item.title}" on TMDB`;
        card.addEventListener('click', () => {
          window.open(`https://www.themoviedb.org/search?query=${encodeURIComponent(item.title)}`, '_blank', 'noopener,noreferrer');
        });

        // Poster image or modern fallback poster card
        const posterWrap = document.createElement('div');
        posterWrap.className = 'wos-film-poster-wrap';

        if (item.posterUrl) {
          const poster = document.createElement('img');
          poster.className = 'wos-film-poster';
          poster.src = item.posterUrl;
          poster.alt = item.title;
          poster.loading = 'lazy';
          poster.onerror = () => {
            posterWrap.innerHTML = `
              <div class="wos-film-poster-placeholder">
                <span class="wos-film-icon">🎬</span>
                <span class="wos-film-poster-text">${this._escapeHtml(item.title.slice(0, 15))}</span>
              </div>
            `;
          };
          posterWrap.appendChild(poster);
        } else {
          posterWrap.innerHTML = `
            <div class="wos-film-poster-placeholder">
              <span class="wos-film-icon">🎬</span>
              <span class="wos-film-poster-text">${this._escapeHtml(item.title.slice(0, 15))}</span>
            </div>
          `;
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
        info.innerHTML = `
          <div class="wos-film-title" title="${this._escapeHtml(item.title)}">${this._escapeHtml(item.title)}</div>
          <div class="wos-film-sub">${item.year ? item.year : ''}${item.role && item.role !== 'Cast' && item.role !== 'Notable Work' ? ` • ${this._escapeHtml(item.role)}` : ''}</div>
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
    tmdbLink.innerHTML = `<span class="wos-link-icon">🎬</span><span>TMDB Profile ↗</span>`;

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
    imdbLink.innerHTML = `<span class="wos-link-icon">⭐</span><span>IMDb ↗</span>`;

    linksRow.append(imdbLink, tmdbLink);
    container.appendChild(linksRow);

    this.content.appendChild(container);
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
        const errorMsg = response?.error && response.error.includes('toolbar')
          ? 'Click toolbar icon'
          : response?.error || 'No song found';
        btn.innerHTML = `<span class="wos-music-icon">♫</span><span>${this._escapeHtml(errorMsg.slice(0, 24))}</span>`;
        if (response?.error) btn.title = response.error;
        setTimeout(() => {
          btn._wosIdentifying = false;
          btn.disabled = false;
          btn.title = '';
          btn.innerHTML = `<span class="wos-music-icon">♫</span><span>What song is this?</span>`;
        }, 3500);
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
      <p class="wos-prompt-sub">Search to load cast & detect on-screen actors:</p>
    `;

    const inputRow = document.createElement('div');
    inputRow.className = 'wos-prompt-input-row';

    const input = document.createElement('input');
    input.className = 'wos-search-input';
    input.type = 'search';
    input.placeholder = 'e.g. Oppenheimer, Panchayat, Inception…';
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
    this.content.appendChild(card);
    setTimeout(() => input.focus(), 60);
  }

  _handleSearchSubmit(titleParam) {
    const query = (typeof titleParam === 'string' ? titleParam : this.searchInput?.value || '').trim();
    if (!query) return;

    this._needsManualSearch = false;
    this._toggleSearchBar(false);
    this.setLoading(query);

    chrome.runtime.sendMessage(
      { type: MSG.SEARCH_TITLE, title: query },
      (res) => {
        if (res?.ok && res.data) {
          this.setResults({
            title: res.data.title,
            titleKey: res.data.titleKey,
            matches: res.data.matches,
            fullCast: res.data.fullCast,
            needsApiKey: res.data.needsApiKey,
          });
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
