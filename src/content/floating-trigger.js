/**
 * WhosOnScreen – Floating Player Trigger Button
 *
 * A discreet, high-polish floating glass pill that appears on video players:
 *  - Unobtrusive: Floats near top-left corner of video player
 *  - Auto-fades during playback when mouse is idle (2.2s)
 *  - Re-appears on mouse movement
 *  - Isolated in Shadow DOM so host page styles cannot interfere
 *  - Clicking it toggles the X-Ray overlay
 */

import { getActiveVideoElement, getElementViewportRect } from './video-tracker.js';

import { icon } from './icons.js';

export class WOSFloatingTrigger {
  constructor(onToggle) {
    this.onToggle = onToggle;
    this.host = null;
    this.shadow = null;
    this.btn = null;
    this.idleTimer = null;
    this.isVisible = false;
    this.overlayOpen = false;
    this._pointerRaf = 0;
    this._fullscreenHandler = null;
    this._pointerActivityHandler = null;
    this._qualifyingTimer = null;
  }

  mount() {
    if (this.host) return;

    this.host = document.createElement('wos-floating-trigger');
    this.host.setAttribute('popover', 'manual');
    this.host.style.cssText =
      'all: initial; position: fixed; top: 24px; right: 24px; width: max-content; height: auto; overflow: visible; margin: 0; padding: 0; border: 0; z-index: 2147483640; pointer-events: none;';
    document.documentElement.appendChild(this.host);
    this._fullscreenHandler = () => this._syncFullscreenParent();
    window.addEventListener('fullscreenchange', this._fullscreenHandler);
    this._syncFullscreenParent();

    this.shadow = this.host.attachShadow({ mode: 'closed' });

    const style = document.createElement('style');
    style.textContent = `
      :host {
        all: initial;
        color-scheme: dark;
        font-family: ui-sans-serif, -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', system-ui, sans-serif;
      }
      .wos-float-pill {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 8px 14px 8px 11px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
        border-radius: 12px;
        background: #181722ed;
        border: 1px solid #ffffff32;
        box-shadow: 0 4px 18px #0005;
        color: #fafaff;
        font-size: 12px;
        font-weight: 650;
        letter-spacing: 0.01em;
        cursor: pointer;
        user-select: none;
        transition:
          opacity 200ms ease,
          transform 200ms cubic-bezier(0.16, 1, 0.3, 1),
          background 150ms ease,
          border-color 150ms ease,
          box-shadow 150ms ease;
        opacity: 0;
        transform: translateY(-4px);
        pointer-events: none;
        will-change: transform, opacity;
      }
      .wos-float-pill.wos-visible {
        opacity: 1;
        transform: translateY(0);
        pointer-events: auto;
      }
      .wos-float-pill:hover {
        opacity: 1;
        background: #29253e;
        border-color: #85ddff;
        transform: translateY(-1px);
      }
      .wos-float-pill:active {
        transform: translateY(0);
      }
      .wos-float-pill:focus-visible {
        outline: 2px solid #85ddff;
        outline-offset: 2px;
      }
      @media (prefers-reduced-motion: reduce) {
        .wos-float-pill {
          transition: opacity 140ms ease, background 150ms ease, border-color 150ms ease;
          transform: none;
        }
      }
      .wos-float-icon {
        width: 20px;
        height: 20px;
        color: #85ddff;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .wos-float-text {
        color: #fffdf9;
      }
    `;
    this.shadow.appendChild(style);

    this.btn = document.createElement('button');
    this.btn.inert = true;
    this.btn.type = 'button';
    this.btn.className = 'wos-float-pill';
    this.btn.setAttribute('aria-label', 'Open WhosOnScreen cast');
    this.btn.title = 'Open WhosOnScreen cast (Alt+W / ⌥W)';
    this.btn.innerHTML = `
      <span class="wos-float-icon">${icon('scan', 19)}</span>
      <span class="wos-float-text">Cast</span>
    `;

    this.btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.onToggle) this.onToggle();
    });
    this.btn.addEventListener('mouseenter', () => {
      clearTimeout(this.idleTimer);
    });
    this.btn.addEventListener('mouseleave', () => {
      clearTimeout(this.idleTimer);
      this.idleTimer = setTimeout(() => {
        if (!this.overlayOpen) this.hide();
      }, 2200);
    });

    this.shadow.appendChild(this.btn);

    this._setupListeners();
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
    if (this._pointerRaf) cancelAnimationFrame(this._pointerRaf);
    if (this.idleTimer) clearTimeout(this.idleTimer);
    if (this._qualifyingTimer) clearInterval(this._qualifyingTimer);
    if (this._pointerActivityHandler) {
      window.removeEventListener('mousemove', this._pointerActivityHandler);
      window.removeEventListener('pointerdown', this._pointerActivityHandler);
      this._pointerActivityHandler = null;
    }
    if (this._fullscreenHandler) {
      window.removeEventListener('fullscreenchange', this._fullscreenHandler);
      this._fullscreenHandler = null;
    }
    this.host?.remove();
    this.host = null;
    this.shadow = null;
    this.btn = null;
  }

  _setupListeners() {
    const showAndResetTimer = () => {
      if (this.overlayOpen) return;
      this.show();

      clearTimeout(this.idleTimer);
      this.idleTimer = setTimeout(() => {
        // Fade out after 2.2s of no mouse movement
        this.hide();
      }, 2200);
    };

    const onPointerActivity = () => {
      if (this._pointerRaf || this.overlayOpen || document.hidden) return;
      if (performance.now() < this._nextActivity) return;
      this._nextActivity = performance.now() + 120;
      this._pointerRaf = requestAnimationFrame(() => {
        this._pointerRaf = 0;
        showAndResetTimer();
      });
    };

    this._pointerActivityHandler = onPointerActivity;
    window.addEventListener('mousemove', onPointerActivity, { passive: true });
    window.addEventListener('pointerdown', onPointerActivity, { passive: true });

    // Periodically check if a qualifying video is currently present and keep
    // the pill anchored as the page scrolls or the player resizes.
    this._qualifyingTimer = setInterval(() => {
      if (this.isVisible && !document.hidden) this.show();
    }, 2000);
  }

  show() {
    if (this.overlayOpen || !this.btn) return;
    const video = getActiveVideoElement();
    const bounds = video && getElementViewportRect(video);
    if (!video || !bounds || bounds.width < 280 || bounds.height < 150 ||
        bounds.bottom < 60 || bounds.top > innerHeight - 60 ||
        bounds.right < 100 || bounds.left > innerWidth - 100 ||
        (video.loop && video.muted && video.duration > 0 && video.duration < 15) ||
        !video.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) {
      if (this.isVisible) this.hide();
      return;
    }

    // Dynamically position near top-left of the active video player (Prime Video style)
    const rect = bounds;
    const isFullscreen = !!document.fullscreenElement;

    if (!isFullscreen && rect.top >= 0 && rect.left >= 0) {
      const topOffset = Math.max(16, rect.top + 16);
      const leftOffset = Math.max(20, rect.left + 20);
      this.host.style.top = `${topOffset}px`;
      this.host.style.left = `${leftOffset}px`;
      this.host.style.right = 'auto';
    } else {
      // Fullscreen or default top-left dock
      this.host.style.top = '24px';
      this.host.style.left = '28px';
      this.host.style.right = 'auto';
    }

    this.btn.inert = false;
    this.isVisible = true;
    try { this.host.showPopover?.(); } catch (_) {}
    this.btn.classList.add('wos-visible');
  }

  hide() {
    if (!this.btn) return;
    this.btn.inert = true;
    this.isVisible = false;
    try { this.host.hidePopover?.(); } catch (_) {}
    this.btn.classList.remove('wos-visible');
  }

  setOverlayOpen(isOpen) {
    this.overlayOpen = isOpen;
    if (isOpen) {
      this.hide();
    } else {
      // Show pill briefly to re-confirm trigger availability
      this.show();
      clearTimeout(this.idleTimer);
      this.idleTimer = setTimeout(() => this.hide(), 2500);
    }
  }
}
