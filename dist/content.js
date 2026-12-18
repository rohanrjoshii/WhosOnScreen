(()=>{var S={PING:"wos:ping",GET_TITLE:"wos:get-title",SHOW_OVERLAY:"wos:show-overlay",HIDE_OVERLAY:"wos:hide-overlay",UPDATE_RESULTS:"wos:update-results",SEARCH_TITLE:"wos:search-title",SAVE_API_KEY:"wos:save-api-key",RESET_STATE:"wos:reset-state",GET_PERSON_DETAILS:"wos:get-person-details",CAST_INDEXED:"wos:cast-indexed",CAPTURE_VISIBLE_VIDEO:"wos:capture-visible-video",OPEN_SETTINGS:"wos:open-settings",TITLE_DETECTED:"wos:title-detected",REQUEST_IDENTIFY:"wos:request-identify",IDENTIFY_SONG:"wos:identify-song",START_CAPTURE:"wos:start-capture",STOP_CAPTURE:"wos:stop-capture",COMPUTE_EMBEDDINGS:"wos:compute-embeddings",MATCH_FACES:"wos:match-faces",RECORD_AND_IDENTIFY_SONG:"wos:record-and-identify-song",CLEAR_CAST_CACHE:"wos:clear-cast-cache",INDEX_CAST:"wos:index-cast",INDEX_CAST_DONE:"wos:index-cast-done",RECOGNIZE_FACES:"wos:recognize-faces",RECOGNIZE_RESULT:"wos:recognize-result",FRAME_CAPTURED:"wos:frame-captured",CAPTURE_ERROR:"wos:capture-error",FACES_DETECTED:"wos:faces-detected",EMBEDDINGS_READY:"wos:embeddings-ready",MATCH_RESULTS:"wos:match-results"};var ae=`/* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
   WhosOnScreen \u2013 Prime Video X-Ray Native Player Drawer
   
   True Prime X-Ray Experience:
   - Docks to the LEFT of the player / screen, full-height, flush to edge
   - Deep cinematic black glass with edge fade (no floating extension bubbles)
   - One primary list: "IN THIS SCENE"
   - Spacious actor rows: photo + bold white name + quiet character
   - Zero badge spam
   - Detail view only when clicked
   \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */

:host {
  all: initial;
  --wos-bg:                 rgba(8, 10, 15, 0.96);
  --wos-surface-hover:      rgba(255, 255, 255, 0.06);
  --wos-border:             rgba(255, 255, 255, 0.09);
  --wos-border-subtle:      rgba(255, 255, 255, 0.05);
  --wos-text-primary:       #f8fafc;
  --wos-text-secondary:     rgba(248, 250, 252, 0.64);
  --wos-text-muted:         rgba(248, 250, 252, 0.42);
  --wos-font:               -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --wos-panel-width:        380px;

  color-scheme: dark;
  font-family: var(--wos-font);
  color: var(--wos-text-primary);
  font-size: 13px;
  line-height: 1.5;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

*, *::before, *::after {
  box-sizing: border-box;
}

/* \u2500\u2500\u2500 Drawer Container (Left-edge docked like native Prime Video X-Ray) \u2500\u2500\u2500 */

.wos-panel {
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: var(--wos-panel-width);
  max-width: 90vw;
  z-index: 2147483647;

  display: flex;
  flex-direction: column;
  font-family: var(--wos-font);
  color: var(--wos-text-primary);
  font-size: 13px;
  line-height: 1.5;

  background: linear-gradient(90deg, rgba(8, 10, 15, 0.98) 0%, rgba(8, 10, 15, 0.95) 85%, rgba(8, 10, 15, 0.90) 100%);
  backdrop-filter: blur(32px) saturate(180%);
  -webkit-backdrop-filter: blur(32px) saturate(180%);
  border: none;
  border-right: 1px solid var(--wos-border);
  border-radius: 0;
  box-shadow:
    24px 0 64px rgba(0, 0, 0, 0.75),
    4px 0 16px rgba(0, 0, 0, 0.4);
  overflow: hidden;

  transform: translateX(-100%);
  opacity: 0;
  visibility: hidden;
  transition:
    transform 280ms cubic-bezier(0.16, 1, 0.3, 1),
    opacity 200ms ease,
    visibility 0s linear 280ms;
  pointer-events: none;
}

.wos-panel.wos-visible {
  transform: translateX(0);
  opacity: 1;
  visibility: visible;
  transition-delay: 0s;
  pointer-events: auto;
}

/* \u2500\u2500\u2500 Header: [ Title                    \u2715 ] \u2500\u2500\u2500 */

.wos-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22px 24px 18px;
  border-bottom: 1px solid var(--wos-border);
  flex-shrink: 0;
  background: transparent;
}

.wos-header-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
  cursor: pointer;
  padding: 2px 4px 2px 0;
}

.wos-header-title-wrap:hover .wos-search-toggle {
  opacity: 0.9;
}

.wos-title-text {
  font-size: 17px;
  font-weight: 700;
  color: var(--wos-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  letter-spacing: -0.015em;
}

.wos-search-toggle {
  background: transparent;
  border: none;
  padding: 4px;
  color: rgba(248, 250, 252, 0.56);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  opacity: 0.78;
  transition: opacity 150ms ease, color 150ms ease, background 150ms ease;
  flex-shrink: 0;
}

.wos-search-toggle:hover {
  opacity: 1;
  color: var(--wos-text-primary);
  background: var(--wos-surface-hover);
}

.wos-header-actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.wos-close-btn {
  width: 30px;
  height: 30px;
  border: none;
  background: transparent;
  border-radius: 8px;
  color: rgba(248, 250, 252, 0.58);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 150ms ease, color 150ms ease;
  flex-shrink: 0;
}

.wos-close-btn:hover {
  background: var(--wos-surface-hover);
  color: var(--wos-text-primary);
}

/* \u2500\u2500\u2500 Inline Search Bar \u2500\u2500\u2500 */

.wos-search-bar {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 24px;
  background: rgba(0, 0, 0, 0.4);
  border-bottom: 1px solid var(--wos-border);
}

.wos-search-row {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
}

.wos-alternates-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.wos-alternates-label {
  font-size: 11px;
  color: var(--wos-text-muted);
  margin-right: 2px;
}

.wos-alt-pill {
  padding: 3px 9px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--wos-border);
  color: var(--wos-text-secondary);
  font-family: var(--wos-font);
  font-size: 11px;
  cursor: pointer;
  transition: background 150ms ease, color 150ms ease, border-color 150ms ease;
}

.wos-alt-pill:hover {
  background: rgba(255, 255, 255, 0.12);
  color: var(--wos-text-primary);
  border-color: rgba(255, 255, 255, 0.25);
}

.wos-search-input {
  flex: 1;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--wos-border);
  border-radius: 8px;
  padding: 8px 14px;
  font-family: var(--wos-font);
  font-size: 13px;
  color: var(--wos-text-primary);
  outline: none;
  transition: border-color 150ms ease, background 150ms ease;
}

.wos-search-input:focus {
  border-color: rgba(255, 255, 255, 0.3);
  background: rgba(255, 255, 255, 0.08);
}

.wos-search-input::placeholder {
  color: var(--wos-text-muted);
}

.wos-search-submit {
  padding: 8px 16px;
  border: 1px solid var(--wos-border);
  background: rgba(255, 255, 255, 0.08);
  color: var(--wos-text-primary);
  font-family: var(--wos-font);
  font-size: 12px;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  transition: background 150ms ease;
}

.wos-search-submit:hover {
  background: rgba(255, 255, 255, 0.15);
}

/* \u2500\u2500\u2500 Scrollable Content Area \u2500\u2500\u2500 */

.wos-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px 20px 28px;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.1) transparent;
}

.wos-content::-webkit-scrollbar {
  width: 4px;
}

.wos-content::-webkit-scrollbar-track {
  background: transparent;
}

.wos-content::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
}

/* \u2500\u2500\u2500 Section Title: IN THIS SCENE \u2500\u2500\u2500 */

.wos-section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--wos-text-muted);
  margin-bottom: 14px;
  padding: 0 8px;
  position: relative;
}

.wos-section-title-text {
  display: flex;
  align-items: center;
  gap: 8px;
}

.wos-section-title-text::before {
  content: '';
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #38bdf8;
  box-shadow: 0 0 8px #38bdf8;
}

.wos-section-actions {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.wos-rescan-btn {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.04);
  color: var(--wos-text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
  transition: background 150ms ease, color 150ms ease, border-color 150ms ease, transform 200ms ease;
}

.wos-rescan-btn:hover {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.22);
  color: var(--wos-text-primary);
  transform: rotate(45deg);
}

.wos-timing-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 7px;
  border-radius: 10px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.03em;
  color: #38bdf8;
  background: rgba(56, 189, 248, 0.12);
  border: 1px solid rgba(56, 189, 248, 0.25);
  text-transform: none;
  animation: wosPulseTiming 2.5s infinite ease-in-out;
}

@keyframes wosPulseTiming {
  0%, 100% { opacity: 0.85; }
  50% { opacity: 1; box-shadow: 0 0 8px rgba(56, 189, 248, 0.35); }
}

.wos-timing-bolt {
  font-size: 10px;
}

/* \u2500\u2500\u2500 Cards List \u2500\u2500\u2500 */

.wos-cards-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* \u2500\u2500\u2500 Flat Actor Row (Prime X-Ray Style) \u2500\u2500\u2500 */

.wos-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 10px 12px;
  border-radius: 10px;
  background: transparent;
  border: 1px solid transparent;
  cursor: pointer;
  font-family: var(--wos-font);
  color: var(--wos-text-primary);
  text-align: left;
  width: 100%;
  box-sizing: border-box;
  transition: all 180ms cubic-bezier(0.16, 1, 0.3, 1);
  position: relative;
  animation: wosFadeInUp 240ms cubic-bezier(0.16, 1, 0.3, 1) backwards;
  animation-delay: calc(var(--wos-i, 0) * 45ms);
}

@keyframes wosFadeInUp {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.wos-card:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
  transform: translateX(3px);
}

.wos-card:hover .wos-photo {
  border-color: rgba(255, 255, 255, 0.35);
  box-shadow: 0 0 12px rgba(255, 255, 255, 0.15);
}

.wos-card:hover .wos-card-arrow {
  opacity: 0.85;
  transform: translateX(2px);
}

.wos-card:active {
  background: rgba(255, 255, 255, 0.08);
}

.wos-actor-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.wos-match-pill {
  font-size: 9.5px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.08);
  color: var(--wos-text-secondary);
  border: 1px solid rgba(255, 255, 255, 0.1);
  letter-spacing: 0.02em;
}

.wos-match-pill-live {
  background: rgba(56, 189, 248, 0.15);
  color: #7dd3fc;
  border-color: rgba(56, 189, 248, 0.3);
}

.wos-card-arrow {
  margin-left: auto;
  color: var(--wos-text-muted);
  opacity: 0.25;
  transition: all 180ms ease;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

/* \u2500\u2500\u2500 Headshot \u2500\u2500\u2500 */

.wos-photo-wrap {
  flex-shrink: 0;
}

.wos-photo {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid rgba(255, 255, 255, 0.15);
  display: block;
  background: rgba(255, 255, 255, 0.04);
}

.wos-photo-placeholder {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.7);
  font-weight: 600;
  font-size: 18px;
}

/* \u2500\u2500\u2500 Name & Character Hierarchy \u2500\u2500\u2500 */

.wos-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.wos-actor-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--wos-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  letter-spacing: -0.01em;
  line-height: 1.25;
}

.wos-character-name {
  font-size: 13px;
  font-weight: 400;
  color: var(--wos-text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
  margin-top: 3px;
}

.wos-dob {
  font-size: 11.5px;
  font-weight: 400;
  color: var(--wos-text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
  margin-top: 3px;
  letter-spacing: 0.01em;
}

/* \u2500\u2500\u2500 Full Cast Link \u2500\u2500\u2500 */

.wos-fullcast-row {
  margin-top: 18px;
  padding-top: 14px;
  padding-left: 8px;
  border-top: 1px solid var(--wos-border-subtle);
}

.wos-fullcast-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: transparent;
  border: none;
  color: var(--wos-text-secondary);
  font-family: var(--wos-font);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  padding: 4px 0;
  transition: color 150ms ease;
}

.wos-fullcast-link:hover {
  color: var(--wos-text-primary);
}

.wos-fullcast-link .wos-arrow {
  transition: transform 150ms ease;
}

.wos-fullcast-link:hover .wos-arrow {
  transform: translateX(3px);
}

/* \u2500\u2500\u2500 Back link in Full Cast view \u2500\u2500\u2500 */

.wos-back-row {
  margin-bottom: 16px;
  padding-left: 8px;
}

.wos-back-link {
  background: transparent;
  border: none;
  color: var(--wos-text-muted);
  font-family: var(--wos-font);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  padding: 2px 0;
  transition: color 150ms ease;
}

.wos-back-link:hover {
  color: var(--wos-text-primary);
}

/* \u2500\u2500\u2500 Quiet Music Row \u2500\u2500\u2500 */

.wos-quiet-music-row {
  margin-top: 24px;
  padding-top: 14px;
  padding-left: 8px;
  border-top: 1px solid var(--wos-border-subtle);
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--wos-text-muted);
  font-size: 12.5px;
}

.wos-music-icon {
  font-size: 14px;
  opacity: 0.6;
}

.wos-music-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--wos-text-secondary);
}

.wos-music-text strong {
  color: var(--wos-text-primary);
  font-weight: 600;
}

.wos-quiet-music-btn {
  background: transparent;
  border: none;
  color: var(--wos-text-muted);
  font-family: var(--wos-font);
  font-size: 12.5px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 0;
  transition: color 150ms ease;
}

.wos-quiet-music-btn:hover {
  color: var(--wos-text-secondary);
}

/* \u2500\u2500\u2500 Minimal Footer \u2500\u2500\u2500 */

.wos-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 24px;
  border-top: 1px solid var(--wos-border);
  background: transparent;
  font-size: 11px;
  color: var(--wos-text-muted);
  flex-shrink: 0;
}

.wos-footer-brand {
  font-weight: 500;
}

.wos-footer-dot {
  opacity: 0.4;
}

.wos-footer-shortcut {
  opacity: 0.6;
}

/* \u2500\u2500\u2500 Detail View \u2500\u2500\u2500 */

.wos-detail-view {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 2px 4px 16px;
  animation: wosFadeInUp 200ms cubic-bezier(0.16, 1, 0.3, 1);
}

.wos-detail-back-btn {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--wos-text-secondary);
  font-family: var(--wos-font);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  padding: 4px 6px 4px 0;
  transition: color 150ms ease, transform 150ms ease;
}

.wos-detail-back-btn:hover {
  color: var(--wos-text-primary);
  transform: translateX(-2px);
}

.wos-detail-hero {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 2px 0;
}

.wos-detail-photo {
  width: 72px;
  height: 72px;
  border-radius: 14px;
  object-fit: cover;
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.45);
  flex-shrink: 0;
}

.wos-detail-photo-placeholder {
  width: 72px;
  height: 72px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.85);
  font-weight: 600;
  font-size: 24px;
  flex-shrink: 0;
}

.wos-detail-hero-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.wos-detail-name {
  font-size: 19px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--wos-text-primary);
  margin: 0;
  line-height: 1.24;
}

.wos-detail-role {
  font-size: 13px;
  color: var(--wos-text-secondary);
  margin-top: 3px;
  font-weight: 400;
}

.wos-detail-submeta {
  font-size: 11.5px;
  font-weight: 400;
  color: var(--wos-text-muted);
  margin-top: 5px;
}

/* \u2500\u2500\u2500 Vital Stats Tiles \u2500\u2500\u2500 */

.wos-vitals-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.wos-vital-tile {
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.07);
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.wos-vital-label {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--wos-text-muted);
}

.wos-vital-value {
  font-size: 15px;
  font-weight: 600;
  color: var(--wos-text-primary);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

.wos-vital-sub {
  font-size: 11px;
  color: var(--wos-text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* \u2500\u2500\u2500 Career Snapshot Infographic \u2500\u2500\u2500 */

.wos-career-card {
  padding: 12px 14px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.07);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wos-career-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.wos-career-avg {
  font-size: 11.5px;
  font-weight: 600;
  color: rgba(251, 191, 36, 0.9);
  font-variant-numeric: tabular-nums;
}

.wos-split-track {
  display: flex;
  height: 6px;
  width: 100%;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.06);
  gap: 2px;
}

.wos-split-film {
  height: 100%;
  background: linear-gradient(90deg, #38bdf8, #0ea5e9);
  border-radius: 999px;
}

.wos-split-tv {
  height: 100%;
  background: linear-gradient(90deg, #818cf8, #6366f1);
  border-radius: 999px;
}

.wos-split-legend {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  color: var(--wos-text-secondary);
  font-variant-numeric: tabular-nums;
}

.wos-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.wos-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  display: inline-block;
}

.wos-dot-film {
  background: #38bdf8;
}

.wos-dot-tv {
  background: #818cf8;
}

.wos-timeline-wrap {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding-top: 6px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.wos-timeline-svg {
  width: 100%;
  height: 30px;
  display: block;
}

.wos-timeline-axis {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 10.5px;
  color: var(--wos-text-muted);
  font-variant-numeric: tabular-nums;
}

.wos-timeline-peak {
  color: #7dd3fc;
  font-weight: 500;
}

.wos-genre-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-top: 6px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.wos-genre-pill {
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 500;
  color: var(--wos-text-secondary);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.07);
}

.wos-detail-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wos-detail-section-title {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--wos-text-muted);
}

.wos-detail-bio {
  font-size: 13px;
  line-height: 1.62;
  color: rgba(248, 250, 252, 0.78);
  margin: 0;
}

.wos-detail-bio.clamped {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.wos-bio-more-btn {
  align-self: flex-start;
  background: transparent;
  border: none;
  color: #7dd3fc;
  font-family: var(--wos-font);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  padding: 0;
  margin-top: 2px;
  transition: opacity 150ms ease;
}

.wos-bio-more-btn:hover {
  opacity: 0.8;
  text-decoration: underline;
}

/* Filmography credits (clean single-column list \u2014 zero clipping or badge clutter) */
.wos-film-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.wos-film-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 7px 8px;
  border-radius: 10px;
  cursor: pointer;
  min-width: 0;
  transition: background 150ms ease;
}

.wos-film-row:hover {
  background: rgba(255, 255, 255, 0.06);
}

.wos-film-row:focus-visible {
  outline: 2px solid rgba(125, 211, 252, 0.7);
  outline-offset: 1px;
}

.wos-film-thumb-wrap {
  width: 36px;
  height: 52px;
  border-radius: 6px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  flex-shrink: 0;
}

.wos-film-poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.wos-film-thumb-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.04);
  color: var(--wos-text-muted);
}

.wos-film-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.wos-film-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--wos-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

.wos-film-sub {
  font-size: 11.5px;
  color: var(--wos-text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

.wos-film-rating {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 3px;
  padding-left: 6px;
}

.wos-film-rating-val {
  font-size: 11.5px;
  font-weight: 500;
  color: rgba(251, 191, 36, 0.88);
  font-variant-numeric: tabular-nums;
}

.wos-film-rating-bar {
  width: 34px;
  height: 2.5px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  overflow: hidden;
}

.wos-film-rating-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, rgba(251, 191, 36, 0.6), #fbbf24);
}

/* External links */
.wos-detail-links {
  display: flex;
  gap: 10px;
  padding-top: 14px;
  border-top: 1px solid var(--wos-border-subtle);
}

.wos-detail-link {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  border-radius: 8px;
  font-family: var(--wos-font);
  font-size: 12px;
  font-weight: 500;
  text-decoration: none;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.09);
  color: var(--wos-text-secondary);
  transition: background 150ms ease, color 150ms ease, border-color 150ms ease;
}

.wos-detail-link:hover {
  background: rgba(255, 255, 255, 0.09);
  border-color: rgba(255, 255, 255, 0.18);
  color: var(--wos-text-primary);
}

/* \u2500\u2500\u2500 Search Prompt / Unidentified View \u2500\u2500\u2500 */

.wos-search-prompt-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px 6px;
}

.wos-prompt-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--wos-text-primary);
}

.wos-prompt-sub {
  font-size: 13px;
  color: var(--wos-text-secondary);
  margin: 0;
}

.wos-prompt-input-row {
  display: flex;
  gap: 10px;
  margin-top: 6px;
}

.wos-pills-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.wos-pill {
  padding: 6px 12px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--wos-border);
  color: var(--wos-text-secondary);
  font-family: var(--wos-font);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 150ms ease;
}

.wos-pill:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--wos-text-primary);
  border-color: rgba(255, 255, 255, 0.2);
}

/* \u2500\u2500\u2500 Skeletons & Empties \u2500\u2500\u2500 */

.wos-skeleton {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 10px;
}

.wos-skeleton-photo {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.04) 25%, rgba(255, 255, 255, 0.09) 50%, rgba(255, 255, 255, 0.04) 75%);
  background-size: 200% 100%;
  animation: wosShimmer 1.6s infinite linear;
}

.wos-skeleton-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wos-skeleton-name {
  width: 130px;
  height: 14px;
  border-radius: 4px;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.05) 25%, rgba(255, 255, 255, 0.1) 50%, rgba(255, 255, 255, 0.05) 75%);
  background-size: 200% 100%;
  animation: wosShimmer 1.6s infinite linear;
}

.wos-skeleton-char {
  width: 90px;
  height: 11px;
  border-radius: 4px;
  background: linear-gradient(90deg, rgba(255, 255, 255, 0.03) 25%, rgba(255, 255, 255, 0.07) 50%, rgba(255, 255, 255, 0.03) 75%);
  background-size: 200% 100%;
  animation: wosShimmer 1.6s infinite linear;
}

@keyframes wosShimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.wos-empty {
  padding: 32px 12px;
  text-align: center;
}

.wos-empty-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--wos-text-primary);
  margin-bottom: 6px;
}

.wos-empty-sub {
  font-size: 13px;
  color: var(--wos-text-secondary);
  margin: 0;
}
`;function re(){try{let e=_e();if(e)return e}catch(e){console.warn("[wos:now-playing] MediaSession error:",e)}let i=[ke,Ce,Se,Ee,Te,Me,Ae,Ne];for(let e of i)try{let t=e();if(t&&t.title)return t}catch{}try{let e=Ie();if(e)return e}catch{}return null}function _e(){if(!navigator.mediaSession)return null;let i=location.hostname;if(!["music.youtube.com","open.spotify.com","music.apple.com","soundcloud.com","music.amazon","tidal.com","deezer.com"].some(a=>i===a||i.endsWith(`.${a}`))&&document.querySelector("video"))return null;let t=navigator.mediaSession.metadata;if(!t||!t.title)return null;let n=null;t.artwork&&t.artwork.length>0&&(n=[...t.artwork].sort((c,l)=>{let r=parseInt(c.sizes?.split("x")[0])||0;return(parseInt(l.sizes?.split("x")[0])||0)-r})[0]?.src||null);let s=!0;navigator.mediaSession.playbackState==="paused"?s=!1:navigator.mediaSession.playbackState==="none"&&(s=[...document.querySelectorAll("audio, video")].some(c=>!c.paused&&c.currentTime>0));let o="media-session";return i.includes("music.youtube.com")?o="youtube-music":i.includes("youtube.com")?o="youtube":i.includes("spotify.com")?o="spotify":i.includes("music.apple.com")?o="apple-music":i.includes("soundcloud.com")?o="soundcloud":i.includes("music.amazon")?o="amazon-music":i.includes("tidal.com")?o="tidal":i.includes("deezer.com")&&(o="deezer"),{title:t.title.trim(),artist:(t.artist||"Unknown Artist").trim(),album:t.album?t.album.trim():null,artworkUrl:n,source:o,isPlaying:s}}function ke(){if(!location.hostname.includes("music.youtube.com"))return null;let i=document.querySelector("ytmusic-player-bar .title.ytmusic-player-bar, .content-info-wrapper .title"),e=document.querySelector("ytmusic-player-bar .byline.ytmusic-player-bar a, .content-info-wrapper .byline a, ytmusic-player-bar .subtitle .byline a"),t=document.querySelector("ytmusic-player-bar .image img, ytmusic-player-bar img.image"),n=i?.textContent?.trim();if(!n)return null;let s=document.querySelector("video");return{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"youtube-music",isPlaying:s?!s.paused:!0}}function Ce(){if(!location.hostname.includes("youtube.com")||location.hostname.includes("music.youtube.com"))return null;let i=document.querySelectorAll("#info-rows ytd-info-row-renderer, ytd-video-description-music-section-renderer ytd-info-row-renderer"),e=null,t=null;if(i.forEach(m=>{let g=(m.querySelector("#title")?.textContent?.trim()||m.querySelector(".ytd-info-row-renderer:first-child")?.textContent?.trim()||"").toLowerCase(),u=m.querySelector("#default-metadata yt-formatted-string")?.textContent?.trim()||m.querySelector("#default-metadata a")?.textContent?.trim()||"";(g==="song"||g.includes("song"))&&u&&(e=u),(g==="artist"||g.includes("artist"))&&u&&(t=u)}),e){let m=document.querySelector("video");return{title:e,artist:t||"Unknown Artist",album:null,artworkUrl:null,source:"youtube",isPlaying:m?!m.paused:!0}}if(!((document.querySelector('meta[itemprop="genre"]')?.content?.toLowerCase()||"")==="music"))return null;let a=document.querySelector("h1.ytd-watch-metadata yt-formatted-string, #title h1 yt-formatted-string, #info-contents h1")?.textContent?.trim(),c=document.querySelector("#owner #channel-name yt-formatted-string a, ytd-video-owner-renderer #channel-name a")?.textContent?.trim();if(!a)return null;let l=a,r=c||"Unknown Artist",h=a.match(/^(.+?)\s*[-–—]\s*(.+)$/);h&&(r=h[1].trim(),l=h[2].trim()),l=l.replace(/\s*\(?\s*(Official\s*)?(Music\s*)?Video\s*\)?\s*/gi,"").replace(/\s*\[?\s*(Official\s*)?(Audio|Lyric|Lyrics)\s*\]?\s*/gi,"").replace(/\s*\|\s*.+$/,"").trim();let p=document.querySelector("video");return{title:l||a,artist:r,album:null,artworkUrl:null,source:"youtube",isPlaying:p?!p.paused:!0}}function Se(){if(!location.hostname.includes("open.spotify.com"))return null;let i=document.querySelector('[data-testid="now-playing-widget"] [data-testid="context-item-link"], .Root__now-playing-bar [data-testid="context-item-info-title"]'),e=document.querySelector('[data-testid="now-playing-widget"] [data-testid="context-item-info-artist"], .Root__now-playing-bar span[data-testid="context-item-info-subtitles"] a'),t=document.querySelector('[data-testid="now-playing-widget"] img, .Root__now-playing-bar img.cover-art-image'),n=i?.textContent?.trim();return n?{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"spotify",isPlaying:!document.querySelector('[data-testid="control-button-playpause"] [data-testid="play-icon"]')}:null}function Ee(){if(!location.hostname.includes("music.apple.com"))return null;let i=document.querySelector(".web-chrome-playback-lcd__song-name-scroll-inner, .lcd-meta__primary"),e=document.querySelector(".web-chrome-playback-lcd__sub-copy-scroll-inner a, .lcd-meta__secondary a"),t=document.querySelector(".web-chrome-playback-lcd__artwork img, .player-artwork img"),n=i?.textContent?.trim();return n?{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"apple-music",isPlaying:!0}:null}function Te(){if(!location.hostname.includes("soundcloud.com"))return null;let i=document.querySelector('.playbackSoundBadge__titleLink span[aria-hidden="true"], .playbackSoundBadge__title span'),e=document.querySelector(".playbackSoundBadge__lightLink"),t=document.querySelector(".playbackSoundBadge .sc-artwork span"),n=i?.textContent?.trim();if(!n)return null;let s=null;if(t){let a=t.style.backgroundImage?.match(/url\("?(.+?)"?\)/);a&&(s=a[1])}return{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:s,source:"soundcloud",isPlaying:!!document.querySelector(".playControl.playing")}}function Me(){if(!location.hostname.includes("music.amazon"))return null;let i=document.querySelector('[class*="playerControls"] [class*="trackTitle"], .nowPlayingDetail .trackTitle'),e=document.querySelector('[class*="playerControls"] [class*="artistLink"], .nowPlayingDetail .trackArtist a'),t=document.querySelector('[class*="playerControls"] img[class*="artwork"], .nowPlayingDetail img'),n=i?.textContent?.trim();return n?{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"amazon-music",isPlaying:!0}:null}function Ae(){if(!location.hostname.includes("tidal.com"))return null;let i=document.querySelector('[data-test="footer-track-title"], .now-playing__name'),e=document.querySelector('[data-test="footer-track-artists"] a, .now-playing__artists a'),t=document.querySelector('[data-test="current-media-imagery"] img, .now-playing__artwork img'),n=i?.textContent?.trim();return n?{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"tidal",isPlaying:!0}:null}function Ne(){if(!location.hostname.includes("deezer.com"))return null;let i=document.querySelector(".track-link .track-link-text, .player-track-title a"),e=document.querySelector(".track-link-container .track-link:last-child .track-link-text, .player-track-artist a"),t=i?.textContent?.trim();return t?{title:t,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:null,source:"deezer",isPlaying:!0}:null}function Ie(){let e=Array.from(document.querySelectorAll("audio")).find(o=>!o.paused&&o.currentTime>0);if(!e)return null;let t=e.closest('[class*="player"], [id*="player"], [class*="track"], [class*="song"]'),n=null,s=null;if(t){let o=t.querySelector('[class*="title"], [class*="name"], h3, h4'),a=t.querySelector('[class*="artist"], [class*="author"], [class*="subtitle"]');n=o?.textContent?.trim(),s=a?.textContent?.trim()}return n?{title:n,artist:s||"Unknown Artist",album:null,artworkUrl:null,source:"generic",isPlaying:!0}:null}var V="wos_mc_";function le(){try{return location.origin||"extension"}catch{return"extension"}}function Le(i){return i?i.replace(/[\(\[](?:official\s*(?:video|audio|music\s*video|lyric\s*video|hd|4k)?|audio|lyrics?|visualizer|video|hd|4k)[\)\]]/gi,"").replace(/[\(\[](?:feat\.|ft\.|with)[^\)\]]+[\)\]]/gi,"").replace(/\s*\|\s*.*$/g,"").replace(/\s+/g," ").trim():""}function Re(i){return i?i.replace(/[\(\[](?:feat\.|ft\.|with)[^\)\]]+[\)\]]/gi,"").replace(/\s*-\s*Topic$/i,"").replace(/\s+/g," ").trim():""}var Q=class{constructor(){this._mem=new Map,this._persisted=new Map;try{chrome.storage.onChanged.addListener((e,t)=>{if(t!=="local")return;Object.entries(e).some(([s,o])=>s.startsWith(V)&&o.newValue===void 0)&&this.clearMemory()})}catch{}}_makeTimeKey(e,t){let n=Math.floor((t||0)/15),s=(e||"general").toLowerCase().replace(/[^a-z0-9]+/g,"-");return`${le()}|${s}:t${n}`}async getSongAtTime(e,t){if(typeof t!="number"||isNaN(t))return null;let n=this._makeTimeKey(e,t),s=Date.now();if(this._mem.has(n)){let a=this._mem.get(n);if(s<=a.expiresAt)return a.song;this._mem.delete(n)}let o=V+n;try{let c=(await chrome.storage.local.get(o))[o];return c?s>c.expiresAt?(chrome.storage.local.remove(o),null):(this._mem.set(n,c),this._persisted.set(n,c),c.song):null}catch{return null}}async cacheSongAtTime(e,t,n,s=12096e5){if(!n||!n.title)return;let o=Date.now(),a={...n,title:Le(n.title)||n.title,artist:Re(n.artist)||n.artist},c={song:a,expiresAt:o+s},l=Math.max(0,Math.floor((t||0)/15)),r=`${le()}|${(e||"general").toLowerCase().replace(/[^a-z0-9]+/g,"-")}`,h=[l],p={},m=!1;for(let g of h){let u=`${r}:t${g}`,x=this._persisted.get(u)||this._mem.get(u);this._mem.set(u,c),(!x||x.expiresAt<=o||!De(x.song,a))&&(p[V+u]=c,m=!0)}if(m)try{await chrome.storage.local.set(p);for(let g of Object.keys(p))this._persisted.set(g.slice(V.length),c)}catch(g){console.warn("[wos:music-cache] Storage set error:",g)}}clearMemory(){this._mem.clear(),this._persisted.clear()}};function De(i,e){return i?.title===e?.title&&i?.artist===e?.artist&&(i?.album||null)===(e?.album||null)&&(i?.source||null)===(e?.source||null)}var B=new Q;function Z(i=document){let e=[];try{let t=i.querySelectorAll("video");for(let n of t)e.push(n)}catch{}try{let t=i.querySelectorAll("*");for(let n of t)n.shadowRoot&&e.push(...Z(n.shadowRoot))}catch{}return e}function L(){let i=Z(document);try{let s=Array.from(document.querySelectorAll("iframe"));for(let o of s)try{let a=o.contentDocument||o.contentWindow?.document;a&&i.push(...Z(a))}catch{}}catch{}if(i.length===0)return null;let e=i.filter(s=>{try{let o=s.getBoundingClientRect();return o.width>=160&&o.height>=90}catch{return!1}});if(e.length===0)return i[0]||null;let t=e.find(s=>!s.paused&&s.currentTime>0);if(t)return t;let n=e.map(s=>{let o=s.getBoundingClientRect(),a=o.width*o.height,c=o.top<window.innerHeight&&o.bottom>0&&o.left<window.innerWidth&&o.right>0,l=!!(s.currentSrc||s.src||s.querySelector("source")),r=a+(c?1e6:0)+(l?5e5:0);return{video:s,score:r}});return n.sort((s,o)=>o.score-s.score),n[0]?.video||e[0]}function q(){let i=L();if(i)return i;let t=Array.from(document.querySelectorAll("iframe")).filter(s=>{try{let o=s.getBoundingClientRect();return o.width>=280&&o.height>=150&&o.top<window.innerHeight&&o.bottom>0}catch{return!1}});if(t.length>0)return t.sort((s,o)=>{let a=s.getBoundingClientRect(),c=o.getBoundingClientRect();return c.width*c.height-a.width*a.height}),t[0];let n=Array.from(document.querySelectorAll("#player, .player, #video-player, .video-player, .jwplayer, .video-js, #player-container, .player-holder"));for(let s of n){let o=s.getBoundingClientRect();if(o.width>=280&&o.height>=150)return s}return null}function W(i){if(!i?.getBoundingClientRect)return null;let e=i.getBoundingClientRect(),t={left:e.left,top:e.top,width:e.width,height:e.height,right:e.right,bottom:e.bottom};try{let n=i.ownerDocument?.defaultView?.frameElement;for(;n;){let s=n.getBoundingClientRect();t={left:t.left+s.left,top:t.top+s.top,width:t.width,height:t.height,right:t.right+s.left,bottom:t.bottom+s.top},n=n.ownerDocument?.defaultView?.frameElement}}catch{}return t}function F(){let i=L();if(!i||isNaN(i.duration))return null;let e=Number.isFinite(i.currentTime)?i.currentTime:0,t=i.duration,n=Number.isFinite(t)&&t>0;return{currentTime:e,duration:n?t:null,formattedTime:ce(e),formattedDuration:n?ce(t):"Live",progressPercent:n?Math.min(100,e/t*100):0,isPaused:i.paused,subtitleCue:te(),recentDialogue:Pe(45)}}var z=[],J="";function ee(){z.length=0,J="",$={value:null,expiresAt:0}}function de(){if(!document.querySelector("video, iframe"))return;let i=te();if(!i||i===J)return;J=i;let e=L(),t=e&&e.currentTime||0,n=Date.now();z.push({videoTime:t,realTime:n,text:i}),z.length>50&&z.shift()}var He=setInterval(de,750);He?.unref?.();function Pe(i=45){de();let e=L(),t=e&&e.currentTime||0,n=Date.now(),o=z.filter(c=>t>0&&Math.abs(c.videoTime-t)<=i?!0:n-c.realTime<=i*1e3).map(c=>c.text),a=te();return a&&!o.includes(a)&&o.push(a),o.join(`
`)}var $={value:null,expiresAt:0};function te(){let i=Date.now();if(i<$.expiresAt)return $.value;let e=[".player-timedtext",".player-timedtext-text-container",".player-timedtext-text-container span",".rendererContainer",".atvwebplayersdk-captions-overlay",".timedTextOverlay","span.timedTextOverlay",".ytp-caption-segment",".caption-window",".shaka-text-container",".bmpui-ui-subtitle-label",'[data-testid="subtitles-container"]','[data-testid="player-caption"]',".caption-style",".subtitle-text",".timedTextContainer",'[class*="timed-text"]','[class*="timedtext"]','[class*="subtitle"]','[class*="caption"]'];for(let n of e)try{let s=document.querySelector(n);if(s&&s.innerText&&s.innerText.trim().length>0){let o=s.innerText.trim();return $={value:o,expiresAt:i+250},o}}catch{}let t=Array.from(document.querySelectorAll("video"));for(let n of t)try{if(n.textTracks)for(let s=0;s<n.textTracks.length;s++){let o=n.textTracks[s];if(o.activeCues&&o.activeCues.length>0){let a=o.activeCues[0];if(a&&a.text)return $={value:a.text,expiresAt:i+250},a.text}}}catch{}return $={value:null,expiresAt:i+250},null}function ue(){let i=window.location.pathname,e=document.title+" "+(document.body?.innerText?.slice(0,5e3)||""),t=i.match(/season[/-](\d+)[/-]episode[/-](\d+)/i)||i.match(/\/s(\d+)[/-]e(\d+)/i);if(t)return{season:parseInt(t[1],10),episode:parseInt(t[2],10)};let n=e.match(/(?:Season|S)\s*(\d+)[^\w\n]{1,5}(?:Episode|Ep|E)\s*(\d+)/i);if(n)return{season:parseInt(n[1],10),episode:parseInt(n[2],10)};let s=e.match(/(?:Episode|Ep)\s*(\d+)/i)||i.match(/episode[/-](\d+)/i);return s?{season:1,episode:parseInt(s[1],10)}:{season:null,episode:null}}function ce(i){if(!Number.isFinite(Number(i))||i<0)return"0:00";let e=Math.floor(i),t=Math.floor(e/3600),n=Math.floor(e%3600/60),s=e%60;return t>0?`${t}:${n.toString().padStart(2,"0")}:${s.toString().padStart(2,"0")}`:`${n}:${s.toString().padStart(2,"0")}`}var $e='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',Fe='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',Oe='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1Z"/></svg>',U=class{constructor(){this.host=null,this.shadow=null,this.panel=null,this.content=null,this.closeBtn=null,this.searchToggleBtn=null,this.titleText=null,this.searchBar=null,this.searchInput=null,this._nowPlayingInterval=null,this._lastNowPlaying=null,this.onHide=null,this.onRescan=null,this._previouslyFocused=null,this.state="hidden",this.currentView="onscreen",this.previousListView="onscreen",this._matches=[],this._fullCast=[],this._title="",this._season=null,this._episode=null,this._selectedPerson=null,this._personDetails=null,this._videoTime=null,this._isDrmBlocked=!1,this._needsApiKey=!1,this._needsManualSearch=!1,this._indexTitleKey=null,this._popularSuggestions=[]}mount(){if(this.host)return;this.host=document.createElement("wos-overlay"),this.host.setAttribute("popover","manual"),this.host.style.cssText="position: fixed; top: 0; left: 0; width: 0; height: 0; margin: 0; padding: 0; border: 0; z-index: 2147483647; pointer-events: none;",document.documentElement.appendChild(this.host),this.shadow=this.host.attachShadow({mode:"closed"}),this._fullscreenHandler=()=>this._syncFullscreenParent(),window.addEventListener("fullscreenchange",this._fullscreenHandler),this._syncFullscreenParent();let e=document.createElement("style");e.textContent=ae,this.shadow.appendChild(e),this.panel=this._buildPanel(),this.shadow.appendChild(this.panel)}_syncFullscreenParent(){if(!this.host)return;let e=document.fullscreenElement||document.documentElement;if(this.host.parentNode!==e)try{e.appendChild(this.host)}catch{this.host.parentNode!==document.documentElement&&document.documentElement.appendChild(this.host)}}unmount(){try{this.host?.hidePopover?.()}catch{}this._stopNowPlayingPolling(),this._fullscreenHandler&&(window.removeEventListener("fullscreenchange",this._fullscreenHandler),this._fullscreenHandler=null),this.host&&(this.host.remove(),this.host=null,this.shadow=null,this.panel=null)}isOpen(){return this.panel?.classList.contains("wos-visible")??!1}show(){this.panel||this.mount(),this.isOpen()||(this._previouslyFocused=document.activeElement),this.panel.inert=!1,this.panel.setAttribute("aria-hidden","false"),this.panel.classList.add("wos-visible");try{this.host.showPopover?.()}catch{}this.state="loading",this._renderLoading(),this._startNowPlayingPolling(),requestAnimationFrame(()=>this.closeBtn?.focus({preventScroll:!0}))}hide(){if(!this.panel)return;let e=this.isOpen();this.panel.classList.remove("wos-visible");try{this.host.hidePopover?.()}catch{}this.panel.setAttribute("aria-hidden","true"),this.panel.inert=!0,this.state="hidden",this._stopNowPlayingPolling(),this._selectedPerson=null,this._personDetails=null,e&&typeof this.onHide=="function"&&this.onHide(),e&&this._previouslyFocused?.isConnected&&this._previouslyFocused.focus({preventScroll:!0}),this._previouslyFocused=null}setLoading(e){this.state="loading",this.content?.setAttribute("aria-busy","true"),e&&this.titleText&&(this.titleText.textContent=e),this._renderLoading()}updateVideoTime(e){e&&(this._videoTime=e)}setResults(e,t,n){e&&typeof e=="object"&&!Array.isArray(e)?(this._matches=Array.isArray(e.matches)?e.matches:[],this._fullCast=Array.isArray(e.fullCast)?e.fullCast:[],this._detectedTitle=e.detectedTitle||"",this._title=e.title||e.detectedTitle||"",this._indexTitleKey=e.titleKey||this._normalizeTitleKey(this._title),this._season=e.season||null,this._episode=e.episode||null,this._needsManualSearch=e.needsManualSearch||!1,this._isNonMovieContent=e.isNonMovieContent||!1,this._needsApiKey=!!e.needsApiKey,this._isDrmBlocked=!!e.isDrmBlocked,this._popularSuggestions=e.popularSuggestions||[],this._alternates=Array.isArray(e.alternates)?e.alternates:[],this._durationMs=e.durationMs||null,this._mode=e.mode||null,this._isIndexing=e.onnxReady===!1&&this._fullCast.length>0,e.videoInfo&&this.updateVideoTime(e.videoInfo)):(this._matches=Array.isArray(e)?e:[],this._fullCast=Array.isArray(t)?t:[],this._title=n||"",this._indexTitleKey=this._normalizeTitleKey(this._title),this._needsManualSearch=!1,this._needsApiKey=!1,this._popularSuggestions=[],this._durationMs=null,this._mode=null),this._matches.length===0&&this._fullCast.length>0&&(this._matches=this._fullCast.slice(0,3).map(s=>({...s,isSceneLead:!0}))),this.titleText&&(this.titleText.textContent=this._title||(this._needsManualSearch?"Who's On Screen":"X-Ray"),this.titleText.title=this._title||""),this.state="results",this.currentView="onscreen",this.previousListView="onscreen",this._selectedPerson=null,this._personDetails=null,this.content?.setAttribute("aria-busy","false"),this._renderCurrentView()}setError(e){this.state="error",this.titleText&&(this.titleText.textContent="Who's On Screen"),this.content?.setAttribute("aria-busy","false"),this._renderError(e)}_buildPanel(){let e=document.createElement("div");e.className="wos-panel",e.tabIndex=-1,e.setAttribute("role","dialog"),e.setAttribute("aria-modal","false"),e.setAttribute("aria-label","Who's On Screen X-Ray"),e.setAttribute("aria-hidden","true"),e.inert=!0;let t=document.createElement("div");t.className="wos-header";let n=document.createElement("div");n.className="wos-header-title-wrap",this.titleText=document.createElement("span"),this.titleText.className="wos-title-text",this.titleText.textContent="Who's On Screen",this.searchToggleBtn=document.createElement("button"),this.searchToggleBtn.type="button",this.searchToggleBtn.className="wos-search-toggle",this.searchToggleBtn.setAttribute("aria-label","Search or change title"),this.searchToggleBtn.title="Change title",this.searchToggleBtn.innerHTML=Fe,this.searchToggleBtn.addEventListener("click",m=>{m.stopPropagation(),this._toggleSearchBar()}),n.append(this.titleText,this.searchToggleBtn),n.addEventListener("click",()=>this._toggleSearchBar());let s=document.createElement("div");s.className="wos-header-actions";let o=document.createElement("button");o.type="button",o.className="wos-close-btn wos-settings-btn",o.setAttribute("aria-label","Extension settings"),o.title="Settings (TMDB Key & Auto-Pause)",o.innerHTML=Oe,o.addEventListener("click",()=>{chrome.runtime.sendMessage({type:S.OPEN_SETTINGS}).catch(()=>{})});let a=document.createElement("button");a.type="button",a.className="wos-close-btn",a.setAttribute("aria-label","Close"),a.title="Close",a.innerHTML=$e,this.closeBtn=a,a.addEventListener("click",()=>{this.hide(),chrome.runtime.sendMessage({type:S.HIDE_OVERLAY})}),s.append(o,a),t.append(n,s),this.searchBar=document.createElement("div"),this.searchBar.className="wos-search-bar",this.searchBar.style.display="none";let c=document.createElement("div");c.className="wos-search-row",this.searchInput=document.createElement("input"),this.searchInput.className="wos-search-input",this.searchInput.type="search",this.searchInput.setAttribute("aria-label","Search movie or show title"),this.searchInput.placeholder="Search movie or show\u2026",this.searchInput.addEventListener("keydown",m=>{m.key==="Enter"&&this._handleSearchSubmit(),m.key==="Escape"&&this._toggleSearchBar(!1)});let l=document.createElement("button");l.type="button",l.className="wos-search-submit",l.textContent="Find",l.addEventListener("click",()=>this._handleSearchSubmit()),c.append(this.searchInput,l),this.alternatesRow=document.createElement("div"),this.alternatesRow.className="wos-alternates-row",this.alternatesRow.style.display="none",this.searchBar.append(c,this.alternatesRow),this.content=document.createElement("div"),this.content.className="wos-content",this.content.setAttribute("aria-live","polite"),this.content.setAttribute("aria-busy","false");let r=document.createElement("div");r.className="wos-footer";let p=(navigator.userAgentData?.platform||navigator.platform||"").toLowerCase().includes("mac");return r.innerHTML=`
      <span class="wos-footer-brand">WhosOnScreen</span>
      <span class="wos-footer-dot">\u2022</span>
      <span class="wos-footer-shortcut">${p?"\u2325W":"Alt+W"}</span>
    `,e.append(t,this.searchBar,this.content,r),e.addEventListener("keydown",m=>{if(m.key!=="Tab")return;let g=Array.from(e.querySelectorAll("button:not([disabled]), input, a[href]")).filter(w=>w.offsetParent!==null||w===this.shadow?.activeElement);if(g.length===0){m.preventDefault(),e.focus();return}let u=g[0],x=g[g.length-1];m.shiftKey&&this.shadow?.activeElement===u?(m.preventDefault(),x.focus()):!m.shiftKey&&this.shadow?.activeElement===x&&(m.preventDefault(),u.focus())}),e}_toggleSearchBar(e){if(!this.searchBar)return;let t=typeof e=="boolean"?e:this.searchBar.style.display==="none";this.searchBar.style.display=t?"flex":"none",t&&(this.searchInput.value=this._title||"",this._renderAlternatePills(),setTimeout(()=>{this.searchInput.focus(),this.searchInput.select()},50))}_renderAlternatePills(){if(!this.alternatesRow)return;this.alternatesRow.innerHTML="";let e=Array.isArray(this._alternates)?this._alternates.slice(0,3):[];if(e.length===0){this.alternatesRow.style.display="none";return}let t=document.createElement("span");t.className="wos-alternates-label",t.textContent="Switch:",this.alternatesRow.appendChild(t),e.forEach(n=>{let s=document.createElement("button");s.type="button",s.className="wos-alt-pill";let o=[n.type==="tv"?"TV":"Film",n.year].filter(Boolean).join(" \xB7 ");s.textContent=o?`${n.title} (${o})`:n.title,s.addEventListener("click",()=>{this._handleSearchSubmit(n.title,n.id,n.type)}),this.alternatesRow.appendChild(s)}),this.alternatesRow.style.display="flex"}_switchView(e){this.currentView=e,e!=="detail"&&(this.previousListView=e),this._renderCurrentView()}_renderCurrentView(){if(this.content.innerHTML="",this.content?.setAttribute("aria-busy","false"),this.currentView==="detail"&&this._selectedPerson){this._renderActorDetail(this._selectedPerson);return}if(this._needsManualSearch||this._matches.length===0&&this._fullCast.length===0){this._renderManualSearchCard();let e=this._buildQuietMusicRow();e&&this.content.appendChild(e);return}if(this.currentView==="onscreen"){let e=this._matches&&this._matches.length>0?this._matches:[];if(e.length===0&&this._fullCast.length>0&&(e=this._fullCast.slice(0,3)),e.length===0){this._renderEmptyOnScreen();let l=this._buildQuietMusicRow();l&&this.content.appendChild(l);return}let t=document.createElement("div");t.className="wos-list-container";let n=document.createElement("div");n.className="wos-section-title";let s=document.createElement("span");s.className="wos-section-title-text",s.textContent="IN THIS SCENE",n.appendChild(s);let o=document.createElement("div");if(o.className="wos-section-actions",this._durationMs){let l=document.createElement("span");l.className="wos-timing-badge",l.innerHTML=`<span class="wos-timing-bolt">\u26A1</span> ${this._durationMs}ms`,l.title=`Identified in ${this._durationMs} milliseconds`,o.appendChild(l)}else if(this._mode==="face_detected"||e&&e.some(l=>l.matchType==="face_match")){let l=document.createElement("span");l.className="wos-timing-badge",l.innerHTML='<span class="wos-timing-bolt">\u26A1</span> Live Match',o.appendChild(l)}else if(this._isIndexing){let l=document.createElement("span");l.className="wos-timing-badge",l.innerHTML='<span class="wos-timing-bolt">\u26A1</span> Indexing\u2026',l.title="Preparing local face matching for this cast",o.appendChild(l)}if(typeof this.onRescan=="function"){let l=document.createElement("button");l.type="button",l.className="wos-rescan-btn",l.title="Re-scan current video frame",l.setAttribute("aria-label","Re-scan current video frame"),l.innerHTML='<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>',l.addEventListener("click",()=>this.onRescan?.()),o.appendChild(l)}o.childElementCount>0&&n.appendChild(o),t.appendChild(n);let a=document.createElement("div");if(a.className="wos-cards-list",e.forEach((l,r)=>{a.appendChild(this._createCard(l,r))}),t.appendChild(a),this._fullCast.length>0){let l=document.createElement("div");l.className="wos-fullcast-row";let r=document.createElement("button");r.type="button",r.className="wos-fullcast-link",r.innerHTML=`<span>Full Cast (${this._fullCast.length})</span> <span class="wos-arrow">\u2192</span>`,r.addEventListener("click",()=>{this._switchView("fullcast")}),l.appendChild(r),t.appendChild(l)}this.content.appendChild(t);let c=this._buildQuietMusicRow();c&&this.content.appendChild(c);return}if(this.currentView==="fullcast"){if(this._fullCast.length===0){this._renderEmpty();return}let e=document.createElement("div");e.className="wos-list-container";let t=document.createElement("div");t.className="wos-back-row";let n=document.createElement("button");n.type="button",n.className="wos-back-link",n.innerHTML="<span>\u2190 In This Scene</span>",n.addEventListener("click",()=>{this._switchView("onscreen")}),t.appendChild(n),e.appendChild(t);let s=document.createElement("div");s.className="wos-section-title",s.textContent=`ALL CAST (${this._fullCast.length})`,e.appendChild(s);let o=document.createElement("div");o.className="wos-cards-list",this._fullCast.forEach((c,l)=>{o.appendChild(this._createCard(c,l))}),e.appendChild(o),this.content.appendChild(e);let a=this._buildQuietMusicRow();a&&this.content.appendChild(a)}}_createCard(e,t){let n=document.createElement("div");n.className="wos-card",n.setAttribute("role","button"),n.setAttribute("tabindex","0"),n.setAttribute("aria-label",`${e.name||"Actor"}${e.character?` as ${e.character}`:""}`),n.title=`View ${e.name||"actor"}'s profile & notable works`,n.addEventListener("click",()=>this._openActorDetail(e)),n.addEventListener("keydown",r=>{(r.key==="Enter"||r.key===" ")&&(r.preventDefault(),this._openActorDetail(e))});let s=document.createElement("div");if(s.className="wos-photo-wrap",e.profileUrl){let r=document.createElement("img");r.className="wos-photo",r.src=e.profileUrl,r.alt=e.name||"Actor",r.loading="lazy",r.onerror=()=>r.replaceWith(this._createPhotoPlaceholder(e.name)),s.appendChild(r)}else s.appendChild(this._createPhotoPlaceholder(e.name));n.appendChild(s);let o=document.createElement("div");o.className="wos-info";let a=document.createElement("div");a.className="wos-actor-name-row";let c=document.createElement("div");if(c.className="wos-actor-name",c.textContent=e.name||"Unknown",a.appendChild(c),e.matchLabel&&e.matchLabel!=="Top Billed"){let r=document.createElement("span"),h=e.matchLabel==="On Screen"||e.matchLabel==="Speaking";r.className=`wos-match-pill ${h?"wos-match-pill-live":""}`,r.textContent=e.matchLabel,a.appendChild(r)}if(o.appendChild(a),e.character){let r=document.createElement("div");r.className="wos-character-name",r.textContent=`as ${e.character}`,o.appendChild(r)}n.appendChild(o);let l=document.createElement("div");return l.className="wos-card-arrow",l.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',n.appendChild(l),n.style.setProperty("--wos-i",t),n}_openActorDetail(e){this._selectedPerson=e,this.currentView="detail",this.content.innerHTML="",this._renderActorDetail(e),chrome.runtime.sendMessage({type:S.GET_PERSON_DETAILS,personId:e.id,personName:e.name},t=>{t?.ok&&t.details&&this._selectedPerson?.id===e.id&&(t.details.birthday&&(e.birthday=t.details.birthday),t.details.age!==void 0&&t.details.age!==null&&(e.age=t.details.age),t.details.deathday&&(e.deathday=t.details.deathday),this._personDetails=t.details,this._renderActorDetail(e,t.details))})}_renderActorDetail(e,t=this._personDetails){this.content.innerHTML="";let n=document.createElement("div");n.className="wos-detail-view";let s=document.createElement("button");s.type="button",s.className="wos-detail-back-btn";let o=this.previousListView==="onscreen"?"In This Scene":"Full Cast";s.innerHTML=`
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
      <span>${o}</span>
    `,s.addEventListener("click",()=>{this._selectedPerson=null,this._personDetails=null,this._switchView(this.previousListView)}),n.appendChild(s);let a=document.createElement("div");a.className="wos-detail-hero";let c=t?.profileUrlLarge||t?.profileUrl||e.profileUrlLarge||e.profileUrl;if(c){let _=document.createElement("img");_.className="wos-detail-photo",_.src=c,_.alt=e.name,a.appendChild(_)}else{let _=document.createElement("div");_.className="wos-detail-photo-placeholder",_.textContent=(e.name||"?")[0].toUpperCase(),a.appendChild(_)}let l=document.createElement("div");l.className="wos-detail-hero-info";let r=document.createElement("h2");r.className="wos-detail-name",r.textContent=e.name;let h=document.createElement("div");h.className="wos-detail-role",h.textContent=e.character?`as ${e.character}`:"Cast Member",l.append(r,h);let p=t?.birthday||e.birthday,m=t?.deathday||e.deathday,g=t?.age??e.age??this._calculateAge(p,m),u=this._formatHeight(t?.heightCm??e.heightCm??null),x=null;if(t?.placeOfBirth){let _=t.placeOfBirth.split(",").map(N=>N.trim()).filter(Boolean);x=_.length>2?`${_[0]}, ${_[_.length-1]}`:t.placeOfBirth}a.appendChild(l),n.appendChild(a);let w=t?.stats||null,d=[];if(g!=null?d.push({label:"Age",value:`${g} yrs`,sub:p?this._formatDate(p):null}):p&&d.push({label:"Born",value:String(p).slice(0,4),sub:this._formatDate(p)}),u?d.push({label:"Height",value:u.imperial,sub:u.metric}):t||d.push({label:"Height",value:"Checking\u2026",sub:"Wikipedia \xB7 Wikidata"}),x?d.push({label:"Origin",value:x.split(",")[0].trim(),sub:x.includes(",")?x.split(",").slice(1).join(",").trim():null}):t?.knownForDepartment&&t.knownForDepartment!=="Acting"&&d.push({label:"Craft",value:t.knownForDepartment,sub:null}),w?.totalCredits&&d.push({label:"Credits",value:`${w.totalCredits}`,sub:w.firstYear&&w.latestYear?w.firstYear===w.latestYear?`${w.firstYear}`:`${w.firstYear} \u2013 ${w.latestYear}`:"Film & TV"}),d.length>0){let _=document.createElement("div");_.className="wos-vitals-grid",d.slice(0,4).forEach(N=>{let H=document.createElement("div");H.className="wos-vital-tile",H.innerHTML=`
          <div class="wos-vital-label">${this._escapeHtml(N.label)}</div>
          <div class="wos-vital-value">${this._escapeHtml(N.value)}</div>
          ${N.sub?`<div class="wos-vital-sub">${this._escapeHtml(N.sub)}</div>`:""}
        `,_.appendChild(H)}),n.appendChild(_)}w&&w.totalCredits>0&&n.appendChild(this._buildCareerInfographic(w));let y=t?.biography||e.knownFor||`Appearing as ${e.character||"cast member"} in ${this._title||"this title"}.`,f=document.createElement("div");f.className="wos-detail-section";let b=y.length>180;if(f.innerHTML=`
      <div class="wos-detail-section-title">About</div>
      <p class="wos-detail-bio ${b?"clamped":""}">${this._escapeHtml(y)}</p>
      ${b?'<button class="wos-bio-more-btn">Read more</button>':""}
    `,b){let _=f.querySelector(".wos-bio-more-btn"),N=f.querySelector(".wos-detail-bio");_.addEventListener("click",()=>{let H=N.classList.toggle("clamped");_.textContent=H?"Read more":"Show less"})}n.appendChild(f);let v=t?.credits||[];if(v.length===0&&e.knownFor&&(v=e.knownFor.split(",").map((_,N)=>({id:`kf-${N}`,title:_.trim(),role:"Notable Work",year:null,posterUrl:null})).filter(_=>!!_.title)),v.length>0){let _=document.createElement("div");_.className="wos-detail-section";let N=document.createElement("div");N.className="wos-detail-section-title",N.textContent="Notable Works",_.appendChild(N);let H=document.createElement("div");H.className="wos-film-list";let ie='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m10 9 5 3-5 3V9Z"/></svg>';v.slice(0,6).forEach(T=>{let P=document.createElement("div");P.className="wos-film-row",P.setAttribute("role","button"),P.setAttribute("tabindex","0"),P.title=`Search "${T.title}" on TMDB`;let se=()=>{window.open(`https://www.themoviedb.org/search?query=${encodeURIComponent(T.title)}`,"_blank","noopener,noreferrer")};P.addEventListener("click",se),P.addEventListener("keydown",I=>{(I.key==="Enter"||I.key===" ")&&(I.preventDefault(),se())});let O=document.createElement("div");if(O.className="wos-film-thumb-wrap",T.posterUrl){let I=document.createElement("img");I.className="wos-film-poster",I.src=T.posterUrl,I.alt=T.title,I.loading="lazy",I.onerror=()=>{O.innerHTML=`<div class="wos-film-thumb-placeholder">${ie}</div>`},O.appendChild(I)}else O.innerHTML=`<div class="wos-film-thumb-placeholder">${ie}</div>`;let X=document.createElement("div");X.className="wos-film-info";let ye=T.mediaType==="tv"?"Series":T.mediaType==="movie"?"Film":"",be=T.role&&T.role!=="Cast"&&T.role!=="Notable Work"?T.role:"",oe=[T.year,ye,be].filter(Boolean);if(X.innerHTML=`
          <div class="wos-film-title">${this._escapeHtml(T.title)}</div>
          ${oe.length>0?`<div class="wos-film-sub">${this._escapeHtml(oe.join(" \xB7 "))}</div>`:""}
        `,P.append(O,X),T.rating){let I=document.createElement("div");I.className="wos-film-rating";let xe=Math.max(10,Math.min(100,Math.round(Number(T.rating)/10*100)));I.innerHTML=`
            <span class="wos-film-rating-val">\u2605 ${T.rating}</span>
            <span class="wos-film-rating-bar"><span class="wos-film-rating-fill" style="width:${xe}%"></span></span>
          `,P.appendChild(I)}H.appendChild(P)}),_.appendChild(H),n.appendChild(_)}let C=document.createElement("div");C.className="wos-detail-links";let k=e.name||"Actor",M=encodeURIComponent(k),A=t?.id&&Number(t.id)>1e4?t.id:e.id&&Number(e.id)>1e4?e.id:null,R=document.createElement("a");R.className="wos-detail-link wos-tmdb-link",R.href=A?`https://www.themoviedb.org/person/${A}`:`https://www.themoviedb.org/search/person?query=${M}`,R.target="_blank",R.rel="noopener noreferrer",R.title=`View ${k}'s full filmography on TMDB`,R.textContent="TMDB Profile \u2197";let D=t?.imdbId&&/^nm\d+$/.test(t.imdbId)?t.imdbId:null,E=document.createElement("a");E.className="wos-detail-link wos-imdb-link",E.href=D?`https://www.imdb.com/name/${D}`:`https://www.imdb.com/find/?q=${M}&s=nm`,E.target="_blank",E.rel="noopener noreferrer",E.title=`View ${k} on IMDb`,E.textContent="IMDb \u2197",C.append(E,R),n.appendChild(C),this.content.appendChild(n)}_formatHeight(e){let t=Number(e);if(!Number.isFinite(t)||t<100||t>240)return null;let n=Math.round(t/2.54),s=Math.floor(n/12),o=n%12;return{imperial:`${s}'${o}"`,metric:`${Math.round(t)} cm`}}_buildCareerInfographic(e){let t=document.createElement("div");t.className="wos-career-card";let n=document.createElement("div");n.className="wos-career-header",n.innerHTML=`
      <span class="wos-detail-section-title">Career Snapshot</span>
      ${e.avgRating?`<span class="wos-career-avg">\u2605 ${e.avgRating} avg</span>`:""}
    `,t.appendChild(n);let s=document.createElement("div");s.className="wos-split-track",s.innerHTML=`
      ${e.moviePct>0?`<div class="wos-split-film" style="width:${e.moviePct}%"></div>`:""}
      ${e.tvPct>0?`<div class="wos-split-tv" style="width:${e.tvPct}%"></div>`:""}
    `;let o=document.createElement("div");if(o.className="wos-split-legend",o.innerHTML=`
      <span class="wos-legend-item"><span class="wos-dot wos-dot-film"></span>${e.movieCount} Films (${e.moviePct}%)</span>
      <span class="wos-legend-item"><span class="wos-dot wos-dot-tv"></span>${e.tvCount} Series (${e.tvPct}%)</span>
    `,t.append(s,o),Array.isArray(e.timeline)&&e.timeline.length>=2){let a=document.createElement("div");a.className="wos-timeline-wrap";let c=280,l=30,r=6,h=e.timeline.length,p=(c-r*(h-1))/h,m=e.timeline.reduce((u,x,w,d)=>x.count>d[u].count?w:u,0),g=e.timeline.map((u,x)=>{let w=u.count===0?3:Math.max(5,Math.round(u.pct/100*(l-2))),d=Math.round(x*(p+r)),y=l-w,f=x===m?"#38bdf8":u.count>0?"rgba(129, 140, 248, 0.52)":"rgba(255, 255, 255, 0.08)";return`<rect x="${d}" y="${y}" width="${Math.floor(p)}" height="${w}" rx="2.5" fill="${f}"><title>${this._escapeHtml(u.label)}: ${u.count} credit${u.count===1?"":"s"}</title></rect>`}).join("");a.innerHTML=`
        <svg class="wos-timeline-svg" viewBox="0 0 ${c} ${l}" preserveAspectRatio="none" aria-hidden="true">${g}</svg>
        <div class="wos-timeline-axis">
          <span>${e.firstYear}</span>
          <span class="wos-timeline-peak">Peak ${this._escapeHtml(e.timeline[m].label)}</span>
          <span>${e.latestYear}</span>
        </div>
      `,t.appendChild(a)}if(Array.isArray(e.topGenres)&&e.topGenres.length>0){let a=document.createElement("div");a.className="wos-genre-pills",e.topGenres.forEach(c=>{let l=document.createElement("span");l.className="wos-genre-pill",l.textContent=c,a.appendChild(l)}),t.appendChild(a)}return t}_buildQuietMusicRow(){let e=document.createElement("div");if(e.className="wos-quiet-music-row",this._lastNowPlaying&&this._lastNowPlaying.title){let n=this._lastNowPlaying;return e.innerHTML=`
        <span class="wos-music-icon">\u266B</span>
        <span class="wos-music-text" title="${this._escapeHtml(n.title)} \u2014 ${this._escapeHtml(n.artist||"")}">
          <strong>${this._escapeHtml(n.title)}</strong> ${n.artist?`\u2014 ${this._escapeHtml(n.artist)}`:""}
        </span>
      `,e}let t=document.createElement("button");return t.type="button",t.className="wos-quiet-music-btn",t.innerHTML=`
      <span class="wos-music-icon">\u266B</span>
      <span>What song is this?</span>
    `,t.addEventListener("click",()=>this._identifySong(t)),e.appendChild(t),e}_startNowPlayingPolling(){this._stopNowPlayingPolling(),this._pollNowPlaying(),this._nowPlayingInterval=setInterval(()=>this._pollNowPlaying(),3e3)}_stopNowPlayingPolling(){this._nowPlayingInterval&&(clearInterval(this._nowPlayingInterval),this._nowPlayingInterval=null)}async _pollNowPlaying(){if(!this.panel||!this.isOpen())return;let t=L()?.currentTime;if(this._title&&typeof t=="number"){let s=await B.getSongAtTime(this._title,t);if(s){(!this._lastNowPlaying||this._lastNowPlaying.title!==s.title)&&(this._lastNowPlaying=s,this._renderCurrentView());return}}let n=re();if(!n){this._lastNowPlaying&&(this._lastNowPlaying=null,this._renderCurrentView());return}this._title&&typeof t=="number"&&B.cacheSongAtTime(this._title,t,n),!(this._lastNowPlaying&&this._lastNowPlaying.title===n.title&&this._lastNowPlaying.artist===n.artist)&&(this._lastNowPlaying=n,this._renderCurrentView())}async onSeek(e){if(!(!this.panel||!this.isOpen())){if(this._title&&typeof e=="number"){let t=await B.getSongAtTime(this._title,e);if(t){this._lastNowPlaying=t,this._renderCurrentView();return}}this._pollNowPlaying()}}async _identifySong(e){if(!e._wosIdentifying){e._wosIdentifying=!0,e.disabled=!0,e.innerHTML='<span class="wos-music-icon">\u266B</span><span>Listening\u2026</span>';try{let t=await new Promise(n=>{chrome.runtime.sendMessage({type:S.IDENTIFY_SONG},s=>n(s))});if(t?.ok&&t.song){let n={title:t.song.title,artist:t.song.artist,album:t.song.album,isPlaying:!0};this._lastNowPlaying=n;let s=L();this._title&&typeof s?.currentTime=="number"&&B.cacheSongAtTime(this._title,s.currentTime,n),this._renderCurrentView()}else{e.innerHTML='<span class="wos-music-icon">\u266B</span><span>No song found</span>';let n=t?.error&&(t.error.includes("toolbar")||t.error.includes("activeTab"))?"Click toolbar icon once":t?.error||"No song found";e.innerHTML=`<span class="wos-music-icon">\u266B</span><span>${this._escapeHtml(n.slice(0,24))}</span>`,t?.error&&(e.title=t.error),setTimeout(()=>{e._wosIdentifying=!1,e.disabled=!1,e.title="",e.innerHTML='<span class="wos-music-icon">\u266B</span><span>What song is this?</span>'},3e3)}}catch{e.innerHTML=`<span class="wos-music-icon">\u266B</span><span>Couldn't identify</span>`,setTimeout(()=>{e._wosIdentifying=!1,e.disabled=!1,e.innerHTML='<span class="wos-music-icon">\u266B</span><span>What song is this?</span>'},3e3)}}}_renderManualSearchCard(){this.content.innerHTML="";let e=document.createElement("div");e.className="wos-search-prompt-card",e.innerHTML=`
      <div class="wos-prompt-title">Identify Movie or Show</div>
      <p class="wos-prompt-sub">${this._needsApiKey?"No automatic match found. Search below or add a free TMDB API key in extension Settings for full catalog coverage:":"Search to load cast & detect on-screen actors:"}</p>
    `;let t=document.createElement("div");t.className="wos-prompt-input-row";let n=document.createElement("input");n.className="wos-search-input",n.type="search",n.placeholder="e.g. Oppenheimer, Panchayat, Inception\u2026",this._detectedTitle&&!this._isNonMovieContent&&(n.value=this._detectedTitle),n.addEventListener("keydown",c=>{if(c.key==="Enter"){let l=n.value.trim();l&&this._handleSearchSubmit(l)}});let s=document.createElement("button");s.type="button",s.className="wos-search-submit",s.textContent="Find",s.addEventListener("click",()=>{let c=n.value.trim();c&&this._handleSearchSubmit(c)}),t.append(n,s),e.appendChild(t);let o=this._popularSuggestions&&this._popularSuggestions.length>0?this._popularSuggestions:["Oppenheimer","Inception","The Night Manager","Panchayat","Stranger Things","Sh\u014Dgun"],a=document.createElement("div");if(a.className="wos-pills-wrap",o.forEach(c=>{let l=document.createElement("button");l.type="button",l.className="wos-pill",l.textContent=c,l.addEventListener("click",()=>{n.value=c,this._handleSearchSubmit(c)}),a.appendChild(l)}),e.appendChild(a),this._needsApiKey){let c=document.createElement("button");c.type="button",c.className="wos-fullcast-link",c.style.marginTop="8px",c.innerHTML='<span>Open Settings (TMDB Key)</span> <span class="wos-arrow">\u2192</span>',c.addEventListener("click",()=>{chrome.runtime.sendMessage({type:S.OPEN_SETTINGS}).catch(()=>{})}),e.appendChild(c)}this.content.appendChild(e),setTimeout(()=>n.focus(),60)}_handleSearchSubmit(e,t=null,n=null){let s=(typeof e=="string"?e:this.searchInput?.value||"").trim();s&&(this._needsManualSearch=!1,this._toggleSearchBar(!1),this.setLoading(s),chrome.runtime.sendMessage({type:S.SEARCH_TITLE,title:s,tmdbId:t,mediaType:n},o=>{o?.ok&&o.data?(this.setResults({title:o.data.title,titleKey:o.data.titleKey,matches:o.data.matches,fullCast:o.data.fullCast,alternates:o.data.alternates||[],needsApiKey:o.data.needsApiKey}),requestAnimationFrame(()=>this.onRescan?.())):this.setError(this._friendlyError(o?.error||`No matches found for "${s}".`))}))}_renderLoading(){this.content.innerHTML="",this.content?.setAttribute("aria-busy","true");for(let e=0;e<3;e++){let t=document.createElement("div");t.className="wos-skeleton",t.innerHTML=`
        <div class="wos-skeleton-photo"></div>
        <div class="wos-skeleton-info">
          <div class="wos-skeleton-name"></div>
          <div class="wos-skeleton-char"></div>
        </div>
      `,this.content.appendChild(t)}}_renderEmptyOnScreen(){this.content.innerHTML="";let e=document.createElement("div");if(e.className="wos-empty",e.innerHTML=`
      <div class="wos-empty-title">No Faces in Current Shot</div>
      <p class="wos-empty-sub">Showing scene leads or view all cast members:</p>
    `,this._fullCast.length>0){let t=document.createElement("button");t.type="button",t.className="wos-fullcast-link",t.style.marginTop="12px",t.innerHTML=`<span>Full Cast (${this._fullCast.length})</span> <span class="wos-arrow">\u2192</span>`,t.addEventListener("click",()=>this._switchView("fullcast")),e.appendChild(t)}this.content.appendChild(e)}_renderEmpty(){this.content.innerHTML="";let e=document.createElement("div");e.className="wos-empty",e.innerHTML=`
      <div class="wos-empty-title">No Cast Found</div>
      <p class="wos-empty-sub">Search for a title using the search icon above.</p>
    `,this.content.appendChild(e)}_renderError(e){this.content.innerHTML="";let t=document.createElement("div");t.className="wos-empty",t.innerHTML=`
      <div class="wos-empty-title">Could Not Load Cast</div>
      <p class="wos-empty-sub">${this._escapeHtml(e||"Try searching manually above.")}</p>
    `;let n=document.createElement("button");n.type="button",n.className="wos-pill",n.style.marginTop="12px",n.textContent="Search another title",n.addEventListener("click",()=>this._renderManualSearchCard()),t.appendChild(n),this.content.appendChild(t)}_createPhotoPlaceholder(e){let t=document.createElement("div");return t.className="wos-photo-placeholder",t.textContent=(e||"?")[0].toUpperCase(),t}_normalizeTitleKey(e){return String(e||"").toLowerCase().replace(/[^a-z0-9]+/g,"-")}_friendlyError(e){let t=String(e||"");return/TMDB HTTP 401|unauthori[sz]ed|api key/i.test(t)?"TMDB API token needed. Open Settings to configure.":/HTTP 429|rate limit/i.test(t)?"Rate limit reached. Please wait a moment.":t||"Something went wrong."}_formatDate(e){if(!e)return"";try{let[t,n,s]=e.split("-"),o=Number(t),a=Number(n),c=Number(s);if(!o||!a||!c)return e;let r=["January","February","March","April","May","June","July","August","September","October","November","December"][a-1];return r?`${r} ${c}, ${o}`:e}catch{return e}}_calculateAge(e,t){if(!e)return null;try{let n=new Date(e);if(isNaN(n.getTime()))return null;let s=t?new Date(t):new Date;return Math.floor((s-n)/(365.25*24*60*60*1e3))}catch{return null}}_escapeHtml(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}};var Be='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M7 18c0-2.2 2.2-4 5-4s5 1.8 5 4"/><path d="M3 12h2M19 12h2M12 3v2M12 19v2"/></svg>',j=class{constructor(e){this.onToggle=e,this.host=null,this.shadow=null,this.btn=null,this.idleTimer=null,this.isVisible=!1,this.overlayOpen=!1,this._pointerRaf=0,this._fullscreenHandler=null,this._pointerActivityHandler=null,this._qualifyingTimer=null}mount(){if(this.host)return;this.host=document.createElement("wos-floating-trigger"),this.host.setAttribute("popover","manual"),this.host.style.cssText="position: fixed; top: 24px; right: 24px; width: 0; height: 0; margin: 0; padding: 0; border: 0; z-index: 2147483640; pointer-events: auto;",document.documentElement.appendChild(this.host),this._fullscreenHandler=()=>this._syncFullscreenParent(),window.addEventListener("fullscreenchange",this._fullscreenHandler),this._syncFullscreenParent(),this.shadow=this.host.attachShadow({mode:"closed"});let e=document.createElement("style");e.textContent=`
      :host {
        all: initial;
        color-scheme: dark;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
      }
      .wos-float-pill {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 7px 15px 7px 12px;
        border-radius: 20px;
        background: rgba(10, 12, 18, 0.88);
        backdrop-filter: blur(24px) saturate(160%);
        -webkit-backdrop-filter: blur(24px) saturate(160%);
        border: 1px solid rgba(255, 255, 255, 0.15);
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
        color: #ffffff;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.01em;
        cursor: pointer;
        user-select: none;
        transition:
          opacity 200ms ease,
          transform 200ms cubic-bezier(0.16, 1, 0.3, 1),
          background 150ms ease,
          border-color 150ms ease;
        opacity: 0;
        transform: translateY(-4px);
        pointer-events: none;
      }
      .wos-float-pill.wos-visible {
        opacity: 0.95;
        transform: translateY(0);
        pointer-events: auto;
      }
      .wos-float-pill:hover {
        opacity: 1;
        background: rgba(18, 22, 32, 0.96);
        border-color: rgba(255, 255, 255, 0.3);
        box-shadow: 0 6px 24px rgba(0, 0, 0, 0.6);
        transform: translateY(-1px);
      }
      .wos-float-pill:active {
        transform: translateY(0);
      }
      .wos-float-pill:focus-visible {
        outline: 2px solid rgba(255, 255, 255, 0.8);
        outline-offset: 2px;
      }
      @media (prefers-reduced-motion: reduce) {
        .wos-float-pill {
          transition-duration: 0.01ms;
        }
      }
      .wos-float-icon {
        color: rgba(255, 255, 255, 0.8);
        display: flex;
        align-items: center;
      }
      .wos-float-text {
        color: #ffffff;
      }
    `,this.shadow.appendChild(e),this.btn=document.createElement("button"),this.btn.type="button",this.btn.className="wos-float-pill",this.btn.setAttribute("aria-label","Open WhosOnScreen X-Ray"),this.btn.title="Open WhosOnScreen X-Ray (Alt+W / \u2325W)",this.btn.innerHTML=`
      <span class="wos-float-icon">${Be}</span>
      <span class="wos-float-text">X-Ray</span>
    `,this.btn.addEventListener("click",t=>{t.stopPropagation(),this.onToggle&&this.onToggle()}),this.shadow.appendChild(this.btn),this._setupListeners()}_syncFullscreenParent(){if(!this.host)return;let e=document.fullscreenElement||document.documentElement;if(this.host.parentNode!==e)try{e.appendChild(this.host)}catch{this.host.parentNode!==document.documentElement&&document.documentElement.appendChild(this.host)}}unmount(){try{this.host?.hidePopover?.()}catch{}this._pointerRaf&&cancelAnimationFrame(this._pointerRaf),this.idleTimer&&clearTimeout(this.idleTimer),this._qualifyingTimer&&clearInterval(this._qualifyingTimer),this._pointerActivityHandler&&(window.removeEventListener("mousemove",this._pointerActivityHandler),window.removeEventListener("pointerdown",this._pointerActivityHandler),this._pointerActivityHandler=null),this._fullscreenHandler&&(window.removeEventListener("fullscreenchange",this._fullscreenHandler),this._fullscreenHandler=null),this.host?.remove(),this.host=null,this.shadow=null,this.btn=null}_setupListeners(){let e=()=>{this.overlayOpen||(this.show(),clearTimeout(this.idleTimer),this.idleTimer=setTimeout(()=>{this.hide()},2200))},t=()=>{this._pointerRaf||(this._pointerRaf=requestAnimationFrame(()=>{this._pointerRaf=0,e()}))};this._pointerActivityHandler=t,window.addEventListener("mousemove",t,{passive:!0}),window.addEventListener("pointerdown",t,{passive:!0}),this._qualifyingTimer=setInterval(()=>{this._getQualifyingVideo()?this.isVisible&&this.show():this.isVisible&&this.hide()},2e3)}_getQualifyingVideo(){let e=Array.from(document.querySelectorAll("video"));for(let n of e){let s=n.getBoundingClientRect();if(s.width<280||s.height<150||n.loop&&n.muted&&n.duration>0&&n.duration<15)continue;let o=window.getComputedStyle(n);if(!(o.display==="none"||o.visibility==="hidden"||parseFloat(o.opacity)<.2))return n}let t=L();if(t&&t!==e[0]){let n=t.getBoundingClientRect();if(n.width>=280&&n.height>=150)return t}return null}show(){if(this.overlayOpen||!this.btn)return;let e=this._getQualifyingVideo();if(!e){this.isVisible&&this.hide();return}let t=W(e)||e.getBoundingClientRect();if(!!!document.fullscreenElement&&t.top>=0&&t.left>=0){let s=Math.max(16,t.top+16),o=Math.max(20,t.left+20);this.host.style.top=`${s}px`,this.host.style.left=`${o}px`,this.host.style.right="auto"}else this.host.style.top="24px",this.host.style.left="28px",this.host.style.right="auto";this.isVisible=!0;try{this.host.showPopover?.()}catch{}this.btn.classList.add("wos-visible")}hide(){if(this.btn){this.isVisible=!1;try{this.host.hidePopover?.()}catch{}this.btn.classList.remove("wos-visible")}}setOverlayOpen(e){this.overlayOpen=e,e?this.hide():(this.show(),clearTimeout(this.idleTimer),this.idleTimer=setTimeout(()=>this.hide(),2500))}};var ne=new Set(["the","and","with","young","child","boy","girl","man","woman","will","may","can","her","his","him","she","you","one","two","don","rob","ray","guy","bar","van","pat","bob","sam","ted","art","dan","lee","joe","son","cop","sir","red","not","but","for","all","any","out","off","who","how","why","what","when","where","yes","no","are","was","were","been","have","has","had","say","said","tell","told","see","saw","come","came","went","get","got","good","bad","new","old","day","night","now","then","over","under","into","from","than","more","some","them","these","doctor","officer","agent","detective","captain","sergeant","judge","mr","mrs","ms","dr","prof","jr","sr","uncredited","voice","student","students","teacher","professor","reporter","journalist","waiter","waitress","driver","bartender","guard","soldier","nurse","patient","officer","police","assistant","clerk","cashier","guest","host","announcer","pilot","passenger","customer","lawyer","priest","worker","bystander","extra","intern","thug","goon","bodyguard","crew","staff","fan","stranger","neighbor","father","mother","brother","sister","friend","someone","people","person"]),ze=/\b(student|waiter|waitress|guard|soldier|cop|officer|reporter|driver|passenger|clerk|bystander|customer|thug|extra|patron|intern|guest)\b/i;function Ve(i){return i.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function qe(i,e=""){if(!i&&!e)return[];let t=(i||"").toLowerCase(),n=new Set,s=ze.test(t)||/#\d+/.test(t),a=t.replace(/\((uncredited|voice|archive footage|stunt double)\)/gi,"").trim().split(/[/\\()|]|\baka\b|\bas\b/gi).map(c=>c.trim()).filter(c=>c.length>=2);for(let c of a){let l=c.replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim();if(l.length>=3&&!ne.has(l)&&(n.add(l),l.includes(" ji")&&n.add(l.replace(/\s+ji/g,"ji"))),!s){let r=l.split(/\s+/).filter(h=>h.length>=3);for(let h of r)!ne.has(h)&&h.length>=3&&n.add(h)}}if(e){let c=e.toLowerCase().split(/\s+/).filter(l=>l.length>=3);for(let l of c)!ne.has(l)&&l.length>=4&&n.add(l)}return Array.from(n)}function K(i,e=[]){if(!i||!e||e.length===0)return[];let t=i.trim(),n=t.toLowerCase(),s=new Set,o=t.matchAll(/(?:^|\n)\s*([A-Za-z0-9\s.]{2,24}):/g);for(let r of o)s.add(r[1].trim().toLowerCase());let a=t.matchAll(/(?:^|\n)\s*[-–]\s*([A-Za-z0-9\s.]{2,24})(?=\s*[:\-–])/g);for(let r of a)s.add(r[1].trim().toLowerCase());let c=t.matchAll(/[\[(]([A-Za-z0-9\s.]{2,24})[\])]/g);for(let r of c)s.add(r[1].trim().toLowerCase());let l=[];for(let r of e){let h=qe(r.character,r.name),p=0,m=!1,g="";for(let u of h){for(let w of s)if(w===u||w.includes(u)||u.includes(w)){p=Math.max(p,100),m=!0,g=u;break}if(m)break;if(new RegExp(`\\b${Ve(u)}\\b`,"i").test(n)){let d=u.includes(" ")?80:55;d>p&&(p=d,g=u)}}p>=60&&l.push({actor:r,score:p,isSpeaker:m,matchedTerm:g})}return l.sort((r,h)=>h.score-r.score),l}var Y=class{constructor(){this._canvas=document.createElement("canvas"),this._ctx=this._canvas.getContext("2d",{willReadFrequently:!0}),this._profileSignatures=new Map,this._profileLoading=new Set,this._analysisInFlight=null,this._frameRequestCounter=0,this._onnxAvailable=!1,this._onnxChecked=!1,this._lastHiResRetryAt=0}async analyzeFrame(e,t=[],n=null,s=null,o="",a={}){if(this._analysisInFlight)return this._analysisInFlight;this._analysisInFlight=this._analyzeFrameInternal(e,t,n,s,o,a);try{return await this._analysisInFlight}finally{this._analysisInFlight=null}}async _analyzeFrameInternal(e,t,n,s,o,a={}){if(!e||!t||t.length===0)return{hasFaces:!1,faceCount:0,matches:[],isDrmBlocked:!1};try{let c=await this._analyzeFrameONNX(e,t,n,s,o,a);if(c)return c}catch(c){console.warn("[wos:face-engine] ONNX pipeline error, falling back to heuristic:",c.message)}return this._analyzeFrameHeuristic(e,t,n,s)}async _captureAndRecognize(e,t,n,s){let o=e.videoWidth||e.clientWidth||640,a=e.videoHeight||e.clientHeight||360,c=Math.min(1,t/o,n/a),l=Math.round(o*c),r=Math.round(a*c);this._canvas.width=l,this._canvas.height=r;let h=null,p="direct_canvas";try{this._ctx.drawImage(e,0,0,l,r);let u=this._ctx.getImageData(0,0,l,r);this._isFrameBlack(this._ctx,l,r)?console.warn("[wos:face-engine] Direct canvas frame is black, attempting fallback capture..."):h=u}catch(u){console.warn("[wos:face-engine] Direct canvas draw failed or tainted by CORS:",u.message)}if(!h)try{p="tab_capture_fallback";let u=W(e)||e.getBoundingClientRect(),x=window.devicePixelRatio||1;if(u.width>50&&u.height>50){let w=await chrome.runtime.sendMessage({type:S.CAPTURE_VISIBLE_VIDEO,rect:{x:u.left,y:u.top,width:u.width,height:u.height,dpr:x}});w?.ok&&w.dataUrl&&(h=await this._cropDataUrlToImageData(w.dataUrl,u,x,l,r))}}catch(u){u?.message?.includes("Extension context invalidated")?console.warn("[wos] Extension context invalidated (extension was reloaded). Please refresh this page (F5)."):console.warn("[wos:face-engine] Fallback tab capture notice:",u.message)}if(!h)return{frameImageData:null,response:null,captureMethod:p};this._ctx.putImageData(h,0,0);let m=this._canvas.toDataURL("image/jpeg",.8);if(!m||m.length>2e6)throw new Error("Captured frame is too large to send");let g=await chrome.runtime.sendMessage({type:S.RECOGNIZE_FACES,frameData:m,frameFormat:"jpeg-data-url",requestId:`${Date.now()}-${++this._frameRequestCounter}`,width:l,height:r,titleKey:String(s||"").toLowerCase().replace(/[^a-z0-9]+/g,"-")});return{frameImageData:h,response:g,captureMethod:p}}async _analyzeFrameONNX(e,t,n,s,o="",a={}){let c=performance.now();try{let{frameImageData:l,response:r,captureMethod:h}=await this._captureAndRecognize(e,320,240,o);if(!l){console.warn("[wos:face-engine] Unable to capture usable video frame, falling back to dialogue/leads");let d=this._fallbackHeuristic(t,n,s);return d.durationMs=Math.round(performance.now()-c),d}let p=e.videoWidth||e.clientWidth||640,m=Date.now();if(r?.ok&&(r.faceCount||0)===0&&p>=720&&(a.forceHiRes||m-this._lastHiResRetryAt>6e3)){this._lastHiResRetryAt=m;let d=await this._captureAndRecognize(e,480,360,o);d.response?.ok&&(d.response.faceCount||0)>0&&(r=d.response,h=d.captureMethod)}if(!r?.ok){console.warn("[wos:face-engine] ONNX recognition response error:",r?.error);let d=this._fallbackHeuristic(t,n,s);return d.durationMs=Math.round(performance.now()-c),d}if(r.allCandidates&&r.allCandidates.length>0)for(let d of r.allCandidates){let y=d.topCandidates.map(f=>`${f.name}: ${f.similarity.toFixed(3)}`).join(", ");console.log(`[wos:face-engine] Face #${d.faceIndex+1} top similarities: [${y}]`)}if(!r.matches||r.matches.length===0){console.log("[wos:face-engine] No faces met the similarity threshold against cast index.");let d=this._fallbackHeuristic(t,n,s);return d.durationMs=Math.round(performance.now()-c),d}let u=K(s||n,t),x=new Map(u.map(d=>[d.actor.id,d])),w=[];for(let d of r.matches){let y=t.find(C=>C.id===d.actorId);if(!y)continue;let f=x.get(y.id),b,v;d.confidence==="high"?(b=f?.isSpeaker?"Speaking":"On Screen",v=f?.isSpeaker?"speaking_match":"face_match"):d.confidence==="likely"?(b=f?.isSpeaker?"Speaking":"Likely",v=f?"dialogue_match":"face_match"):(b=f?.isSpeaker?"Speaking":"Possible",v=f?"dialogue_match":"face_match"),w.push({...y,character:y.character||d.character||"",isSceneLead:!0,matchType:v,matchLabel:b,confidence:d.confidence,similarity:d.similarity,faceBox:d.faceBox||null,faceIndex:w.length+1})}if(w.length>0){let d=Math.round(performance.now()-c);console.log(`[wos:face-engine] \u26A1 ONNX matched ${w.length} actor(s) on screen in ${d}ms: `+w.map(b=>`${b.name} (${b.matchLabel}, sim: ${(b.similarity||0).toFixed(2)})`).join(", "));let y=w[0].confidence;return{hasFaces:!0,mode:"face_detected",confidence:y==="high"?"high":y==="likely"?"mid":"low",faceCount:r.faceCount||w.length,matches:w,isDrmBlocked:!1,onnx:!0,durationMs:d}}}catch(l){console.warn("[wos:face-engine] ONNX message failed:",l.message)}return null}async _cropDataUrlToImageData(e,t,n,s,o){return new Promise(a=>{let c=new Image;c.onload=()=>{try{let l=document.createElement("canvas");l.width=s,l.height=o;let r=l.getContext("2d",{willReadFrequently:!0}),h=Math.max(0,Math.round(t.left*n)),p=Math.max(0,Math.round(t.top*n)),m=Math.min(c.width,Math.round((t.left+t.width)*n)),g=Math.min(c.height,Math.round((t.top+t.height)*n)),u=Math.max(0,m-h),x=Math.max(0,g-p);if(u<=10||x<=10){a(null);return}r.drawImage(c,h,p,u,x,0,0,s,o),a(r.getImageData(0,0,s,o))}catch(l){console.warn("[wos:face-engine] Failed to crop screenshot dataUrl:",l),a(null)}},c.onerror=()=>a(null),c.src=e})}async _analyzeFrameHeuristic(e,t,n,s){let c=e.videoWidth||640,l=e.videoHeight||360,r=Math.min(1,480/c,360/l),h=Math.round(c*r),p=Math.round(l*r);this._canvas.width=h,this._canvas.height=p;let m=[];try{if(this._ctx.drawImage(e,0,0,h,p),!this._isFrameBlack(this._ctx,h,p)&&(m=await this._detectFaces(this._canvas,this._ctx,h,p),m=m.filter(f=>this._passesQualityFilter(f)),m.length>0&&!e.paused)){await new Promise(f=>setTimeout(f,180));try{this._ctx.drawImage(e,0,0,h,p);let f=await this._detectFaces(this._canvas,this._ctx,h,p),b=f?f.filter(v=>this._passesQualityFilter(v)):[];m=this._mergeTemporalFaces(m,b)}catch{}}}catch(y){return console.warn("[wos:face-engine] canvas capture restricted by CORS/DRM, using scene audio/metadata:",y.message),this._fallbackHeuristic(t,n,s)}if(!m||m.length===0)return this._fallbackHeuristic(t,n,s);m.sort((y,f)=>(f.temporalConfidence||.85)*f.area-(y.temporalConfidence||.85)*y.area);let g=[],u=new Set,x=K(s||n,t),w=new Map(x.map(y=>[y.actor.id,y])),d=m.slice(0,4);for(let y=0;y<d.length;y++){let f=d[y],b=null,v=-1,C=t.slice(0,24);for(let k=0;k<C.length;k++){let M=C[k];if(u.has(M.id))continue;let A=this._getActorSignature(M);if(!A)continue;let D=this._calculateVisualSimilarity(f.signature,A)*.55,E=w.get(M.id);E&&(D+=E.isSpeaker?.45:.28),D+=.03/(k+1),D>v&&(v=D,b=M)}if(b){u.add(b.id);let k=w.get(b.id),M=k?.isSpeaker?"Speaking":"Likely";g.push({...b,isSceneLead:!0,matchType:k?.isSpeaker?"speaking_match":"heuristic_match",matchLabel:M,confidence:v>.82?"mid":"low",faceProminence:f.area/(h*p),faceIndex:y+1})}}return g.length>0?{hasFaces:!0,mode:"heuristic",confidence:g.some(y=>y.matchLabel==="Speaking")?"mid":"low",faceCount:d.length,matches:g,isDrmBlocked:!1}:this._fallbackHeuristic(t,n,s)}async _detectFaces(e,t,n,s){if("FaceDetector"in window)try{let a=await new window.FaceDetector({fastMode:!0,maxDetectedFaces:6}).detect(e);if(a&&a.length>0)return a.map(c=>{let l=c.boundingBox,r=this._sampleFaceSignature(t,l.x,l.y,l.width,l.height);return{x:l.x,y:l.y,width:l.width,height:l.height,area:l.width*l.height,signature:r}})}catch{}return this._scanSkinChromaFaces(t,n,s)}_scanSkinChromaFaces(e,t,n){let a=e.getImageData(0,0,t,n).data,c=[],l=Math.max(30,Math.round(Math.min(t,n)*.1));for(let r=8;r<n-l;r+=16)for(let h=8;h<t-l;h+=16){let p=0,m=0;for(let u=0;u<l;u+=8)for(let x=0;x<l;x+=8){let w=((r+u)*t+(h+x))*4,d=a[w],y=a[w+1],f=a[w+2];this._isSkinPixel(d,y,f)&&p++,m++}if(p/(m||1)>.42){let u=Math.round(l*1.25),x=Math.round(u*1.35);if(!c.some(d=>Math.abs(d.x-h)<u*.65&&Math.abs(d.y-r)<x*.65)){let d=this._sampleFaceSignature(e,h,r,u,x);c.push({x:h,y:r,width:u,height:x,area:u*x,signature:d})}}}return c.slice(0,5)}_passesQualityFilter(e){if(!e||e.width<30||e.height<34)return!1;let t=e.height/(e.width||1);if(t<.95||t>1.8)return!1;if(e.signature){let n=e.signature,s=.299*n.r+.587*n.g+.114*n.b;if(s<8||s>248)return!1}return!0}_mergeTemporalFaces(e,t){let n=[];for(let s of e){let o=s.width>=48&&s.height>=48||s.area>=2300,a=s.width>=36&&s.height>=40||s.area>=1500,c=(t||[]).find(l=>Math.abs(s.x-l.x)<s.width*.55&&Math.abs(s.y-l.y)<s.height*.55);c?n.push({...s,area:Math.max(s.area,c.area),temporalConfidence:1}):o?n.push({...s,temporalConfidence:.94,singleFrameOverride:!0}):a?n.push({...s,temporalConfidence:.88,singleFrameOverride:!0}):n.push({...s,temporalConfidence:.65})}return n}_isSkinPixel(e,t,n){return e>60&&t>40&&n>20&&e>t&&e>n&&Math.abs(e-t)>12&&e-n>12}_sampleRegion(e,t,n,s,o){try{let a=Math.max(0,Math.min(e.canvas.width-2,Math.round(t))),c=Math.max(0,Math.min(e.canvas.height-2,Math.round(n))),l=Math.max(2,Math.min(e.canvas.width-a,Math.round(s))),r=Math.max(2,Math.min(e.canvas.height-c,Math.round(o))),h=e.getImageData(a,c,l,r),p=0,m=0,g=0,x=h.data.length/4>80?16:4,w=0;for(let d=0;d<h.data.length;d+=x)p+=h.data[d],m+=h.data[d+1],g+=h.data[d+2],w++;return{r:p/(w||1),g:m/(w||1),b:g/(w||1)}}catch{return{r:120,g:100,b:90}}}_sampleFaceSignature(e,t,n,s,o){let a=Math.max(0,Math.min(e.canvas.width-4,Math.round(t))),c=Math.max(0,Math.min(e.canvas.height-4,Math.round(n))),l=Math.max(4,Math.min(e.canvas.width-a,Math.round(s))),r=Math.max(4,Math.min(e.canvas.height-c,Math.round(o))),h=Math.max(2,Math.round(r*.25)),p=this._sampleRegion(e,a+l*.2,c,l*.6,h),m=c+Math.round(r*.3),g=Math.max(3,Math.round(r*.45)),u=this._sampleRegion(e,a+l*.25,m,l*.5,g),x=.299*u.r+.587*u.g+.114*u.b,w=r/(l||1);return{r:u.r,g:u.g,b:u.b,hair:p,skin:u,luma:x,aspect:w}}_getActorSignature(e){if(!e)return null;if(this._profileSignatures.has(e.id))return this._profileSignatures.get(e.id);let t={hair:{r:50,g:45,b:40},skin:{r:180,g:140,b:120},aspect:1.35};if(e.profileUrl&&!this._profileLoading.has(e.id)){this._profileLoading.add(e.id);let n=new Image;return n.crossOrigin="anonymous",n.onload=()=>{try{let s=document.createElement("canvas");s.width=48,s.height=64;let o=s.getContext("2d",{willReadFrequently:!0});o.drawImage(n,0,0,48,64);let a=this._sampleRegion(o,12,2,24,14),c=this._sampleRegion(o,12,20,24,26);this._profileSignatures.set(e.id,{hair:a,skin:c,aspect:64/48})}catch{}finally{this._profileLoading.delete(e.id)}},n.onerror=()=>this._profileLoading.delete(e.id),n.src=e.profileUrl,null}return e.profileUrl?t:null}_calculateVisualSimilarity(e,t){if(!e||!t)return .5;let n=Math.hypot((e.hair?.r||50)-(t.hair?.r||50),(e.hair?.g||45)-(t.hair?.g||45),(e.hair?.b||40)-(t.hair?.b||40))/441.67,s=Math.hypot((e.skin?.r||180)-(t.skin?.r||180),(e.skin?.g||140)-(t.skin?.g||140),(e.skin?.b||120)-(t.skin?.b||120))/441.67,o=Math.min(1,Math.abs((e.aspect||1.3)-(t.aspect||1.3))),a=1-(n*.45+s*.45+o*.1);return Math.max(.1,Math.min(1,a))}_isFrameBlack(e,t,n){try{let o=0;for(let a=0;a<36;a++){let c=Math.floor(t*(.15+a%6*.14)),l=Math.floor(n*(.15+Math.floor(a/6)*.14)),r=e.getImageData(c,l,1,1).data;r[0]<12&&r[1]<12&&r[2]<12&&o++}return o/36>.92}catch{return!1}}_fallbackHeuristic(e,t,n=null){let s=K(n||t,e);if(s.length>0){let o=s.slice(0,3).map(a=>({...a.actor,isSceneLead:!0,matchType:"dialogue_match",matchLabel:a.isSpeaker?"Speaking":"In Scene",confidence:a.isSpeaker?"high":"mid"}));return{hasFaces:!1,mode:"dialogue_match",confidence:o.some(a=>a.matchLabel==="Speaking")?"high":"mid",faceCount:o.length,matches:o,isDrmBlocked:!0}}return{hasFaces:!1,mode:"top_billed",confidence:"low",faceCount:0,matches:e.slice(0,3).map(o=>({...o,isSceneLead:!0,matchType:"top_billed",matchLabel:"Top Billed",confidence:"low"})),isDrmBlocked:!1}}};var he={name:"netflix",matches(i){return i==="netflix.com"||i.endsWith(".netflix.com")},detect(){let i=window.location.href,e=window.location.pathname;if(!e.startsWith("/watch/"))return null;let t=e.match(/^\/watch\/(\d+)/),n=t?t[1]:null,s=null,o=null,a=null,c=null,l=['[data-uia="video-title"]',".video-title",".ellipsize-text",".title-card-container .title-card"];for(let r of l){let h=document.querySelector(r);if(!h?.textContent?.trim())continue;let p=h.querySelector?.("h4, h1, .title")?.textContent?.trim(),m=p?null:h.querySelector?.("span")?.textContent?.trim(),g=h.textContent.trim(),u=g.match(/S(\d{1,2})\s*[:\-–.]?\s*E(\d{1,3})/i);if(u&&(a=parseInt(u[1],10),c=parseInt(u[2],10),o="tv"),s=(p||m||g).replace(/S\d{1,2}\s*[:\-–.]?\s*E\d{1,3}.*$/i,"").trim(),s)break}if(!s){let r=document.title;r&&!/^(?:Home\s*-\s*)?Netflix$/i.test(r.trim())&&(s=r.replace(/^Watch\s+/i,"").replace(/\s*\|\s*Netflix\s*$/i,"").trim())}if(!s){let r=We();r?.name&&(s=r.name,o=r["@type"]==="TVSeries"?"tv":"movie")}if(!s)return null;if(!a&&/\b(?:Season|Part)\s+\d+\b/i.test(s)){let r=s.match(/\b(?:Season|Part)\s+(\d+)\b/i);r&&(a=parseInt(r[1],10)),o="tv"}return s=s.replace(/\s*[:\-–|]\s*(?:Season|Part|Volume)\s+\d+.*$/i,"").trim(),{title:s,type:o||null,year:null,season:a,episode:c,platform:"netflix",platformId:n}}};function We(){let i=document.querySelectorAll('script[type="application/ld+json"]');for(let e of i)try{let t=JSON.parse(e.textContent);if(t?.name)return t}catch{}return null}var pe={name:"prime",matches(i){return i==="primevideo.com"||i.endsWith(".primevideo.com")?!0:/(^|\.)amazon\.(?:com|in|co\.uk|de|fr|it|es|co\.jp|ca|com\.au|nl|sg|se|pl|com\.br|com\.mx)$/i.test(i)&&(window.location.pathname.startsWith("/gp/video")||!!document.querySelector('.atvwebplayersdk-title-text, [data-automation-id="title"]'))},detect(){let i=window.location.pathname,e=null,t=i.match(/(?:detail|dp)\/([A-Z0-9]{10})/i);t&&(e=t[1]);let n=null,s=null,o=null,a=[".atvwebplayersdk-title-text",'[data-automation-id="title"]',".av-detail-section h1",'h1[data-testid="title"]',".dv-node-dp-title"];for(let g of a){let u=document.querySelector(g);if(u?.textContent?.trim()){n=u.textContent.trim();break}}if(!n&&document.title&&(n=document.title),!n){let g=Ue();g?.name&&(n=g.name,s=g["@type"]==="TVSeries"?"tv":"movie",g.datePublished&&(o=new Date(g.datePublished).getFullYear()))}if(!n){let g=document.querySelector('meta[property="og:title"]');g?.content&&(n=g.content)}if(!n)return null;let c=n.match(/\bS(?:eason)?\s*(\d{1,2})[\s.\-_:x]*E(?:pisode|p)?\s*(\d{1,3})\b/i),l=n.match(/\bSeason\s*(\d{1,2})\b/i),r=n.match(/\b(?:Episode|Ep\.?)\s*(\d{1,3})\b/i),h=c?parseInt(c[1],10):l?parseInt(l[1],10):null,p=c?parseInt(c[2],10):r?parseInt(r[1],10):null;(h||p||/\bSeason\b/i.test(n))&&(s="tv");let m=n.replace(/^Watch\s+/i,"").replace(/^Prime Video\s*:\s*/i,"").replace(/\s*[-–|]\s*(?:Prime Video|Amazon(?:\.[a-z.]+)?).*$/i,"").replace(/\s*[-–|:]\s*(?:Season\s*\d+|S\d+\s*E\d+|Episode\s*\d+).*$/i,"").replace(/\s*\bSeason\s*\d+\b.*$/i,"").replace(/[\(\[]\s*((?:19|20)\d{2})\s*[\)\]]/,(g,u)=>(o||(o=parseInt(u,10)),"")).trim();return!m||/^Prime Video$/i.test(m)?null:{title:m,type:s||null,year:o||null,season:h,episode:p,platform:"prime",platformId:e}}};function Ue(){let i=document.querySelectorAll('script[type="application/ld+json"]');for(let e of i)try{let t=JSON.parse(e.textContent);if(t?.name)return t}catch{}return null}var me={name:"hotstar",matches(i){return i==="jiohotstar.com"||i.endsWith(".jiohotstar.com")||i==="hotstar.com"||i.endsWith(".hotstar.com")||i==="jiocinema.com"||i.endsWith(".jiocinema.com")},detect(){let i=window.location.pathname,e=null,t=null,n=null;i.includes("/movies/")||i.includes("/movie/")?t="movie":(i.includes("/shows/")||i.includes("/tv/")||i.includes("/tv-shows/")||i.includes("/series/"))&&(t="tv");let s=['[data-testid="player-title"]','[data-testid="content-title"]','[data-testid="title"]',".shaka-player-title",".player-title",".player-metadata-title",".title-name",".content-title",'h1[class*="title" i]','div[class*="player" i] div[class*="title" i]'];for(let o of s){let c=document.querySelector(o)?.textContent?.trim();if(c&&c.length>1&&!c.toLowerCase().includes("jiohotstar")&&(e=G(c),e))break}if(!e){let o=Ke();if(o?.name){if(e=G(o.name),o["@type"]){let a=o["@type"].toLowerCase();a.includes("movie")||a.includes("film")?t="movie":(a.includes("tv")||a.includes("series")||a.includes("episode"))&&(t="tv")}o.datePublished&&(n=new Date(o.datePublished).getFullYear())}}if(!e){let o=document.querySelector('meta[property="og:title"]')?.content||document.querySelector('meta[name="twitter:title"]')?.content;o&&(e=G(o))}if(!e&&document.title&&(e=G(document.title)),!e||e.length<2){let o=i.match(/(?:\/(?:in|us|ca|gb|my|th|id))?\/(?:movies|movie|shows|tv|tv-shows|watch)\/([a-zA-Z0-9-]+?)(?:\/\d+|$)/i);if(o&&o[1]){let a=o[1].replace(/-\d+$/,"");e=je(a)}}return!e||e.length<2?null:{title:e,type:t,year:n,platform:"hotstar",platformId:null}}};function G(i){if(!i||typeof i!="string")return null;let e=i.trim();return e=e.replace(/^(Watch|Stream|Play)\s+/i,""),e=e.replace(/\s*(?:[-–|•:]\s*)?(?:Watch\s+(?:on|in\s+HD\s+on)\s+)?(?:Disney\+?\s*Hotstar|JioHotstar|Hotstar|JioCinema|Disney).*$/i,""),e=e.replace(/^(?:S\d+\s*E\d+|Season\s*\d+\s*(?:Episode|Ep\.?)\s*\d+|Episode\s*\d+|Ep\.?\s*\d+)\s*[•·\-:|]\s*/i,""),e=e.replace(/\s*(?:in\s+HD|Full\s+HD|Full\s+Movie|All\s+Episodes?|Online(?:\s+Free)?|Free\s+Streaming).*$/i,""),e=e.replace(/\s*[-–|•:]?\s*(?:Season\s+\d+|Episode\s+\d+|Ep\.?\s*\d+|S\d+\s*E\d+).*$/i,""),e=e.replace(/\s*[-–|•:]\s*$/,"").trim(),e.length>=2?e:null}function je(i){return i?i.split("-").filter(Boolean).map(e=>e.charAt(0).toUpperCase()+e.slice(1).toLowerCase()).join(" ").trim():null}function Ke(){let i=document.querySelectorAll('script[type="application/ld+json"]');for(let e of i)try{let t=JSON.parse(e.textContent);if(t?.name)return t;if(t?.["@graph"]){let n=t["@graph"].find(s=>s?.name&&(s["@type"]?.includes("Movie")||s["@type"]?.includes("TV")));if(n)return n}}catch{}return null}var Ye=["rotten tomatoes","movieclips","warner bros","sony pictures","universal pictures","paramount","a24","marvel","dc","lionsgate","walt disney","searchlight","mgm","20th century","netflix","prime video","amazon prime","amazon mini","minitv","hotstar","jiohotstar","sonyliv","sony liv","zee5","tvf","the viral fever","yrf","yash raj","dharma productions","red chillies","excel movies","t-series","viacom18","hbo","max","hulu","apple tv","peacock","bbc","fx networks","filmspot","kinocheck","imdb"],Ge=["episode","full episode","web series","webseries","tv series","series","season","tvf"],Xe=["trailer","teaser","movie clip","scene clip","official clip","best scene","opening scene","ending scene","action scene","deleted scene","climax scene","scene","clip","full movie","complete film","sneak peek","featurette","promo","official promo","buy or rent","free with ads","netflix","prime video","hotstar","jiohotstar","sonyliv","zee5","hbo","apple tv"],Qe=/\b(?:explained|ending\s+explained|breakdown|review|reaction|reacts\s+to|roast|parody|spoof|podcast|interview|q\s*&\s*a|tutorial|how\s+to|coding|programming|course|lecture|lesson|gameplay|walkthrough|playthrough|let'?s\s+play|unboxing|vlog|music\s+video|lyric\s+video|audio\s+song|jukebox|recipe|workout|asmr)\b/i,fe={name:"youtube",matches(i){return(i==="youtube.com"||i.endsWith(".youtube.com"))&&i!=="music.youtube.com"&&!i.endsWith(".music.youtube.com")},detect(){let i=window.location.pathname;if(!i.startsWith("/watch")&&!i.startsWith("/embed/"))return null;let e=null,t=document.querySelector("h1.ytd-watch-metadata yt-formatted-string")||document.querySelector("h1.title yt-formatted-string")||document.querySelector(".ytp-title-link");if(t?.textContent?.trim()?e=t.textContent.trim():e=(document.title||"").replace(/\s*-\s*YouTube\s*$/i,"").trim(),!e||e.length<2)return null;let s=((document.querySelector("ytd-channel-name yt-formatted-string")||document.querySelector("#channel-name yt-formatted-string")||document.querySelector(".ytd-video-owner-renderer #channel-name"))?.textContent||"").trim().toLowerCase(),o=Array.from(document.querySelectorAll("ytd-badge-supported-renderer, .ytd-badge-supported-renderer")).map(E=>E.textContent||"").join(" ").toLowerCase(),a=o.includes("buy or rent")||o.includes("free with ads")||o.includes("youtube movies")||o.includes("primetime"),c=Ye.some(E=>s.includes(E)),l=(document.querySelector('meta[itemprop="genre"]')?.content||"").toLowerCase(),r=/\b(?:film|movie|movies|shows|drama|comedy|animation)\b/i.test(l),h=(document.querySelector("#description-inline-expander, #description-inner, ytd-watch-metadata #description")?.textContent||"").slice(0,800),p=/\b(?:starring|directed\s+by|imdb|tmdb|web\s*series|netflix|prime\s+video|jiohotstar|hotstar|sonyliv|zee5|tvf|full\s+episode)\b/i.test(h),m=e.toLowerCase(),g=e.match(/\bS(?:eason)?\s*(\d{1,2})[\s.\-_:x]*E(?:pisode|p)?\s*(\d{1,3})\b/i),u=e.match(/\bSeason\s*(\d{1,2})\b/i),x=e.match(/\b(?:Episode|Ep\.?)\s*(\d{1,3})\b/i),w=g?parseInt(g[1],10):u?parseInt(u[1],10):null,d=g?parseInt(g[2],10):x?parseInt(x[1],10):null,y=!!(w||d)||Ge.some(E=>m.includes(E)),f=Xe.some(E=>m.includes(E)),b=/[\(\[]\s*(?:19|20)\d{2}\s*[\)\]]/.test(e),v=!a&&Qe.test(e),C=a||!v&&(c||y||f||b||r||p),k=null,M=e.match(/[\(\[]\s*((?:19|20)\d{2})\s*[\)\]]/);M&&(k=parseInt(M[1],10));let A=e;A=A.replace(/\s*\|\s*(?:Rotten Tomatoes|Movieclips|FilmSpot|Sony Pictures|Warner Bros|Universal|Paramount|Netflix|Prime Video|Amazon Prime|JioHotstar|Hotstar|SonyLIV|Zee5|TVF|HBO|Apple TV|Official\s+(?:Trailer|Teaser|Promo|Clip)|Web\s*Series|Season\s*\d+|Episode\s*\d+|Ep\.?\s*\d+).*$/i,""),A=A.replace(/\s*[-–|:]?\s*\bS(?:eason)?\s*\d{1,2}[\s.\-_:x]*E(?:pisode|p)?\s*\d{1,3}\b.*$/i,"").replace(/\s*[-–|:]?\s*\b(?:Season|Episode|Ep\.?)\s*\d+\b.*$/i,"").replace(/\s*[\(\[]?\s*(?:Official\s+)?(?:Final\s+|Main\s+|Teaser\s+|Extended\s+)?(?:Trailer|Teaser|Sneak\s+Peek|Featurette|Promo|Clip|Scene|Movie\s+Clip|Best\s+Scene|Ending\s+Scene|Opening\s+Scene|Preview|B-Roll)(?:\s*#?\d+)?\s*[\)\]]?/gi,"").replace(/\s*[\(\[]?\s*(?:4K|HD|1080p|720p|Ultra\s*HD|Remastered|IMAX|Dolby)\s*[\)\]]?/gi,"").replace(/\s*[\(\[]?\s*(?:Full\s+Movie|Complete\s+Film|Full\s+Episode|Web\s*Series|Hindi\s+Dubbed|Dual\s+Audio|In\s+Hindi|Hindi)\s*[\)\]]?/gi,"").replace(/\s*[\(\[]\s*(?:19|20)\d{2}\s*[\)\]]/g,"").replace(/\s*-\s*Movie\s*(?:HD|4K)?/gi,"").replace(/^[\s"'\-:–—|]+|[\s"'\-:–—|]+$/g,"").trim(),A.length<2&&(A=e);let R=/\b(?:full\s+movie|complete\s+film|movie\s+clip)\b/i.test(e),D=y?"tv":R?"movie":null;return console.log(`[wos:youtube] Raw: "${e}" \u2192 Cleaned: "${A}" (type: ${D||"multi"}, isMovieContent: ${C})`),{title:A,type:D,year:k,season:w,episode:d,platform:"youtube",isNonMovieContent:!C}}};var ge={name:"generic",matches(){return!0},detect(){let i=null,e=null,t=null,n=null,s=null,o=document.querySelectorAll('script[type="application/ld+json"]');for(let r of o)try{let h=JSON.parse(r.textContent),p=Array.isArray(h)?h[0]:h["@graph"]?h["@graph"][0]:h;if(p?.name&&(p["@type"]?.includes?.("Movie")||p["@type"]?.includes?.("TV")||p["@type"]?.includes?.("Video"))){i=p.name,e=p["@type"]?.includes?.("TV")?"tv":"movie",p.datePublished&&(t=new Date(p.datePublished).getFullYear());break}}catch{}if(!i){let r=document.querySelector('meta[property="og:title"], meta[name="twitter:title"], meta[name="title"], meta[itemprop="name"]');r?.content&&r.content.trim().length>1&&(i=r.content.trim())}if(!e){let r=document.querySelector('meta[property="og:type"]')?.content?.toLowerCase()||"";r.includes("movie")||r.includes("film")?e="movie":(r.includes("tv")||r.includes("series")||r.includes("episode"))&&(e="tv")}if(!i){let r=L();if(r){let h=r.closest('.player, #player, .video-player, #video-player, .jwplayer, .video-js, main, article, section, [role="main"]');if(h){let p=h.querySelector("h1, h2, .title, .video-title, .entry-title");p&&p.textContent.trim().length>2&&(i=p.textContent.trim())}}}if(!i){let r=document.querySelector("h1.entry-title, h1.movie-title, .post-title h1, h1.title, h1");r&&r.textContent.trim().length>2&&(i=r.textContent.trim())}if(i||(i=document.title?document.title.trim():null),!i)return null;let a=i;if(a=a.replace(/\.(mp4|mkv|avi|mov|wmv|flv|webm|m4v)\b/gi,""),!t){let r=a.match(/[\(\[\b\s]((?:19|20)\d{2})[\)\]\b\s]/);r&&(t=parseInt(r[1],10))}let c=a.match(/(?:S(?:eason\s*)?(\d+)[.\s_-]*E(?:pisode\s*)?(\d+)|Season\s*(\d+).*?Episode\s*(\d+))/i);c&&(e="tv",n=parseInt(c[1]||c[3],10),s=parseInt(c[2]||c[4],10));try{let r=window.location.hostname.replace(/^www\./i,""),h=r.split(".")[0];if(h&&h.length>2){let p=r.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),m=h.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");a=a.replace(new RegExp(`\\s*[-\u2013|:]?\\s*(?:on\\s+)?(?:${p}|${m})\\b.*$`,"i"),"").replace(new RegExp(`\\s+on\\s+${m}\\b.*$`,"i"),"")}}catch{}a=a.replace(/^(?:Watch\s+|Watch\s+Online\s+|Stream\s+|Streaming\s+|Download\s+)+/i,""),a=a.replace(/\s*[-–|:]\s*(?:on\s+)?(?:Cinejoy|123movies|Gomovies|Fmovies|Soap2day|Bflix|Lookmovie|Sflix|Filmyzilla|Moviesda|Vegamovies|Katmoviehd|Todaypk).*$/i,"").replace(/\s+on\s+[A-Za-z0-9\-\.]+(?:\.(?:pk|to|is|ru|cx|com|net|org|cc|gd))?\s*$/i,""),a=a.replace(/\s*[-–|:]\s*(Watch\s+Online|Stream\s+Online|Watch\s+Free|Free\s+HD|Full\s+Movie|Full\s+Episode|HD\s*Online).*$/i,"").replace(/\s*[-–|]\s*(Disney\+?|Hulu|HBO|Peacock|YouTube|Crunchyroll).*$/i,"").replace(/\s*[\(\[]?\s*(?:Full\s+Movie|Full\s+Episode|Watch\s+Online|Free\s+Online|Online\s+Free|Free\s+HD|Hindi\s+Dubbed|Dual\s+Audio|English\s+Subbed|HD\s*Rip|Web-?DL|WebRip|BluRay|BRRip|BDRip|DVDRip|1080p|720p|480p|4K|2160p|UHD|HDR|HDRip|CAMRip|HQ|x264|x265|HEVC|AAC)\s*[\)\]]?/gi,"").replace(/[\(\[]\s*(?:19|20)\d{2}\s*[\)\]]/g,"").replace(/\s*[-–|:]?\s*(?:S\d+E\d+|Season\s*\d+|Episode\s*\d+).*$/i,"").replace(/^[\s"'\-:–—]+|[\s"'\-:–—]+$/g,"").trim(),(!a||a.length<2)&&(a=i),console.log(`[wos:generic] Raw: "${i}" \u2192 Cleaned: "${a}" (year: ${t||"none"}, type: ${e||"unknown"})`);let l=/(^|\.)((music\.youtube\.com)|(open\.spotify\.com)|(music\.apple\.com)|(soundcloud\.com)|(tidal\.com)|(deezer\.com))$/i.test(window.location.hostname);return{title:a,type:e,year:t,season:n,episode:s,platform:"generic",platformId:null,isNonMovieContent:l}}};var Ze=[he,pe,me,fe,ge];function we(){let i=window.location.hostname;for(let e of Ze)if(e.matches(i))try{let t=e.detect();if(t?.title)return console.log(`[wos] title detected via ${e.name}:`,t),t}catch(t){console.warn(`[wos] ${e.name} detector error:`,t)}return null}if(typeof window.__wosCleanup=="function")try{window.__wosCleanup()}catch{}document.querySelectorAll("wos-overlay, wos-floating-trigger").forEach(i=>{try{i.remove()}catch{}});(()=>{let i=new U;i.mount();let e=new Y,t=null,n=window.location.href,s=null,o=new j(()=>r());o.mount(),i.onHide=()=>o.setOverlayOpen(!1),i.onRescan=async()=>{if(!(!i._fullCast||i._fullCast.length===0)){i.setLoading(i._title||"Scanning shot\u2026");try{let d=q(),y=F(),f=[],b=null;d&&(b=await e.analyzeFrame(d,i._fullCast,y?.subtitleCue,y?.recentDialogue,i._indexTitleKey||i._title,{forceHiRes:!0}),b&&b.matches&&b.matches.length>0&&(f=b.matches)),f.length===0&&(f=i._fullCast.slice(0,3).map(v=>({...v,isSceneLead:!0,matchType:"top_billed",matchLabel:"Top Billed",confidence:"low"}))),i.setResults({title:i._title,titleKey:i._indexTitleKey,matches:f,mode:b?.mode||"top_billed",confidence:b?.confidence||"low",isDrmBlocked:!!b?.isDrmBlocked,faceCount:b?.faceCount||0,fullCast:i._fullCast,season:i._season,episode:i._episode,videoInfo:y,durationMs:b?.durationMs||null})}catch(d){console.warn("[wos] re-scan error:",d),i.setResults({title:i._title,matches:i._fullCast.slice(0,3).map(y=>({...y,isSceneLead:!0,matchType:"top_billed",matchLabel:"Top Billed",confidence:"low"})),mode:"top_billed",confidence:"low",fullCast:i._fullCast})}}};function a(){i.show(),o.setOverlayOpen(!0),chrome.runtime.sendMessage({type:S.REQUEST_IDENTIFY})}function c(){i.hide(),o.setOverlayOpen(!1),chrome.runtime.sendMessage({type:S.HIDE_OVERLAY})}let l=0;function r(){let d=Date.now();d-l<250||(l=d,i.isOpen()?c():a())}setInterval(()=>{if(i.isOpen()){let d=F();d&&i.updateVideoTime(d)}},1e3);let h=null;document.addEventListener("seeked",d=>{d.target&&d.target.tagName==="VIDEO"&&(clearTimeout(h),h=setTimeout(()=>{i.isOpen()&&i.onSeek(d.target.currentTime)},500))},!0),document.addEventListener("pause",async d=>{if(d.target&&d.target.tagName==="VIDEO")try{let{wosAutoPause:y=!1}=await chrome.storage.local.get("wosAutoPause");if(y&&!i.isOpen()){let f=d.target;(!f.duration||f.duration>25)&&r()}}catch{}},!0);let p=d=>{if(d.key==="Escape"&&i.isOpen()&&i.shadow?.activeElement){d.preventDefault(),c();return}let y=d.code==="KeyW"||d.key&&d.key.toLowerCase()==="w",f=d.altKey&&y&&!d.ctrlKey&&!d.metaKey,b=d.metaKey&&d.shiftKey&&y;(f||b)&&(d.preventDefault(),d.stopPropagation(),r())};window.addEventListener("keydown",p,!0);let m=(d,y,f)=>{switch(d.type){case S.PING:f({ok:!0});break;case S.GET_TITLE:{let b=we()||{},v=b.title||null;v&&v!==t&&(ee(),t=v);let C=ue(),k=F();n=window.location.href,f({title:b.title||null,type:b.type||null,year:b.year||null,platform:b.platform||null,isNonMovieContent:!!b.isNonMovieContent,season:b.season??C.season??null,episode:b.episode??C.episode??null,videoInfo:k});break}case S.SHOW_OVERLAY:i.show(),o.setOverlayOpen(!0),f({ok:!0});break;case S.HIDE_OVERLAY:i.hide(),o.setOverlayOpen(!1),f({ok:!0});break;case S.UPDATE_RESULTS:if(d.error)i.setError(i._friendlyError?.(d.error)||d.error),f({ok:!0});else{let b=d.fullCast||[];(!d.matches||d.matches.length===0)&&b.length>0&&(d.matches=b.slice(0,3).map(v=>({...v,isSceneLead:!0,matchType:"top_billed",matchLabel:"Top Billed",confidence:"low"})),d.mode="top_billed",d.confidence="low"),i.setResults(d),f({ok:!0,staged:b.length>0&&!d.needsManualSearch})}return!0;case S.CAST_INDEXED:{let b=i._indexTitleKey||String(i._title||"").toLowerCase().replace(/[^a-z0-9]+/g,"-");if(d.titleKey&&b&&d.titleKey!==b){f({ok:!0,ignored:!0});break}i._isIndexing=!1,console.log(`[wos] Cast indexing complete (${d.indexed} actors). Re-scanning active frame...`),i.isOpen()&&i._fullCast&&i._fullCast.length>0&&(async()=>{if(i.currentView!=="onscreen")return;let v=q();if(!v){i._renderCurrentView();return}let C=F();try{let k=await e.analyzeFrame(v,i._fullCast,C?.subtitleCue,C?.recentDialogue,i._indexTitleKey||i._title,{forceHiRes:!0});if(!i.isOpen()||i.currentView!=="onscreen")return;k?.matches&&k.matches.length>0&&k.mode==="face_detected"?(console.log("[wos] Updating overlay with newly indexed face matches:",k.matches.map(M=>M.name)),i.setResults({title:i._title,titleKey:i._indexTitleKey,matches:k.matches,mode:k.mode,confidence:k.confidence,isDrmBlocked:!!k.isDrmBlocked,fullCast:i._fullCast,season:i._season,episode:i._episode,videoInfo:C,durationMs:k.durationMs||null,onnxReady:!0})):i._renderCurrentView()}catch(k){console.warn("[wos] Initial scene scan failed:",k)}})(),f({ok:!0});break}default:break}return!0};chrome.runtime.onMessage.addListener(m);let g=!1,u=setInterval(async()=>{if(document.visibilityState!=="visible"||!i.isOpen()||i.currentView!=="onscreen"||g)return;let d=q();if(!(!d||d.tagName==="VIDEO"&&d.paused||!i._fullCast||i._fullCast.length===0)){g=!0;try{let y=F(),f=await e.analyzeFrame(d,i._fullCast,y?.subtitleCue,y?.recentDialogue,i._indexTitleKey||i._title);if(f?.matches&&f.matches.length>0&&f.mode==="face_detected"){let b=(i._matches||[]).map(C=>C.id).sort().join(","),v=f.matches.map(C=>C.id).sort().join(",");b!==v&&(console.log(`[wos] \u26A1 Scene change detected (${f.durationMs}ms)! Updating on-screen actors:`,f.matches.map(C=>C.name)),i.setResults({title:i._title,titleKey:i._indexTitleKey,matches:f.matches,mode:f.mode,confidence:f.confidence,isDrmBlocked:!!f.isDrmBlocked,faceCount:f.faceCount||0,fullCast:i._fullCast,season:i._season,episode:i._episode,videoInfo:y,durationMs:f.durationMs||null}))}}catch(y){console.warn("[wos] Scene sync scan error:",y)}finally{g=!1}}},2e3);function x(){clearTimeout(s),s=setTimeout(()=>{let d=window.location.href;d!==n&&(n=d,t=null,ee(),i.isOpen()?(i.setLoading("Detecting title\u2026"),chrome.runtime.sendMessage({type:S.REQUEST_IDENTIFY}).catch(()=>{})):chrome.runtime.sendMessage({type:S.RESET_STATE}).catch(()=>{}))},550)}let w=d=>{d.target&&d.target.tagName==="VIDEO"&&window.location.href!==n&&x()};window.addEventListener("yt-navigate-finish",x),window.addEventListener("popstate",x),document.addEventListener("playing",w,!0),window.__wosCleanup=()=>{clearInterval(u),clearTimeout(s);try{i.unmount()}catch{}try{o.unmount()}catch{}document.querySelectorAll("wos-overlay, wos-floating-trigger").forEach(d=>{try{d.remove()}catch{}}),window.removeEventListener("keydown",p,!0),window.removeEventListener("yt-navigate-finish",x),window.removeEventListener("popstate",x),document.removeEventListener("playing",w,!0),chrome.runtime.onMessage.removeListener(m)}})();})();
