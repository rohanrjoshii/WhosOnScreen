(()=>{var E={PING:"wos:ping",GET_TITLE:"wos:get-title",SHOW_OVERLAY:"wos:show-overlay",HIDE_OVERLAY:"wos:hide-overlay",UPDATE_RESULTS:"wos:update-results",SEARCH_TITLE:"wos:search-title",SAVE_API_KEY:"wos:save-api-key",RESET_STATE:"wos:reset-state",GET_PERSON_DETAILS:"wos:get-person-details",CAST_INDEXED:"wos:cast-indexed",CAPTURE_VISIBLE_VIDEO:"wos:capture-visible-video",TITLE_DETECTED:"wos:title-detected",REQUEST_IDENTIFY:"wos:request-identify",IDENTIFY_SONG:"wos:identify-song",START_CAPTURE:"wos:start-capture",STOP_CAPTURE:"wos:stop-capture",COMPUTE_EMBEDDINGS:"wos:compute-embeddings",MATCH_FACES:"wos:match-faces",RECORD_AND_IDENTIFY_SONG:"wos:record-and-identify-song",CLEAR_CAST_CACHE:"wos:clear-cast-cache",INDEX_CAST:"wos:index-cast",INDEX_CAST_DONE:"wos:index-cast-done",RECOGNIZE_FACES:"wos:recognize-faces",RECOGNIZE_RESULT:"wos:recognize-result",FRAME_CAPTURED:"wos:frame-captured",CAPTURE_ERROR:"wos:capture-error",FACES_DETECTED:"wos:faces-detected",EMBEDDINGS_READY:"wos:embeddings-ready",MATCH_RESULTS:"wos:match-results"};var J=`/* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
   WhosOnScreen \u2013 Prime Video X-Ray Native Player Drawer
   
   True Prime X-Ray Experience:
   - Docks to the LEFT of the player / screen, full-height, flush to edge
   - Deep cinematic black glass with edge fade (no floating extension bubbles)
   - One primary list: "IN THIS SCENE"
   - Spacious actor rows: photo + bold white name + quiet character
   - Zero badge spam
   - Detail view only when clicked
   \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */

@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

:host {
  --wos-bg:                 rgba(8, 10, 15, 0.96);
  --wos-surface-hover:      rgba(255, 255, 255, 0.05);
  --wos-border:             rgba(255, 255, 255, 0.08);
  --wos-border-subtle:      rgba(255, 255, 255, 0.05);
  --wos-text-primary:       #f8fafc;
  --wos-text-secondary:     #94a3b8;
  --wos-text-muted:         #64748b;
  --wos-font:               -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --wos-panel-width:        380px;

  all: initial;
  color-scheme: dark;
  font-family: var(--wos-font);
  color: var(--wos-text-primary);
  font-size: 13px;
  line-height: 1.5;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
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
  color: var(--wos-text-muted);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  opacity: 0.35;
  transition: opacity 150ms ease, color 150ms ease;
  flex-shrink: 0;
}

.wos-search-toggle:hover {
  opacity: 1;
  color: var(--wos-text-primary);
}

.wos-close-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  border-radius: 8px;
  color: var(--wos-text-muted);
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
  align-items: center;
  gap: 10px;
  padding: 10px 24px;
  background: rgba(0, 0, 0, 0.4);
  border-bottom: 1px solid var(--wos-border);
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
  gap: 22px;
  padding: 4px 6px 20px;
  animation: wosFadeInUp 200ms cubic-bezier(0.16, 1, 0.3, 1);
}

.wos-detail-back-btn {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  color: var(--wos-text-secondary);
  font-family: var(--wos-font);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  padding: 5px 12px 5px 8px;
  transition: all 160ms cubic-bezier(0.16, 1, 0.3, 1);
}

.wos-detail-back-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.16);
  color: var(--wos-text-primary);
  transform: translateX(-2px);
}

.wos-detail-hero {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 4px 0;
}

.wos-detail-photo {
  width: 80px;
  height: 80px;
  border-radius: 18px;
  object-fit: cover;
  border: 1.5px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
  flex-shrink: 0;
}

.wos-detail-photo-placeholder {
  width: 80px;
  height: 80px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.08);
  border: 1.5px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.85);
  font-weight: 600;
  font-size: 28px;
  flex-shrink: 0;
}

.wos-detail-hero-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.wos-detail-name {
  font-size: 21px;
  font-weight: 600;
  letter-spacing: -0.025em;
  color: var(--wos-text-primary);
  margin: 0;
  line-height: 1.22;
}

.wos-detail-role {
  font-size: 13.5px;
  color: var(--wos-text-secondary);
  margin-top: 3px;
  font-weight: 400;
  letter-spacing: -0.005em;
}

.wos-detail-submeta {
  font-size: 12px;
  font-weight: 400;
  color: var(--wos-text-muted);
  margin-top: 6px;
  letter-spacing: 0.01em;
}

.wos-detail-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wos-detail-section-title {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--wos-text-muted);
}

.wos-detail-bio {
  font-size: 13px;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.72);
  margin: 0;
  letter-spacing: -0.005em;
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
  color: #38bdf8;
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

/* Filmography credits */
.wos-film-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.wos-film-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  cursor: pointer;
  border-radius: 10px;
  transition: transform 180ms ease;
}

.wos-film-card:hover {
  transform: translateY(-3px);
}

.wos-film-poster-wrap {
  position: relative;
  width: 100%;
  aspect-ratio: 2/3;
  border-radius: 10px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
  transition: border-color 150ms ease, box-shadow 150ms ease;
}

.wos-film-card:hover .wos-film-poster-wrap {
  border-color: rgba(255, 255, 255, 0.25);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.65);
}

.wos-film-poster {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.wos-film-poster-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: linear-gradient(135deg, rgba(30, 41, 59, 0.6) 0%, rgba(15, 23, 42, 0.8) 100%);
  color: rgba(255, 255, 255, 0.6);
  padding: 8px;
  box-sizing: border-box;
}

.wos-film-icon {
  font-size: 20px;
  opacity: 0.8;
}

.wos-film-poster-text {
  font-size: 9px;
  text-align: center;
  font-weight: 500;
  line-height: 1.2;
  word-break: break-word;
  color: rgba(255, 255, 255, 0.7);
}

.wos-film-rating-badge {
  position: absolute;
  top: 5px;
  right: 5px;
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(4px);
  color: #fbbf24;
  font-size: 9px;
  font-weight: 700;
  padding: 2px 5px;
  border-radius: 4px;
  border: 1px solid rgba(251, 191, 36, 0.25);
}

.wos-film-type-badge {
  position: absolute;
  bottom: 5px;
  left: 5px;
  background: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(4px);
  color: var(--wos-text-primary);
  font-size: 8.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 1px 4px;
  border-radius: 3px;
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.wos-film-title {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--wos-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

.wos-film-sub {
  font-size: 10px;
  color: var(--wos-text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* External links styled pills */
.wos-detail-links {
  display: flex;
  gap: 10px;
  padding-top: 16px;
  border-top: 1px solid var(--wos-border-subtle);
}

.wos-detail-link {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 500;
  text-decoration: none;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: var(--wos-text-primary);
  transition: all 160ms cubic-bezier(0.16, 1, 0.3, 1);
}

.wos-detail-link:hover {
  background: rgba(255, 255, 255, 0.09);
  border-color: rgba(255, 255, 255, 0.18);
  transform: translateY(-1px);
}

.wos-tmdb-link:hover {
  border-color: rgba(1, 180, 228, 0.45);
  box-shadow: 0 0 12px rgba(1, 180, 228, 0.15);
}

.wos-imdb-link:hover {
  border-color: rgba(245, 197, 24, 0.45);
  box-shadow: 0 0 12px rgba(245, 197, 24, 0.15);
}

.wos-link-icon {
  font-size: 13px;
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
`;function ee(){try{let e=pe();if(e)return e}catch(e){console.warn("[wos:now-playing] MediaSession error:",e)}let i=[me,fe,ge,we,ye,be,xe,ve];for(let e of i)try{let t=e();if(t&&t.title)return t}catch{}try{let e=_e();if(e)return e}catch{}return null}function pe(){if(!navigator.mediaSession)return null;let i=location.hostname;if(!["music.youtube.com","open.spotify.com","music.apple.com","soundcloud.com","music.amazon","tidal.com","deezer.com"].some(r=>i===r||i.endsWith(`.${r}`))&&document.querySelector("video"))return null;let t=navigator.mediaSession.metadata;if(!t||!t.title)return null;let n=null;t.artwork&&t.artwork.length>0&&(n=[...t.artwork].sort((a,c)=>{let l=parseInt(a.sizes?.split("x")[0])||0;return(parseInt(c.sizes?.split("x")[0])||0)-l})[0]?.src||null);let o=!0;navigator.mediaSession.playbackState==="paused"?o=!1:navigator.mediaSession.playbackState==="none"&&(o=[...document.querySelectorAll("audio, video")].some(a=>!a.paused&&a.currentTime>0));let s="media-session";return i.includes("music.youtube.com")?s="youtube-music":i.includes("youtube.com")?s="youtube":i.includes("spotify.com")?s="spotify":i.includes("music.apple.com")?s="apple-music":i.includes("soundcloud.com")?s="soundcloud":i.includes("music.amazon")?s="amazon-music":i.includes("tidal.com")?s="tidal":i.includes("deezer.com")&&(s="deezer"),{title:t.title.trim(),artist:(t.artist||"Unknown Artist").trim(),album:t.album?t.album.trim():null,artworkUrl:n,source:s,isPlaying:o}}function me(){if(!location.hostname.includes("music.youtube.com"))return null;let i=document.querySelector("ytmusic-player-bar .title.ytmusic-player-bar, .content-info-wrapper .title"),e=document.querySelector("ytmusic-player-bar .byline.ytmusic-player-bar a, .content-info-wrapper .byline a, ytmusic-player-bar .subtitle .byline a"),t=document.querySelector("ytmusic-player-bar .image img, ytmusic-player-bar img.image"),n=i?.textContent?.trim();if(!n)return null;let o=document.querySelector("video");return{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"youtube-music",isPlaying:o?!o.paused:!0}}function fe(){if(!location.hostname.includes("youtube.com")||location.hostname.includes("music.youtube.com"))return null;let i=document.querySelectorAll("#info-rows ytd-info-row-renderer, ytd-video-description-music-section-renderer ytd-info-row-renderer"),e=null,t=null;if(i.forEach(g=>{let d=(g.querySelector("#title")?.textContent?.trim()||g.querySelector(".ytd-info-row-renderer:first-child")?.textContent?.trim()||"").toLowerCase(),u=g.querySelector("#default-metadata yt-formatted-string")?.textContent?.trim()||g.querySelector("#default-metadata a")?.textContent?.trim()||"";(d==="song"||d.includes("song"))&&u&&(e=u),(d==="artist"||d.includes("artist"))&&u&&(t=u)}),e){let g=document.querySelector("video");return{title:e,artist:t||"Unknown Artist",album:null,artworkUrl:null,source:"youtube",isPlaying:g?!g.paused:!0}}if(!((document.querySelector('meta[itemprop="genre"]')?.content?.toLowerCase()||"")==="music"))return null;let r=document.querySelector("h1.ytd-watch-metadata yt-formatted-string, #title h1 yt-formatted-string, #info-contents h1")?.textContent?.trim(),a=document.querySelector("#owner #channel-name yt-formatted-string a, ytd-video-owner-renderer #channel-name a")?.textContent?.trim();if(!r)return null;let c=r,l=a||"Unknown Artist",p=r.match(/^(.+?)\s*[-–—]\s*(.+)$/);p&&(l=p[1].trim(),c=p[2].trim()),c=c.replace(/\s*\(?\s*(Official\s*)?(Music\s*)?Video\s*\)?\s*/gi,"").replace(/\s*\[?\s*(Official\s*)?(Audio|Lyric|Lyrics)\s*\]?\s*/gi,"").replace(/\s*\|\s*.+$/,"").trim();let m=document.querySelector("video");return{title:c||r,artist:l,album:null,artworkUrl:null,source:"youtube",isPlaying:m?!m.paused:!0}}function ge(){if(!location.hostname.includes("open.spotify.com"))return null;let i=document.querySelector('[data-testid="now-playing-widget"] [data-testid="context-item-link"], .Root__now-playing-bar [data-testid="context-item-info-title"]'),e=document.querySelector('[data-testid="now-playing-widget"] [data-testid="context-item-info-artist"], .Root__now-playing-bar span[data-testid="context-item-info-subtitles"] a'),t=document.querySelector('[data-testid="now-playing-widget"] img, .Root__now-playing-bar img.cover-art-image'),n=i?.textContent?.trim();return n?{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"spotify",isPlaying:!document.querySelector('[data-testid="control-button-playpause"] [data-testid="play-icon"]')}:null}function we(){if(!location.hostname.includes("music.apple.com"))return null;let i=document.querySelector(".web-chrome-playback-lcd__song-name-scroll-inner, .lcd-meta__primary"),e=document.querySelector(".web-chrome-playback-lcd__sub-copy-scroll-inner a, .lcd-meta__secondary a"),t=document.querySelector(".web-chrome-playback-lcd__artwork img, .player-artwork img"),n=i?.textContent?.trim();return n?{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"apple-music",isPlaying:!0}:null}function ye(){if(!location.hostname.includes("soundcloud.com"))return null;let i=document.querySelector('.playbackSoundBadge__titleLink span[aria-hidden="true"], .playbackSoundBadge__title span'),e=document.querySelector(".playbackSoundBadge__lightLink"),t=document.querySelector(".playbackSoundBadge .sc-artwork span"),n=i?.textContent?.trim();if(!n)return null;let o=null;if(t){let r=t.style.backgroundImage?.match(/url\("?(.+?)"?\)/);r&&(o=r[1])}return{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:o,source:"soundcloud",isPlaying:!!document.querySelector(".playControl.playing")}}function be(){if(!location.hostname.includes("music.amazon"))return null;let i=document.querySelector('[class*="playerControls"] [class*="trackTitle"], .nowPlayingDetail .trackTitle'),e=document.querySelector('[class*="playerControls"] [class*="artistLink"], .nowPlayingDetail .trackArtist a'),t=document.querySelector('[class*="playerControls"] img[class*="artwork"], .nowPlayingDetail img'),n=i?.textContent?.trim();return n?{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"amazon-music",isPlaying:!0}:null}function xe(){if(!location.hostname.includes("tidal.com"))return null;let i=document.querySelector('[data-test="footer-track-title"], .now-playing__name'),e=document.querySelector('[data-test="footer-track-artists"] a, .now-playing__artists a'),t=document.querySelector('[data-test="current-media-imagery"] img, .now-playing__artwork img'),n=i?.textContent?.trim();return n?{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"tidal",isPlaying:!0}:null}function ve(){if(!location.hostname.includes("deezer.com"))return null;let i=document.querySelector(".track-link .track-link-text, .player-track-title a"),e=document.querySelector(".track-link-container .track-link:last-child .track-link-text, .player-track-artist a"),t=i?.textContent?.trim();return t?{title:t,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:null,source:"deezer",isPlaying:!0}:null}function _e(){let e=Array.from(document.querySelectorAll("audio")).find(s=>!s.paused&&s.currentTime>0);if(!e)return null;let t=e.closest('[class*="player"], [id*="player"], [class*="track"], [class*="song"]'),n=null,o=null;if(t){let s=t.querySelector('[class*="title"], [class*="name"], h3, h4'),r=t.querySelector('[class*="artist"], [class*="author"], [class*="subtitle"]');n=s?.textContent?.trim(),o=r?.textContent?.trim()}return n?{title:n,artist:o||"Unknown Artist",album:null,artworkUrl:null,source:"generic",isPlaying:!0}:null}var O="wos_mc_";function te(){try{return location.origin||"extension"}catch{return"extension"}}function ke(i){return i?i.replace(/[\(\[](?:official\s*(?:video|audio|music\s*video|lyric\s*video|hd|4k)?|audio|lyrics?|visualizer|video|hd|4k)[\)\]]/gi,"").replace(/[\(\[](?:feat\.|ft\.|with)[^\)\]]+[\)\]]/gi,"").replace(/\s*\|\s*.*$/g,"").replace(/\s+/g," ").trim():""}function Ce(i){return i?i.replace(/[\(\[](?:feat\.|ft\.|with)[^\)\]]+[\)\]]/gi,"").replace(/\s*-\s*Topic$/i,"").replace(/\s+/g," ").trim():""}var Y=class{constructor(){this._mem=new Map,this._persisted=new Map;try{chrome.storage.onChanged.addListener((e,t)=>{if(t!=="local")return;Object.entries(e).some(([o,s])=>o.startsWith(O)&&s.newValue===void 0)&&this.clearMemory()})}catch{}}_makeTimeKey(e,t){let n=Math.floor((t||0)/15),o=(e||"general").toLowerCase().replace(/[^a-z0-9]+/g,"-");return`${te()}|${o}:t${n}`}async getSongAtTime(e,t){if(typeof t!="number"||isNaN(t))return null;let n=this._makeTimeKey(e,t),o=Date.now();if(this._mem.has(n)){let r=this._mem.get(n);if(o<=r.expiresAt)return r.song;this._mem.delete(n)}let s=O+n;try{let a=(await chrome.storage.local.get(s))[s];return a?o>a.expiresAt?(chrome.storage.local.remove(s),null):(this._mem.set(n,a),this._persisted.set(n,a),a.song):null}catch{return null}}async cacheSongAtTime(e,t,n,o=12096e5){if(!n||!n.title)return;let s=Date.now(),r={...n,title:ke(n.title)||n.title,artist:Ce(n.artist)||n.artist},a={song:r,expiresAt:s+o},c=Math.max(0,Math.floor((t||0)/15)),l=`${te()}|${(e||"general").toLowerCase().replace(/[^a-z0-9]+/g,"-")}`,p=[c],m={},g=!1;for(let d of p){let u=`${l}:t${d}`,f=this._persisted.get(u)||this._mem.get(u);this._mem.set(u,a),(!f||f.expiresAt<=s||!Se(f.song,r))&&(m[O+u]=a,g=!0)}if(g)try{await chrome.storage.local.set(m);for(let d of Object.keys(m))this._persisted.set(d.slice(O.length),a)}catch(d){console.warn("[wos:music-cache] Storage set error:",d)}}clearMemory(){this._mem.clear(),this._persisted.clear()}};function Se(i,e){return i?.title===e?.title&&i?.artist===e?.artist&&(i?.album||null)===(e?.album||null)&&(i?.source||null)===(e?.source||null)}var F=new Y;function X(i=document){let e=[];try{let t=i.querySelectorAll("video");for(let n of t)e.push(n)}catch{}try{let t=i.querySelectorAll("*");for(let n of t)n.shadowRoot&&e.push(...X(n.shadowRoot))}catch{}return e}function L(){let i=X(document);try{let o=Array.from(document.querySelectorAll("iframe"));for(let s of o)try{let r=s.contentDocument||s.contentWindow?.document;r&&i.push(...X(r))}catch{}}catch{}if(i.length===0)return null;let e=i.filter(o=>{try{let s=o.getBoundingClientRect();return s.width>=160&&s.height>=90}catch{return!1}});if(e.length===0)return i[0]||null;let t=e.find(o=>!o.paused&&o.currentTime>0);if(t)return t;let n=e.map(o=>{let s=o.getBoundingClientRect(),r=s.width*s.height,a=s.top<window.innerHeight&&s.bottom>0&&s.left<window.innerWidth&&s.right>0,c=!!(o.currentSrc||o.src||o.querySelector("source")),l=r+(a?1e6:0)+(c?5e5:0);return{video:o,score:l}});return n.sort((o,s)=>s.score-o.score),n[0]?.video||e[0]}function $(){let i=L();if(i)return i;let t=Array.from(document.querySelectorAll("iframe")).filter(o=>{try{let s=o.getBoundingClientRect();return s.width>=280&&s.height>=150&&s.top<window.innerHeight&&s.bottom>0}catch{return!1}});if(t.length>0)return t.sort((o,s)=>{let r=o.getBoundingClientRect(),a=s.getBoundingClientRect();return a.width*a.height-r.width*r.height}),t[0];let n=Array.from(document.querySelectorAll("#player, .player, #video-player, .video-player, .jwplayer, .video-js, #player-container, .player-holder"));for(let o of n){let s=o.getBoundingClientRect();if(s.width>=280&&s.height>=150)return o}return null}function z(i){if(!i?.getBoundingClientRect)return null;let e=i.getBoundingClientRect(),t={left:e.left,top:e.top,width:e.width,height:e.height,right:e.right,bottom:e.bottom};try{let n=i.ownerDocument?.defaultView?.frameElement;for(;n;){let o=n.getBoundingClientRect();t={left:t.left+o.left,top:t.top+o.top,width:t.width,height:t.height,right:t.right+o.left,bottom:t.bottom+o.top},n=n.ownerDocument?.defaultView?.frameElement}}catch{}return t}function H(){let i=L();if(!i||isNaN(i.duration))return null;let e=Number.isFinite(i.currentTime)?i.currentTime:0,t=i.duration,n=Number.isFinite(t)&&t>0;return{currentTime:e,duration:n?t:null,formattedTime:ne(e),formattedDuration:n?ne(t):"Live",progressPercent:n?Math.min(100,e/t*100):0,isPaused:i.paused,subtitleCue:Q(),recentDialogue:Ee(45)}}var B=[],G="";function ie(){B.length=0,G="",R={value:null,expiresAt:0}}function oe(){if(!document.querySelector("video, iframe"))return;let i=Q();if(!i||i===G)return;G=i;let e=L(),t=e&&e.currentTime||0,n=Date.now();B.push({videoTime:t,realTime:n,text:i}),B.length>50&&B.shift()}setInterval(oe,750);function Ee(i=45){oe();let e=L(),t=e&&e.currentTime||0,n=Date.now(),s=B.filter(a=>t>0&&Math.abs(a.videoTime-t)<=i?!0:n-a.realTime<=i*1e3).map(a=>a.text),r=Q();return r&&!s.includes(r)&&s.push(r),s.join(`
`)}var R={value:null,expiresAt:0};function Q(){let i=Date.now();if(i<R.expiresAt)return R.value;let e=[".player-timedtext",".player-timedtext-text-container",".player-timedtext-text-container span",".rendererContainer",".atvwebplayersdk-captions-overlay",".timedTextOverlay","span.timedTextOverlay",".ytp-caption-segment",".caption-window",".shaka-text-container",".bmpui-ui-subtitle-label",'[data-testid="subtitles-container"]','[data-testid="player-caption"]',".caption-style",".subtitle-text",".timedTextContainer",'[class*="timed-text"]','[class*="timedtext"]','[class*="subtitle"]','[class*="caption"]'];for(let n of e)try{let o=document.querySelector(n);if(o&&o.innerText&&o.innerText.trim().length>0){let s=o.innerText.trim();return R={value:s,expiresAt:i+250},s}}catch{}let t=Array.from(document.querySelectorAll("video"));for(let n of t)try{if(n.textTracks)for(let o=0;o<n.textTracks.length;o++){let s=n.textTracks[o];if(s.activeCues&&s.activeCues.length>0){let r=s.activeCues[0];if(r&&r.text)return R={value:r.text,expiresAt:i+250},r.text}}}catch{}return R={value:null,expiresAt:i+250},null}function se(){let i=window.location.pathname,e=document.title+" "+(document.body?.innerText?.slice(0,5e3)||""),t=i.match(/season[/-](\d+)[/-]episode[/-](\d+)/i)||i.match(/\/s(\d+)[/-]e(\d+)/i);if(t)return{season:parseInt(t[1],10),episode:parseInt(t[2],10)};let n=e.match(/(?:Season|S)\s*(\d+)[^\w\n]{1,5}(?:Episode|Ep|E)\s*(\d+)/i);if(n)return{season:parseInt(n[1],10),episode:parseInt(n[2],10)};let o=e.match(/(?:Episode|Ep)\s*(\d+)/i)||i.match(/episode[/-](\d+)/i);return o?{season:1,episode:parseInt(o[1],10)}:{season:null,episode:null}}function ne(i){if(!Number.isFinite(Number(i))||i<0)return"0:00";let e=Math.floor(i),t=Math.floor(e/3600),n=Math.floor(e%3600/60),o=e%60;return t>0?`${t}:${n.toString().padStart(2,"0")}:${o.toString().padStart(2,"0")}`:`${n}:${o.toString().padStart(2,"0")}`}var Te='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',Me='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',q=class{constructor(){this.host=null,this.shadow=null,this.panel=null,this.content=null,this.closeBtn=null,this.searchToggleBtn=null,this.titleText=null,this.searchBar=null,this.searchInput=null,this._nowPlayingInterval=null,this._lastNowPlaying=null,this.onHide=null,this.onRescan=null,this._previouslyFocused=null,this.state="hidden",this.currentView="onscreen",this.previousListView="onscreen",this._matches=[],this._fullCast=[],this._title="",this._season=null,this._episode=null,this._selectedPerson=null,this._personDetails=null,this._videoTime=null,this._isDrmBlocked=!1,this._needsApiKey=!1,this._needsManualSearch=!1,this._indexTitleKey=null,this._popularSuggestions=[]}mount(){if(this.host)return;this.host=document.createElement("wos-overlay"),this.host.setAttribute("popover","manual"),this.host.style.cssText="all: initial; position: fixed; top: 0; left: 0; width: 0; height: 0; margin: 0; padding: 0; border: 0; z-index: 2147483647; pointer-events: none;",document.documentElement.appendChild(this.host),this.shadow=this.host.attachShadow({mode:"closed"}),this._fullscreenHandler=()=>this._syncFullscreenParent(),window.addEventListener("fullscreenchange",this._fullscreenHandler),this._syncFullscreenParent();let e=document.createElement("style");e.textContent=J,this.shadow.appendChild(e),this.panel=this._buildPanel(),this.shadow.appendChild(this.panel)}_syncFullscreenParent(){if(!this.host)return;let e=document.fullscreenElement||document.documentElement;if(this.host.parentNode!==e)try{e.appendChild(this.host)}catch{this.host.parentNode!==document.documentElement&&document.documentElement.appendChild(this.host)}}unmount(){try{this.host?.hidePopover?.()}catch{}this._stopNowPlayingPolling(),this._fullscreenHandler&&(window.removeEventListener("fullscreenchange",this._fullscreenHandler),this._fullscreenHandler=null),this.host&&(this.host.remove(),this.host=null,this.shadow=null,this.panel=null)}isOpen(){return this.panel?.classList.contains("wos-visible")??!1}show(){this.panel||this.mount(),this.isOpen()||(this._previouslyFocused=document.activeElement),this.panel.inert=!1,this.panel.setAttribute("aria-hidden","false"),this.panel.classList.add("wos-visible");try{this.host.showPopover?.()}catch{}this.state="loading",this._renderLoading(),this._startNowPlayingPolling(),requestAnimationFrame(()=>this.closeBtn?.focus({preventScroll:!0}))}hide(){if(!this.panel)return;let e=this.isOpen();this.panel.classList.remove("wos-visible");try{this.host.hidePopover?.()}catch{}this.panel.setAttribute("aria-hidden","true"),this.panel.inert=!0,this.state="hidden",this._stopNowPlayingPolling(),this._selectedPerson=null,this._personDetails=null,e&&typeof this.onHide=="function"&&this.onHide(),e&&this._previouslyFocused?.isConnected&&this._previouslyFocused.focus({preventScroll:!0}),this._previouslyFocused=null}setLoading(e){this.state="loading",this.content?.setAttribute("aria-busy","true"),e&&this.titleText&&(this.titleText.textContent=e),this._renderLoading()}updateVideoTime(e){e&&(this._videoTime=e)}setResults(e,t,n){e&&typeof e=="object"&&!Array.isArray(e)?(this._matches=Array.isArray(e.matches)?e.matches:[],this._fullCast=Array.isArray(e.fullCast)?e.fullCast:[],this._title=e.title||e.detectedTitle||"",this._indexTitleKey=e.titleKey||this._normalizeTitleKey(this._title),this._season=e.season||null,this._episode=e.episode||null,this._needsManualSearch=e.needsManualSearch||!1,this._isNonMovieContent=e.isNonMovieContent||!1,this._needsApiKey=!!e.needsApiKey,this._isDrmBlocked=!!e.isDrmBlocked,this._popularSuggestions=e.popularSuggestions||[],this._durationMs=e.durationMs||null,this._mode=e.mode||null,e.videoInfo&&this.updateVideoTime(e.videoInfo)):(this._matches=Array.isArray(e)?e:[],this._fullCast=Array.isArray(t)?t:[],this._title=n||"",this._indexTitleKey=this._normalizeTitleKey(this._title),this._needsManualSearch=!1,this._needsApiKey=!1,this._popularSuggestions=[],this._durationMs=null,this._mode=null),this._matches.length===0&&this._fullCast.length>0&&(this._matches=this._fullCast.slice(0,3).map(o=>({...o,isSceneLead:!0}))),this.titleText&&(this.titleText.textContent=this._title||(this._needsManualSearch?"Who's On Screen":"X-Ray"),this.titleText.title=this._title||""),this.state="results",this.currentView="onscreen",this.previousListView="onscreen",this._selectedPerson=null,this._personDetails=null,this.content?.setAttribute("aria-busy","false"),this._renderCurrentView()}setError(e){this.state="error",this.titleText&&(this.titleText.textContent="Who's On Screen"),this.content?.setAttribute("aria-busy","false"),this._renderError(e)}_buildPanel(){let e=document.createElement("div");e.className="wos-panel",e.tabIndex=-1,e.setAttribute("role","dialog"),e.setAttribute("aria-modal","false"),e.setAttribute("aria-label","Who's On Screen X-Ray"),e.setAttribute("aria-hidden","true"),e.inert=!0;let t=document.createElement("div");t.className="wos-header";let n=document.createElement("div");n.className="wos-header-title-wrap",this.titleText=document.createElement("span"),this.titleText.className="wos-title-text",this.titleText.textContent="Who's On Screen",this.searchToggleBtn=document.createElement("button"),this.searchToggleBtn.type="button",this.searchToggleBtn.className="wos-search-toggle",this.searchToggleBtn.setAttribute("aria-label","Search or change title"),this.searchToggleBtn.title="Change title",this.searchToggleBtn.innerHTML=Me,this.searchToggleBtn.addEventListener("click",l=>{l.stopPropagation(),this._toggleSearchBar()}),n.append(this.titleText,this.searchToggleBtn),n.addEventListener("click",()=>this._toggleSearchBar());let o=document.createElement("button");o.type="button",o.className="wos-close-btn",o.setAttribute("aria-label","Close"),o.title="Close",o.innerHTML=Te,this.closeBtn=o,o.addEventListener("click",()=>{this.hide(),chrome.runtime.sendMessage({type:E.HIDE_OVERLAY})}),t.append(n,o),this.searchBar=document.createElement("div"),this.searchBar.className="wos-search-bar",this.searchBar.style.display="none",this.searchInput=document.createElement("input"),this.searchInput.className="wos-search-input",this.searchInput.type="search",this.searchInput.setAttribute("aria-label","Search movie or show title"),this.searchInput.placeholder="Search movie or show\u2026",this.searchInput.addEventListener("keydown",l=>{l.key==="Enter"&&this._handleSearchSubmit(),l.key==="Escape"&&this._toggleSearchBar(!1)});let s=document.createElement("button");s.type="button",s.className="wos-search-submit",s.textContent="Find",s.addEventListener("click",()=>this._handleSearchSubmit()),this.searchBar.append(this.searchInput,s),this.content=document.createElement("div"),this.content.className="wos-content",this.content.setAttribute("aria-live","polite"),this.content.setAttribute("aria-busy","false");let r=document.createElement("div");r.className="wos-footer";let c=(navigator.userAgentData?.platform||navigator.platform||"").toLowerCase().includes("mac");return r.innerHTML=`
      <span class="wos-footer-brand">WhosOnScreen</span>
      <span class="wos-footer-dot">\u2022</span>
      <span class="wos-footer-shortcut">${c?"\u2325W":"Alt+W"}</span>
    `,e.append(t,this.searchBar,this.content,r),e.addEventListener("keydown",l=>{if(l.key!=="Tab")return;let p=Array.from(e.querySelectorAll("button:not([disabled]), input, a[href]")).filter(d=>d.offsetParent!==null||d===this.shadow?.activeElement);if(p.length===0){l.preventDefault(),e.focus();return}let m=p[0],g=p[p.length-1];l.shiftKey&&this.shadow?.activeElement===m?(l.preventDefault(),g.focus()):!l.shiftKey&&this.shadow?.activeElement===g&&(l.preventDefault(),m.focus())}),e}_toggleSearchBar(e){if(!this.searchBar)return;let t=typeof e=="boolean"?e:this.searchBar.style.display==="none";this.searchBar.style.display=t?"flex":"none",t&&(this.searchInput.value=this._title||"",setTimeout(()=>{this.searchInput.focus(),this.searchInput.select()},50))}_switchView(e){this.currentView=e,e!=="detail"&&(this.previousListView=e),this._renderCurrentView()}_renderCurrentView(){if(this.content.innerHTML="",this.content?.setAttribute("aria-busy","false"),this.currentView==="detail"&&this._selectedPerson){this._renderActorDetail(this._selectedPerson);return}if(this._needsManualSearch||this._matches.length===0&&this._fullCast.length===0){this._renderManualSearchCard();let e=this._buildQuietMusicRow();e&&this.content.appendChild(e);return}if(this.currentView==="onscreen"){let e=this._matches&&this._matches.length>0?this._matches:[];if(e.length===0&&this._fullCast.length>0&&(e=this._fullCast.slice(0,3)),e.length===0){this._renderEmptyOnScreen();let a=this._buildQuietMusicRow();a&&this.content.appendChild(a);return}let t=document.createElement("div");t.className="wos-list-container";let n=document.createElement("div");n.className="wos-section-title";let o=document.createElement("span");if(o.className="wos-section-title-text",o.textContent="IN THIS SCENE",n.appendChild(o),this._durationMs){let a=document.createElement("span");a.className="wos-timing-badge",a.innerHTML=`<span class="wos-timing-bolt">\u26A1</span> ${this._durationMs}ms`,a.title=`Identified in ${this._durationMs} milliseconds`,n.appendChild(a)}else if(this._mode==="face_detected"||e&&e.some(a=>a.matchType==="face_match")){let a=document.createElement("span");a.className="wos-timing-badge",a.innerHTML='<span class="wos-timing-bolt">\u26A1</span> Live Match',n.appendChild(a)}t.appendChild(n);let s=document.createElement("div");if(s.className="wos-cards-list",e.forEach((a,c)=>{s.appendChild(this._createCard(a,c))}),t.appendChild(s),this._fullCast.length>0){let a=document.createElement("div");a.className="wos-fullcast-row";let c=document.createElement("button");c.type="button",c.className="wos-fullcast-link",c.innerHTML=`<span>Full Cast (${this._fullCast.length})</span> <span class="wos-arrow">\u2192</span>`,c.addEventListener("click",()=>{this._switchView("fullcast")}),a.appendChild(c),t.appendChild(a)}this.content.appendChild(t);let r=this._buildQuietMusicRow();r&&this.content.appendChild(r);return}if(this.currentView==="fullcast"){if(this._fullCast.length===0){this._renderEmpty();return}let e=document.createElement("div");e.className="wos-list-container";let t=document.createElement("div");t.className="wos-back-row";let n=document.createElement("button");n.type="button",n.className="wos-back-link",n.innerHTML="<span>\u2190 In This Scene</span>",n.addEventListener("click",()=>{this._switchView("onscreen")}),t.appendChild(n),e.appendChild(t);let o=document.createElement("div");o.className="wos-section-title",o.textContent=`ALL CAST (${this._fullCast.length})`,e.appendChild(o);let s=document.createElement("div");s.className="wos-cards-list",this._fullCast.forEach((a,c)=>{s.appendChild(this._createCard(a,c))}),e.appendChild(s),this.content.appendChild(e);let r=this._buildQuietMusicRow();r&&this.content.appendChild(r)}}_createCard(e,t){let n=document.createElement("div");n.className="wos-card",n.setAttribute("role","button"),n.setAttribute("tabindex","0"),n.setAttribute("aria-label",`${e.name||"Actor"}${e.character?` as ${e.character}`:""}`),n.title=`View ${e.name||"actor"}'s profile & notable works`,n.addEventListener("click",()=>this._openActorDetail(e)),n.addEventListener("keydown",l=>{(l.key==="Enter"||l.key===" ")&&(l.preventDefault(),this._openActorDetail(e))});let o=document.createElement("div");if(o.className="wos-photo-wrap",e.profileUrl){let l=document.createElement("img");l.className="wos-photo",l.src=e.profileUrl,l.alt=e.name||"Actor",l.loading="lazy",l.onerror=()=>l.replaceWith(this._createPhotoPlaceholder(e.name)),o.appendChild(l)}else o.appendChild(this._createPhotoPlaceholder(e.name));n.appendChild(o);let s=document.createElement("div");s.className="wos-info";let r=document.createElement("div");r.className="wos-actor-name-row";let a=document.createElement("div");if(a.className="wos-actor-name",a.textContent=e.name||"Unknown",r.appendChild(a),e.matchLabel&&e.matchLabel!=="Top Billed"){let l=document.createElement("span"),p=e.matchLabel==="On Screen"||e.matchLabel==="Speaking";l.className=`wos-match-pill ${p?"wos-match-pill-live":""}`,l.textContent=e.matchLabel,r.appendChild(l)}if(s.appendChild(r),e.character){let l=document.createElement("div");l.className="wos-character-name",l.textContent=`as ${e.character}`,s.appendChild(l)}n.appendChild(s);let c=document.createElement("div");return c.className="wos-card-arrow",c.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',n.appendChild(c),n.style.setProperty("--wos-i",t),n}_openActorDetail(e){this._selectedPerson=e,this.currentView="detail",this.content.innerHTML="",this._renderActorDetail(e),chrome.runtime.sendMessage({type:E.GET_PERSON_DETAILS,personId:e.id,personName:e.name},t=>{t?.ok&&t.details&&this._selectedPerson?.id===e.id&&(t.details.birthday&&(e.birthday=t.details.birthday),t.details.age!==void 0&&t.details.age!==null&&(e.age=t.details.age),t.details.deathday&&(e.deathday=t.details.deathday),this._personDetails=t.details,this._renderActorDetail(e,t.details))})}_renderActorDetail(e,t=this._personDetails){this.content.innerHTML="";let n=document.createElement("div");n.className="wos-detail-view";let o=document.createElement("button");o.type="button",o.className="wos-detail-back-btn";let s=this.previousListView==="onscreen"?"In This Scene":"Full Cast";o.innerHTML=`
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
      <span>${s}</span>
    `,o.addEventListener("click",()=>{this._selectedPerson=null,this._personDetails=null,this._switchView(this.previousListView)}),n.appendChild(o);let r=document.createElement("div");r.className="wos-detail-hero";let a=t?.profileUrlLarge||t?.profileUrl||e.profileUrlLarge||e.profileUrl;if(a){let x=document.createElement("img");x.className="wos-detail-photo",x.src=a,x.alt=e.name,r.appendChild(x)}else{let x=document.createElement("div");x.className="wos-detail-photo-placeholder",x.textContent=(e.name||"?")[0].toUpperCase(),r.appendChild(x)}let c=document.createElement("div");c.className="wos-detail-hero-info";let l=document.createElement("h2");l.className="wos-detail-name",l.textContent=e.name;let p=document.createElement("div");p.className="wos-detail-role",p.textContent=e.character?`as ${e.character}`:"Cast Member",c.append(l,p);let m=t?.birthday||e.birthday,g=t?.deathday||e.deathday,d=t?.age??e.age??this._calculateAge(m,g),u=[];if(d!=null)u.push(`${d} yrs`);else if(m){let x=String(m).slice(0,4);x&&u.push(`Born ${x}`)}if(t?.placeOfBirth){let x=t.placeOfBirth.split(",").map(I=>I.trim()),A=x.length>2?`${x[0]}, ${x[x.length-1]}`:t.placeOfBirth;u.push(A)}else t?.knownForDepartment&&t.knownForDepartment!=="Acting"&&u.push(t.knownForDepartment);if(u.length>0){let x=document.createElement("div");x.className="wos-detail-submeta",x.textContent=u.join(" \u2022 "),c.appendChild(x)}r.appendChild(c),n.appendChild(r);let f=t?.biography||e.knownFor||`Appearing as ${e.character||"cast member"} in ${this._title||"this title"}.`,h=document.createElement("div");h.className="wos-detail-section";let w=f.length>180;if(h.innerHTML=`
      <div class="wos-detail-section-title">About</div>
      <p class="wos-detail-bio ${w?"clamped":""}">${this._escapeHtml(f)}</p>
      ${w?'<button class="wos-bio-more-btn">Read more</button>':""}
    `,w){let x=h.querySelector(".wos-bio-more-btn"),A=h.querySelector(".wos-detail-bio");x.addEventListener("click",()=>{let I=A.classList.toggle("clamped");x.textContent=I?"Read more":"Show less"})}n.appendChild(h);let y=t?.credits||[];if(y.length===0&&e.knownFor&&(y=e.knownFor.split(",").map((x,A)=>({id:`kf-${A}`,title:x.trim(),role:"Notable Work",year:null,posterUrl:null})).filter(x=>!!x.title)),y.length>0){let x=document.createElement("div");x.className="wos-detail-section";let A=document.createElement("div");A.className="wos-detail-section-title",A.textContent="Notable Works",x.appendChild(A);let I=document.createElement("div");I.className="wos-film-grid",y.slice(0,9).forEach(C=>{let D=document.createElement("div");D.className="wos-film-card",D.setAttribute("role","button"),D.setAttribute("tabindex","0"),D.title=`Search "${C.title}" on TMDB`,D.addEventListener("click",()=>{window.open(`https://www.themoviedb.org/search?query=${encodeURIComponent(C.title)}`,"_blank","noopener,noreferrer")});let P=document.createElement("div");if(P.className="wos-film-poster-wrap",C.posterUrl){let N=document.createElement("img");N.className="wos-film-poster",N.src=C.posterUrl,N.alt=C.title,N.loading="lazy",N.onerror=()=>{P.innerHTML=`
              <div class="wos-film-poster-placeholder">
                <span class="wos-film-icon">\u{1F3AC}</span>
                <span class="wos-film-poster-text">${this._escapeHtml(C.title.slice(0,15))}</span>
              </div>
            `},P.appendChild(N)}else P.innerHTML=`
            <div class="wos-film-poster-placeholder">
              <span class="wos-film-icon">\u{1F3AC}</span>
              <span class="wos-film-poster-text">${this._escapeHtml(C.title.slice(0,15))}</span>
            </div>
          `;if(C.rating){let N=document.createElement("span");N.className="wos-film-rating-badge",N.textContent=`\u2605 ${C.rating}`,P.appendChild(N)}if(C.mediaType){let N=document.createElement("span");N.className="wos-film-type-badge",N.textContent=C.mediaType==="tv"?"TV":"Film",P.appendChild(N)}D.appendChild(P);let K=document.createElement("div");K.className="wos-film-info",K.innerHTML=`
          <div class="wos-film-title" title="${this._escapeHtml(C.title)}">${this._escapeHtml(C.title)}</div>
          <div class="wos-film-sub">${C.year?C.year:""}${C.role&&C.role!=="Cast"&&C.role!=="Notable Work"?` \u2022 ${this._escapeHtml(C.role)}`:""}</div>
        `,D.appendChild(K),I.appendChild(D)}),x.appendChild(I),n.appendChild(x)}let b=document.createElement("div");b.className="wos-detail-links";let k=e.name||"Actor",v=encodeURIComponent(k),T=t?.id&&Number(t.id)>1e4?t.id:e.id&&Number(e.id)>1e4?e.id:null,_=document.createElement("a");_.className="wos-detail-link wos-tmdb-link",_.href=T?`https://www.themoviedb.org/person/${T}`:`https://www.themoviedb.org/search/person?query=${v}`,_.target="_blank",_.rel="noopener noreferrer",_.title=`View ${k}'s full filmography on TMDB`,_.innerHTML='<span class="wos-link-icon">\u{1F3AC}</span><span>TMDB Profile \u2197</span>';let S=t?.imdbId&&/^nm\d+$/.test(t.imdbId)?t.imdbId:null,M=document.createElement("a");M.className="wos-detail-link wos-imdb-link",M.href=S?`https://www.imdb.com/name/${S}`:`https://www.imdb.com/find/?q=${v}&s=nm`,M.target="_blank",M.rel="noopener noreferrer",M.title=`View ${k} on IMDb`,M.innerHTML='<span class="wos-link-icon">\u2B50</span><span>IMDb \u2197</span>',b.append(M,_),n.appendChild(b),this.content.appendChild(n)}_buildQuietMusicRow(){let e=document.createElement("div");if(e.className="wos-quiet-music-row",this._lastNowPlaying&&this._lastNowPlaying.title){let n=this._lastNowPlaying;return e.innerHTML=`
        <span class="wos-music-icon">\u266B</span>
        <span class="wos-music-text" title="${this._escapeHtml(n.title)} \u2014 ${this._escapeHtml(n.artist||"")}">
          <strong>${this._escapeHtml(n.title)}</strong> ${n.artist?`\u2014 ${this._escapeHtml(n.artist)}`:""}
        </span>
      `,e}let t=document.createElement("button");return t.type="button",t.className="wos-quiet-music-btn",t.innerHTML=`
      <span class="wos-music-icon">\u266B</span>
      <span>What song is this?</span>
    `,t.addEventListener("click",()=>this._identifySong(t)),e.appendChild(t),e}_startNowPlayingPolling(){this._stopNowPlayingPolling(),this._pollNowPlaying(),this._nowPlayingInterval=setInterval(()=>this._pollNowPlaying(),3e3)}_stopNowPlayingPolling(){this._nowPlayingInterval&&(clearInterval(this._nowPlayingInterval),this._nowPlayingInterval=null)}async _pollNowPlaying(){if(!this.panel||!this.isOpen())return;let t=L()?.currentTime;if(this._title&&typeof t=="number"){let o=await F.getSongAtTime(this._title,t);if(o){(!this._lastNowPlaying||this._lastNowPlaying.title!==o.title)&&(this._lastNowPlaying=o,this._renderCurrentView());return}}let n=ee();if(!n){this._lastNowPlaying&&(this._lastNowPlaying=null,this._renderCurrentView());return}this._title&&typeof t=="number"&&F.cacheSongAtTime(this._title,t,n),!(this._lastNowPlaying&&this._lastNowPlaying.title===n.title&&this._lastNowPlaying.artist===n.artist)&&(this._lastNowPlaying=n,this._renderCurrentView())}async onSeek(e){if(!(!this.panel||!this.isOpen())){if(this._title&&typeof e=="number"){let t=await F.getSongAtTime(this._title,e);if(t){this._lastNowPlaying=t,this._renderCurrentView();return}}this._pollNowPlaying()}}async _identifySong(e){if(!e._wosIdentifying){e._wosIdentifying=!0,e.disabled=!0,e.innerHTML='<span class="wos-music-icon">\u266B</span><span>Listening\u2026</span>';try{let t=await new Promise(n=>{chrome.runtime.sendMessage({type:E.IDENTIFY_SONG},o=>n(o))});if(t?.ok&&t.song){let n={title:t.song.title,artist:t.song.artist,album:t.song.album,isPlaying:!0};this._lastNowPlaying=n;let o=L();this._title&&typeof o?.currentTime=="number"&&F.cacheSongAtTime(this._title,o.currentTime,n),this._renderCurrentView()}else{e.innerHTML='<span class="wos-music-icon">\u266B</span><span>No song found</span>';let n=t?.error&&t.error.includes("toolbar")?"Click toolbar icon":t?.error||"No song found";e.innerHTML=`<span class="wos-music-icon">\u266B</span><span>${this._escapeHtml(n.slice(0,24))}</span>`,t?.error&&(e.title=t.error),setTimeout(()=>{e._wosIdentifying=!1,e.disabled=!1,e.title="",e.innerHTML='<span class="wos-music-icon">\u266B</span><span>What song is this?</span>'},3e3)}}catch{e.innerHTML=`<span class="wos-music-icon">\u266B</span><span>Couldn't identify</span>`,setTimeout(()=>{e._wosIdentifying=!1,e.disabled=!1,e.innerHTML='<span class="wos-music-icon">\u266B</span><span>What song is this?</span>'},3e3)}}}_renderManualSearchCard(){this.content.innerHTML="";let e=document.createElement("div");e.className="wos-search-prompt-card",e.innerHTML=`
      <div class="wos-prompt-title">Identify Movie or Show</div>
      <p class="wos-prompt-sub">Search to load cast & detect on-screen actors:</p>
    `;let t=document.createElement("div");t.className="wos-prompt-input-row";let n=document.createElement("input");n.className="wos-search-input",n.type="search",n.placeholder="e.g. Oppenheimer, Panchayat, Inception\u2026",n.addEventListener("keydown",a=>{if(a.key==="Enter"){let c=n.value.trim();c&&this._handleSearchSubmit(c)}});let o=document.createElement("button");o.type="button",o.className="wos-search-submit",o.textContent="Find",o.addEventListener("click",()=>{let a=n.value.trim();a&&this._handleSearchSubmit(a)}),t.append(n,o),e.appendChild(t);let s=this._popularSuggestions&&this._popularSuggestions.length>0?this._popularSuggestions:["Oppenheimer","Inception","The Night Manager","Panchayat","Stranger Things","Sh\u014Dgun"],r=document.createElement("div");r.className="wos-pills-wrap",s.forEach(a=>{let c=document.createElement("button");c.type="button",c.className="wos-pill",c.textContent=a,c.addEventListener("click",()=>{n.value=a,this._handleSearchSubmit(a)}),r.appendChild(c)}),e.appendChild(r),this.content.appendChild(e),setTimeout(()=>n.focus(),60)}_handleSearchSubmit(e){let t=(typeof e=="string"?e:this.searchInput?.value||"").trim();t&&(this._needsManualSearch=!1,this._toggleSearchBar(!1),this.setLoading(t),chrome.runtime.sendMessage({type:E.SEARCH_TITLE,title:t},n=>{n?.ok&&n.data?(this.setResults({title:n.data.title,matches:n.data.matches,fullCast:n.data.fullCast,needsApiKey:n.data.needsApiKey}),requestAnimationFrame(()=>this.onRescan?.())):this.setError(this._friendlyError(n?.error||`No matches found for "${t}".`))}))}_renderLoading(){this.content.innerHTML="",this.content?.setAttribute("aria-busy","true");for(let e=0;e<3;e++){let t=document.createElement("div");t.className="wos-skeleton",t.innerHTML=`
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
    `;let n=document.createElement("button");n.type="button",n.className="wos-pill",n.style.marginTop="12px",n.textContent="Search another title",n.addEventListener("click",()=>this._renderManualSearchCard()),t.appendChild(n),this.content.appendChild(t)}_createPhotoPlaceholder(e){let t=document.createElement("div");return t.className="wos-photo-placeholder",t.textContent=(e||"?")[0].toUpperCase(),t}_normalizeTitleKey(e){return String(e||"").toLowerCase().replace(/[^a-z0-9]+/g,"-")}_friendlyError(e){let t=String(e||"");return/TMDB HTTP 401|unauthori[sz]ed|api key/i.test(t)?"TMDB API token needed. Open Settings to configure.":/HTTP 429|rate limit/i.test(t)?"Rate limit reached. Please wait a moment.":t||"Something went wrong."}_formatDate(e){if(!e)return"";try{let[t,n,o]=e.split("-"),s=Number(t),r=Number(n),a=Number(o);if(!s||!r||!a)return e;let l=["January","February","March","April","May","June","July","August","September","October","November","December"][r-1];return l?`${l} ${a}, ${s}`:e}catch{return e}}_calculateAge(e,t){if(!e)return null;try{let n=new Date(e);if(isNaN(n.getTime()))return null;let o=t?new Date(t):new Date;return Math.floor((o-n)/(365.25*24*60*60*1e3))}catch{return null}}_escapeHtml(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}};var Ae='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M7 18c0-2.2 2.2-4 5-4s5 1.8 5 4"/><path d="M3 12h2M19 12h2M12 3v2M12 19v2"/></svg>',V=class{constructor(e){this.onToggle=e,this.host=null,this.shadow=null,this.btn=null,this.idleTimer=null,this.isVisible=!1,this.overlayOpen=!1,this._pointerRaf=0,this._fullscreenHandler=null,this._pointerActivityHandler=null,this._qualifyingTimer=null}mount(){if(this.host)return;this.host=document.createElement("wos-floating-trigger"),this.host.setAttribute("popover","manual"),this.host.style.cssText="all: initial; position: fixed; top: 24px; right: 24px; width: 0; height: 0; margin: 0; padding: 0; border: 0; z-index: 2147483640; pointer-events: auto;",document.documentElement.appendChild(this.host),this._fullscreenHandler=()=>this._syncFullscreenParent(),window.addEventListener("fullscreenchange",this._fullscreenHandler),this._syncFullscreenParent(),this.shadow=this.host.attachShadow({mode:"closed"});let e=document.createElement("style");e.textContent=`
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
      <span class="wos-float-icon">${Ae}</span>
      <span class="wos-float-text">X-Ray</span>
    `,this.btn.addEventListener("click",t=>{t.stopPropagation(),this.onToggle&&this.onToggle()}),this.shadow.appendChild(this.btn),this._setupListeners()}_syncFullscreenParent(){if(!this.host)return;let e=document.fullscreenElement||document.documentElement;if(this.host.parentNode!==e)try{e.appendChild(this.host)}catch{this.host.parentNode!==document.documentElement&&document.documentElement.appendChild(this.host)}}unmount(){try{this.host?.hidePopover?.()}catch{}this._pointerRaf&&cancelAnimationFrame(this._pointerRaf),this.idleTimer&&clearTimeout(this.idleTimer),this._qualifyingTimer&&clearInterval(this._qualifyingTimer),this._pointerActivityHandler&&(window.removeEventListener("mousemove",this._pointerActivityHandler),window.removeEventListener("pointerdown",this._pointerActivityHandler),this._pointerActivityHandler=null),this._fullscreenHandler&&(window.removeEventListener("fullscreenchange",this._fullscreenHandler),this._fullscreenHandler=null),this.host?.remove(),this.host=null,this.shadow=null,this.btn=null}_setupListeners(){let e=()=>{this.overlayOpen||(this.show(),clearTimeout(this.idleTimer),this.idleTimer=setTimeout(()=>{this.hide()},2200))},t=()=>{this._pointerRaf||(this._pointerRaf=requestAnimationFrame(()=>{this._pointerRaf=0,e()}))};this._pointerActivityHandler=t,window.addEventListener("mousemove",t,{passive:!0}),window.addEventListener("pointerdown",t,{passive:!0}),this._qualifyingTimer=setInterval(()=>{this._getQualifyingVideo()?this.isVisible&&this.show():this.isVisible&&this.hide()},2e3)}_getQualifyingVideo(){let e=Array.from(document.querySelectorAll("video"));for(let n of e){let o=n.getBoundingClientRect();if(o.width<280||o.height<150||n.loop&&n.muted&&n.duration>0&&n.duration<15)continue;let s=window.getComputedStyle(n);if(!(s.display==="none"||s.visibility==="hidden"||parseFloat(s.opacity)<.2))return n}let t=L();if(t&&t!==e[0]){let n=t.getBoundingClientRect();if(n.width>=280&&n.height>=150)return t}return null}show(){if(this.overlayOpen||!this.btn)return;let e=this._getQualifyingVideo();if(!e){this.isVisible&&this.hide();return}let t=z(e)||e.getBoundingClientRect();if(!!!document.fullscreenElement&&t.top>=0&&t.left>=0){let o=Math.max(16,t.top+16),s=Math.max(20,t.left+20);this.host.style.top=`${o}px`,this.host.style.left=`${s}px`,this.host.style.right="auto"}else this.host.style.top="24px",this.host.style.left="28px",this.host.style.right="auto";this.isVisible=!0;try{this.host.showPopover?.()}catch{}this.btn.classList.add("wos-visible")}hide(){if(this.btn){this.isVisible=!1;try{this.host.hidePopover?.()}catch{}this.btn.classList.remove("wos-visible")}}setOverlayOpen(e){this.overlayOpen=e,e?this.hide():(this.show(),clearTimeout(this.idleTimer),this.idleTimer=setTimeout(()=>this.hide(),2500))}};var Z=new Set(["the","and","with","young","child","boy","girl","man","woman","will","may","can","her","his","him","she","you","one","two","don","rob","ray","guy","bar","van","pat","bob","sam","ted","art","dan","lee","joe","son","cop","sir","red","not","but","for","all","any","out","off","who","how","why","what","when","where","yes","no","are","was","were","been","have","has","had","say","said","tell","told","see","saw","come","came","went","get","got","good","bad","new","old","day","night","now","then","over","under","into","from","than","more","some","them","these","doctor","officer","agent","detective","captain","sergeant","judge","mr","mrs","ms","dr","prof","jr","sr","uncredited","voice","student","students","teacher","professor","reporter","journalist","waiter","waitress","driver","bartender","guard","soldier","nurse","patient","officer","police","assistant","clerk","cashier","guest","host","announcer","pilot","passenger","customer","lawyer","priest","worker","bystander","extra","intern","thug","goon","bodyguard","crew","staff","fan","stranger","neighbor","father","mother","brother","sister","friend","someone","people","person"]),Ne=/\b(student|waiter|waitress|guard|soldier|cop|officer|reporter|driver|passenger|clerk|bystander|customer|thug|extra|patron|intern|guest)\b/i;function Le(i){return i.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function Ie(i,e=""){if(!i&&!e)return[];let t=(i||"").toLowerCase(),n=new Set,o=Ne.test(t)||/#\d+/.test(t),r=t.replace(/\((uncredited|voice|archive footage|stunt double)\)/gi,"").trim().split(/[/\\()|]|\baka\b|\bas\b/gi).map(a=>a.trim()).filter(a=>a.length>=2);for(let a of r){let c=a.replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim();if(c.length>=3&&!Z.has(c)&&(n.add(c),c.includes(" ji")&&n.add(c.replace(/\s+ji/g,"ji"))),!o){let l=c.split(/\s+/).filter(p=>p.length>=3);for(let p of l)!Z.has(p)&&p.length>=3&&n.add(p)}}if(e){let a=e.toLowerCase().split(/\s+/).filter(c=>c.length>=3);for(let c of a)!Z.has(c)&&c.length>=4&&n.add(c)}return Array.from(n)}function U(i,e=[]){if(!i||!e||e.length===0)return[];let t=i.trim(),n=t.toLowerCase(),o=new Set,s=t.matchAll(/(?:^|\n)\s*([A-Za-z0-9\s.]{2,24}):/g);for(let l of s)o.add(l[1].trim().toLowerCase());let r=t.matchAll(/(?:^|\n)\s*[-–]\s*([A-Za-z0-9\s.]{2,24})(?=\s*[:\-–])/g);for(let l of r)o.add(l[1].trim().toLowerCase());let a=t.matchAll(/[\[(]([A-Za-z0-9\s.]{2,24})[\])]/g);for(let l of a)o.add(l[1].trim().toLowerCase());let c=[];for(let l of e){let p=Ie(l.character,l.name),m=0,g=!1,d="";for(let u of p){for(let h of o)if(h===u||h.includes(u)||u.includes(h)){m=Math.max(m,100),g=!0,d=u;break}if(g)break;if(new RegExp(`\\b${Le(u)}\\b`,"i").test(n)){let w=u.includes(" ")?80:55;w>m&&(m=w,d=u)}}m>=60&&c.push({actor:l,score:m,isSpeaker:g,matchedTerm:d})}return c.sort((l,p)=>p.score-l.score),c}var W=class{constructor(){this._canvas=document.createElement("canvas"),this._ctx=this._canvas.getContext("2d",{willReadFrequently:!0}),this._profileSignatures=new Map,this._profileLoading=new Set,this._analysisInFlight=null,this._frameRequestCounter=0,this._onnxAvailable=!1,this._onnxChecked=!1}async analyzeFrame(e,t=[],n=null,o=null,s=""){if(this._analysisInFlight)return this._analysisInFlight;this._analysisInFlight=this._analyzeFrameInternal(e,t,n,o,s);try{return await this._analysisInFlight}finally{this._analysisInFlight=null}}async _analyzeFrameInternal(e,t,n,o,s){if(!e||!t||t.length===0)return{hasFaces:!1,faceCount:0,matches:[],isDrmBlocked:!1};try{let r=await this._analyzeFrameONNX(e,t,n,o,s);if(r)return r}catch(r){console.warn("[wos:face-engine] ONNX pipeline error, falling back to heuristic:",r.message)}return this._analyzeFrameHeuristic(e,t,n,o)}async _analyzeFrameONNX(e,t,n,o,s=""){let r=performance.now(),a=320,c=240,l=e.videoWidth||e.clientWidth||640,p=e.videoHeight||e.clientHeight||360,m=Math.min(1,a/l,c/p),g=Math.round(l*m),d=Math.round(p*m);this._canvas.width=g,this._canvas.height=d;let u=null,f="direct_canvas";try{this._ctx.drawImage(e,0,0,g,d);let h=this._ctx.getImageData(0,0,g,d);this._isFrameBlack(this._ctx,g,d)?console.warn("[wos:face-engine] Direct canvas frame is black, attempting fallback capture..."):u=h}catch(h){console.warn("[wos:face-engine] Direct canvas draw failed or tainted by CORS:",h.message)}if(!u)try{f="tab_capture_fallback";let h=z(e)||e.getBoundingClientRect(),w=window.devicePixelRatio||1;if(h.width>50&&h.height>50){let y=await chrome.runtime.sendMessage({type:E.CAPTURE_VISIBLE_VIDEO,rect:{x:h.left,y:h.top,width:h.width,height:h.height,dpr:w}});y?.ok&&y.dataUrl&&(u=await this._cropDataUrlToImageData(y.dataUrl,h,w,g,d))}}catch(h){h?.message?.includes("Extension context invalidated")?console.warn("[wos] Extension context invalidated (extension was reloaded). Please refresh this page (F5)."):console.warn("[wos:face-engine] Fallback tab capture notice:",h.message)}if(!u){console.warn("[wos:face-engine] Unable to capture usable video frame, falling back to dialogue/leads");let h=this._fallbackHeuristic(t,n,o);return h.durationMs=Math.round(performance.now()-r),h}try{this._ctx.putImageData(u,0,0);let h=this._canvas.toDataURL("image/jpeg",.8);if(!h||h.length>2e6)throw new Error("Captured frame is too large to send");let w=await chrome.runtime.sendMessage({type:E.RECOGNIZE_FACES,frameData:h,frameFormat:"jpeg-data-url",requestId:`${Date.now()}-${++this._frameRequestCounter}`,width:g,height:d,titleKey:String(s||"").toLowerCase().replace(/[^a-z0-9]+/g,"-")});if(!w?.ok){console.warn("[wos:face-engine] ONNX recognition response error:",w?.error);let v=this._fallbackHeuristic(t,n,o);return v.durationMs=Math.round(performance.now()-r),v}if(w.allCandidates&&w.allCandidates.length>0)for(let v of w.allCandidates){let T=v.topCandidates.map(_=>`${_.name}: ${_.similarity.toFixed(3)}`).join(", ");console.log(`[wos:face-engine] Face #${v.faceIndex+1} top similarities: [${T}]`)}if(!w.matches||w.matches.length===0){console.log("[wos:face-engine] No faces met the similarity threshold against cast index.");let v=this._fallbackHeuristic(t,n,o);return v.durationMs=Math.round(performance.now()-r),v}let y=U(o||n,t),b=new Map(y.map(v=>[v.actor.id,v])),k=[];for(let v of w.matches){let T=t.find(x=>x.id===v.actorId);if(!T)continue;let _=b.get(T.id),S,M;v.confidence==="high"?(S=_?.isSpeaker?"Speaking":"On Screen",M=_?.isSpeaker?"speaking_match":"face_match"):v.confidence==="likely"?(S=_?.isSpeaker?"Speaking":"Likely",M=_?"dialogue_match":"face_match"):(S=_?.isSpeaker?"Speaking":"Possible",M=_?"dialogue_match":"face_match"),k.push({...T,character:T.character||v.character||"",isSceneLead:!0,matchType:M,matchLabel:S,confidence:v.confidence,similarity:v.similarity,faceBox:v.faceBox||null,faceIndex:k.length+1})}if(k.length>0){let v=Math.round(performance.now()-r);console.log(`[wos:face-engine] \u26A1 ONNX matched ${k.length} actor(s) on screen in ${v}ms: `+k.map(S=>`${S.name} (${S.matchLabel}, sim: ${(S.similarity||0).toFixed(2)})`).join(", "));let T=k[0].confidence;return{hasFaces:!0,mode:"face_detected",confidence:T==="high"?"high":T==="likely"?"mid":"low",faceCount:w.faceCount||k.length,matches:k,isDrmBlocked:!1,onnx:!0,durationMs:v}}}catch(h){console.warn("[wos:face-engine] ONNX message failed:",h.message)}return null}async _cropDataUrlToImageData(e,t,n,o,s){return new Promise(r=>{let a=new Image;a.onload=()=>{try{let c=document.createElement("canvas");c.width=o,c.height=s;let l=c.getContext("2d",{willReadFrequently:!0}),p=Math.max(0,Math.round(t.left*n)),m=Math.max(0,Math.round(t.top*n)),g=Math.min(a.width,Math.round((t.left+t.width)*n)),d=Math.min(a.height,Math.round((t.top+t.height)*n)),u=Math.max(0,g-p),f=Math.max(0,d-m);if(u<=10||f<=10){r(null);return}l.drawImage(a,p,m,u,f,0,0,o,s),r(l.getImageData(0,0,o,s))}catch(c){console.warn("[wos:face-engine] Failed to crop screenshot dataUrl:",c),r(null)}},a.onerror=()=>r(null),a.src=e})}async _analyzeFrameHeuristic(e,t,n,o){let a=e.videoWidth||640,c=e.videoHeight||360,l=Math.min(1,480/a,360/c),p=Math.round(a*l),m=Math.round(c*l);this._canvas.width=p,this._canvas.height=m;let g=[];try{if(this._ctx.drawImage(e,0,0,p,m),!this._isFrameBlack(this._ctx,p,m)&&(g=await this._detectFaces(this._canvas,this._ctx,p,m),g=g.filter(b=>this._passesQualityFilter(b)),g.length>0&&!e.paused)){await new Promise(b=>setTimeout(b,180));try{this._ctx.drawImage(e,0,0,p,m);let b=await this._detectFaces(this._canvas,this._ctx,p,m),k=b?b.filter(v=>this._passesQualityFilter(v)):[];g=this._mergeTemporalFaces(g,k)}catch{}}}catch(y){return console.warn("[wos:face-engine] canvas capture restricted by CORS/DRM, using scene audio/metadata:",y.message),this._fallbackHeuristic(t,n,o)}if(!g||g.length===0)return this._fallbackHeuristic(t,n,o);g.sort((y,b)=>(b.temporalConfidence||.85)*b.area-(y.temporalConfidence||.85)*y.area);let d=[],u=new Set,f=U(o||n,t),h=new Map(f.map(y=>[y.actor.id,y])),w=g.slice(0,4);for(let y=0;y<w.length;y++){let b=w[y],k=null,v=-1,T=t.slice(0,24);for(let _=0;_<T.length;_++){let S=T[_];if(u.has(S.id))continue;let M=this._getActorSignature(S);if(!M)continue;let A=this._calculateVisualSimilarity(b.signature,M)*.55,I=h.get(S.id);I&&(A+=I.isSpeaker?.45:.28),A+=.03/(_+1),A>v&&(v=A,k=S)}if(k){u.add(k.id);let _=h.get(k.id),S=_?.isSpeaker?"Speaking":"Likely";d.push({...k,isSceneLead:!0,matchType:_?.isSpeaker?"speaking_match":"heuristic_match",matchLabel:S,confidence:v>.82?"mid":"low",faceProminence:b.area/(p*m),faceIndex:y+1})}}return d.length>0?{hasFaces:!0,mode:"heuristic",confidence:d.some(y=>y.matchLabel==="Speaking")?"mid":"low",faceCount:w.length,matches:d,isDrmBlocked:!1}:this._fallbackHeuristic(t,n,o)}async _detectFaces(e,t,n,o){if("FaceDetector"in window)try{let r=await new window.FaceDetector({fastMode:!0,maxDetectedFaces:6}).detect(e);if(r&&r.length>0)return r.map(a=>{let c=a.boundingBox,l=this._sampleFaceSignature(t,c.x,c.y,c.width,c.height);return{x:c.x,y:c.y,width:c.width,height:c.height,area:c.width*c.height,signature:l}})}catch{}return this._scanSkinChromaFaces(t,n,o)}_scanSkinChromaFaces(e,t,n){let r=e.getImageData(0,0,t,n).data,a=[],c=Math.max(30,Math.round(Math.min(t,n)*.1));for(let l=8;l<n-c;l+=16)for(let p=8;p<t-c;p+=16){let m=0,g=0;for(let u=0;u<c;u+=8)for(let f=0;f<c;f+=8){let h=((l+u)*t+(p+f))*4,w=r[h],y=r[h+1],b=r[h+2];this._isSkinPixel(w,y,b)&&m++,g++}if(m/(g||1)>.42){let u=Math.round(c*1.25),f=Math.round(u*1.35);if(!a.some(w=>Math.abs(w.x-p)<u*.65&&Math.abs(w.y-l)<f*.65)){let w=this._sampleFaceSignature(e,p,l,u,f);a.push({x:p,y:l,width:u,height:f,area:u*f,signature:w})}}}return a.slice(0,5)}_passesQualityFilter(e){if(!e||e.width<30||e.height<34)return!1;let t=e.height/(e.width||1);if(t<.95||t>1.8)return!1;if(e.signature){let n=e.signature,o=.299*n.r+.587*n.g+.114*n.b;if(o<8||o>248)return!1}return!0}_mergeTemporalFaces(e,t){let n=[];for(let o of e){let s=o.width>=48&&o.height>=48||o.area>=2300,r=o.width>=36&&o.height>=40||o.area>=1500,a=(t||[]).find(c=>Math.abs(o.x-c.x)<o.width*.55&&Math.abs(o.y-c.y)<o.height*.55);a?n.push({...o,area:Math.max(o.area,a.area),temporalConfidence:1}):s?n.push({...o,temporalConfidence:.94,singleFrameOverride:!0}):r?n.push({...o,temporalConfidence:.88,singleFrameOverride:!0}):n.push({...o,temporalConfidence:.65})}return n}_isSkinPixel(e,t,n){return e>60&&t>40&&n>20&&e>t&&e>n&&Math.abs(e-t)>12&&e-n>12}_sampleRegion(e,t,n,o,s){try{let r=Math.max(0,Math.min(e.canvas.width-2,Math.round(t))),a=Math.max(0,Math.min(e.canvas.height-2,Math.round(n))),c=Math.max(2,Math.min(e.canvas.width-r,Math.round(o))),l=Math.max(2,Math.min(e.canvas.height-a,Math.round(s))),p=e.getImageData(r,a,c,l),m=0,g=0,d=0,f=p.data.length/4>80?16:4,h=0;for(let w=0;w<p.data.length;w+=f)m+=p.data[w],g+=p.data[w+1],d+=p.data[w+2],h++;return{r:m/(h||1),g:g/(h||1),b:d/(h||1)}}catch{return{r:120,g:100,b:90}}}_sampleFaceSignature(e,t,n,o,s){let r=Math.max(0,Math.min(e.canvas.width-4,Math.round(t))),a=Math.max(0,Math.min(e.canvas.height-4,Math.round(n))),c=Math.max(4,Math.min(e.canvas.width-r,Math.round(o))),l=Math.max(4,Math.min(e.canvas.height-a,Math.round(s))),p=Math.max(2,Math.round(l*.25)),m=this._sampleRegion(e,r+c*.2,a,c*.6,p),g=a+Math.round(l*.3),d=Math.max(3,Math.round(l*.45)),u=this._sampleRegion(e,r+c*.25,g,c*.5,d),f=.299*u.r+.587*u.g+.114*u.b,h=l/(c||1);return{r:u.r,g:u.g,b:u.b,hair:m,skin:u,luma:f,aspect:h}}_getActorSignature(e){if(!e)return null;if(this._profileSignatures.has(e.id))return this._profileSignatures.get(e.id);let t={hair:{r:50,g:45,b:40},skin:{r:180,g:140,b:120},aspect:1.35};if(e.profileUrl&&!this._profileLoading.has(e.id)){this._profileLoading.add(e.id);let n=new Image;return n.crossOrigin="anonymous",n.onload=()=>{try{let o=document.createElement("canvas");o.width=48,o.height=64;let s=o.getContext("2d",{willReadFrequently:!0});s.drawImage(n,0,0,48,64);let r=this._sampleRegion(s,12,2,24,14),a=this._sampleRegion(s,12,20,24,26);this._profileSignatures.set(e.id,{hair:r,skin:a,aspect:64/48})}catch{}finally{this._profileLoading.delete(e.id)}},n.onerror=()=>this._profileLoading.delete(e.id),n.src=e.profileUrl,null}return e.profileUrl?t:null}_calculateVisualSimilarity(e,t){if(!e||!t)return .5;let n=Math.hypot((e.hair?.r||50)-(t.hair?.r||50),(e.hair?.g||45)-(t.hair?.g||45),(e.hair?.b||40)-(t.hair?.b||40))/441.67,o=Math.hypot((e.skin?.r||180)-(t.skin?.r||180),(e.skin?.g||140)-(t.skin?.g||140),(e.skin?.b||120)-(t.skin?.b||120))/441.67,s=Math.min(1,Math.abs((e.aspect||1.3)-(t.aspect||1.3))),r=1-(n*.45+o*.45+s*.1);return Math.max(.1,Math.min(1,r))}_isFrameBlack(e,t,n){try{let s=0;for(let r=0;r<36;r++){let a=Math.floor(t*(.15+r%6*.14)),c=Math.floor(n*(.15+Math.floor(r/6)*.14)),l=e.getImageData(a,c,1,1).data;l[0]<12&&l[1]<12&&l[2]<12&&s++}return s/36>.92}catch{return!1}}_fallbackHeuristic(e,t,n=null){let o=U(n||t,e);if(o.length>0){let s=o.slice(0,3).map(r=>({...r.actor,isSceneLead:!0,matchType:"dialogue_match",matchLabel:r.isSpeaker?"Speaking":"In Scene",confidence:r.isSpeaker?"high":"mid"}));return{hasFaces:!1,mode:"dialogue_match",confidence:s.some(r=>r.matchLabel==="Speaking")?"high":"mid",faceCount:s.length,matches:s,isDrmBlocked:!0}}return{hasFaces:!1,mode:"top_billed",confidence:"low",faceCount:0,matches:e.slice(0,3).map(s=>({...s,isSceneLead:!0,matchType:"top_billed",matchLabel:"Top Billed",confidence:"low"})),isDrmBlocked:!1}}};var re={name:"netflix",matches(i){return i==="netflix.com"||i.endsWith(".netflix.com")},detect(){let i=window.location.href,e=window.location.pathname;if(!e.startsWith("/watch/"))return null;let t=e.match(/^\/watch\/(\d+)/),n=t?t[1]:null,o=null,s=null,r=document.title;if(r&&r!=="Netflix"&&(o=r.replace(/\s*\|\s*Netflix\s*$/i,"").trim()),!o){let a=['[data-uia="video-title"]',".video-title",".ellipsize-text",".title-card-container .title-card"];for(let c of a){let l=document.querySelector(c);if(l?.textContent?.trim()){o=l.textContent.trim();break}}}if(!o){let a=De();a?.name&&(o=a.name,s=a["@type"]==="TVSeries"?"tv":"movie")}return o?{title:o,type:s||null,year:null,platform:"netflix",platformId:n}:null}};function De(){let i=document.querySelectorAll('script[type="application/ld+json"]');for(let e of i)try{let t=JSON.parse(e.textContent);if(t?.name)return t}catch{}return null}var ae={name:"prime",matches(i){return i==="primevideo.com"||i.endsWith(".primevideo.com")||(i==="amazon.com"||i.endsWith(".amazon.com"))&&window.location.pathname.startsWith("/gp/video")},detect(){let i=window.location.pathname,e=null,t=i.match(/(?:detail|dp)\/([A-Z0-9]{10})/i);t&&(e=t[1]);let n=null,o=null,s=null,r=document.title;if(r&&(n=r.replace(/^Watch\s+/i,"").replace(/\s*[-–|]\s*(Prime Video|Amazon\.com).*$/i,"").trim()),!n){let a=['[data-automation-id="title"]',".av-detail-section h1",'h1[data-testid="title"]',".dv-node-dp-title"];for(let c of a){let l=document.querySelector(c);if(l?.textContent?.trim()){n=l.textContent.trim();break}}}if(!n){let a=Pe();a?.name&&(n=a.name,o=a["@type"]==="TVSeries"?"tv":"movie",a.datePublished&&(s=new Date(a.datePublished).getFullYear()))}if(!n){let a=document.querySelector('meta[property="og:title"]');a?.content&&(n=a.content.replace(/\s*[-–|]\s*(Prime Video|Amazon).*$/i,"").trim())}return n?{title:n,type:o||null,year:s||null,platform:"prime",platformId:e}:null}};function Pe(){let i=document.querySelectorAll('script[type="application/ld+json"]');for(let e of i)try{let t=JSON.parse(e.textContent);if(t?.name)return t}catch{}return null}var le={name:"hotstar",matches(i){return i==="jiohotstar.com"||i.endsWith(".jiohotstar.com")||i==="hotstar.com"||i.endsWith(".hotstar.com")||i==="jiocinema.com"||i.endsWith(".jiocinema.com")},detect(){let i=window.location.pathname,e=null,t=null,n=null;i.includes("/movies/")||i.includes("/movie/")?t="movie":(i.includes("/shows/")||i.includes("/tv/")||i.includes("/tv-shows/")||i.includes("/series/"))&&(t="tv");let o=['[data-testid="player-title"]','[data-testid="content-title"]','[data-testid="title"]',".shaka-player-title",".player-title",".player-metadata-title",".title-name",".content-title",'h1[class*="title" i]','div[class*="player" i] div[class*="title" i]'];for(let s of o){let a=document.querySelector(s)?.textContent?.trim();if(a&&a.length>1&&!a.toLowerCase().includes("jiohotstar")&&(e=j(a),e))break}if(!e){let s=He();if(s?.name){if(e=j(s.name),s["@type"]){let r=s["@type"].toLowerCase();r.includes("movie")||r.includes("film")?t="movie":(r.includes("tv")||r.includes("series")||r.includes("episode"))&&(t="tv")}s.datePublished&&(n=new Date(s.datePublished).getFullYear())}}if(!e){let s=document.querySelector('meta[property="og:title"]')?.content||document.querySelector('meta[name="twitter:title"]')?.content;s&&(e=j(s))}if(!e&&document.title&&(e=j(document.title)),!e||e.length<2){let s=i.match(/(?:\/(?:in|us|ca|gb|my|th|id))?\/(?:movies|movie|shows|tv|tv-shows|watch)\/([a-zA-Z0-9-]+?)(?:\/\d+|$)/i);if(s&&s[1]){let r=s[1].replace(/-\d+$/,"");e=Re(r)}}return!e||e.length<2?null:{title:e,type:t,year:n,platform:"hotstar",platformId:null}}};function j(i){if(!i||typeof i!="string")return null;let e=i.trim();return e=e.replace(/^(Watch|Stream|Play)\s+/i,""),e=e.replace(/\s*(?:[-–|•:]\s*)?(?:Watch\s+(?:on|in\s+HD\s+on)\s+)?(?:Disney\+?\s*Hotstar|JioHotstar|Hotstar|JioCinema|Disney).*$/i,""),e=e.replace(/\s*(?:in\s+HD|Full\s+HD|Full\s+Movie|All\s+Episodes?|Online(?:\s+Free)?|Free\s+Streaming).*$/i,""),e=e.replace(/\s*(?:Season\s+\d+|Episode\s+\d+|S\d+\s*E\d+).*$/i,""),e=e.replace(/\s*[-–|•:]\s*$/,"").trim(),e.length>=2?e:null}function Re(i){return i?i.split("-").filter(Boolean).map(e=>e.charAt(0).toUpperCase()+e.slice(1).toLowerCase()).join(" ").trim():null}function He(){let i=document.querySelectorAll('script[type="application/ld+json"]');for(let e of i)try{let t=JSON.parse(e.textContent);if(t?.name)return t;if(t?.["@graph"]){let n=t["@graph"].find(o=>o?.name&&(o["@type"]?.includes("Movie")||o["@type"]?.includes("TV")));if(n)return n}}catch{}return null}var Fe=["rotten tomatoes","movieclips","warner bros","sony pictures","universal pictures","paramount","a24","marvel","dc","lionsgate","walt disney","searchlight","mgm","20th century","netflix","prime video","hbo","filmspot","kinocheck"],Be=["trailer","teaser","movie clip","scene clip","official clip","full movie","sneak peek","featurette","buy or rent","free with ads"],ce={name:"youtube",matches(i){return(i==="youtube.com"||i.endsWith(".youtube.com"))&&i!=="music.youtube.com"&&!i.endsWith(".music.youtube.com")},detect(){let i=window.location.pathname;if(!i.startsWith("/watch")&&!i.startsWith("/embed/"))return null;let e=null,t=document.querySelector("h1.ytd-watch-metadata yt-formatted-string")||document.querySelector("h1.title yt-formatted-string")||document.querySelector(".ytp-title-link");if(t?.textContent?.trim()?e=t.textContent.trim():e=(document.title||"").replace(/\s*-\s*YouTube\s*$/i,"").trim(),!e||e.length<2)return null;let o=((document.querySelector("ytd-channel-name yt-formatted-string")||document.querySelector("#channel-name yt-formatted-string")||document.querySelector(".ytd-video-owner-renderer #channel-name"))?.textContent||"").trim().toLowerCase(),s=Array.from(document.querySelectorAll("ytd-badge-supported-renderer, .ytd-badge-supported-renderer")).map(u=>u.textContent||"").join(" ").toLowerCase(),r=s.includes("buy or rent")||s.includes("free with ads")||s.includes("youtube movies"),a=Fe.some(u=>o.includes(u)),c=e.toLowerCase(),l=Be.some(u=>c.includes(u)),p=r||a||l,m=null,g=e.match(/[\(\[]\s*((?:19|20)\d{2})\s*[\)\]]/);g&&(m=parseInt(g[1],10));let d=e;return d=d.replace(/\s*\|\s*(?:Rotten Tomatoes|Movieclips|FilmSpot|Sony Pictures|Warner Bros|Universal|Paramount|Netflix|HBO).*$/i,""),d=d.replace(/\s*[\(\[]?\s*(?:Official\s+)?(?:Final\s+|Main\s+|Teaser\s+|Extended\s+)?(?:Trailer|Teaser|Sneak\s+Peek|Featurette|Promo|Clip|Scene|Movie\s+Clip|Preview|B-Roll)(?:\s*#?\d+)?\s*[\)\]]?/gi,"").replace(/\s*[\(\[]?\s*(?:4K|HD|1080p|720p|Ultra\s*HD|Remastered|IMAX|Dolby)\s*[\)\]]?/gi,"").replace(/\s*[\(\[]?\s*(?:Full\s+Movie|Complete\s+Film|Hindi\s+Dubbed|Dual\s+Audio)\s*[\)\]]?/gi,"").replace(/\s*[\(\[]\s*(?:19|20)\d{2}\s*[\)\]]/g,"").replace(/\s*-\s*Movie\s*(?:HD|4K)?/gi,"").replace(/^[\s"'\-:–—]+|[\s"'\-:–—]+$/g,"").trim(),d.length<2&&(d=e),console.log(`[wos:youtube] Raw: "${e}" \u2192 Cleaned: "${d}" (isMovieContent: ${p})`),{title:d,type:"movie",year:m,platform:"youtube",isNonMovieContent:!p}}};var de={name:"generic",matches(){return!0},detect(){let i=null,e=null,t=null,n=null,o=null,s=document.querySelectorAll('script[type="application/ld+json"]');for(let l of s)try{let p=JSON.parse(l.textContent),m=Array.isArray(p)?p[0]:p["@graph"]?p["@graph"][0]:p;if(m?.name&&(m["@type"]?.includes?.("Movie")||m["@type"]?.includes?.("TV")||m["@type"]?.includes?.("Video"))){i=m.name,e=m["@type"]?.includes?.("TV")?"tv":"movie",m.datePublished&&(t=new Date(m.datePublished).getFullYear());break}}catch{}if(!i){let l=document.querySelector('meta[property="og:title"], meta[name="twitter:title"], meta[name="title"], meta[itemprop="name"]');l?.content&&l.content.trim().length>1&&(i=l.content.trim())}if(!e){let l=document.querySelector('meta[property="og:type"]')?.content?.toLowerCase()||"";l.includes("movie")||l.includes("film")?e="movie":(l.includes("tv")||l.includes("series")||l.includes("episode"))&&(e="tv")}if(!i){let l=L();if(l){let p=l.closest('.player, #player, .video-player, #video-player, .jwplayer, .video-js, main, article, section, [role="main"]');if(p){let m=p.querySelector("h1, h2, .title, .video-title, .entry-title");m&&m.textContent.trim().length>2&&(i=m.textContent.trim())}}}if(!i){let l=document.querySelector("h1.entry-title, h1.movie-title, .post-title h1, h1.title, h1");l&&l.textContent.trim().length>2&&(i=l.textContent.trim())}if(i||(i=document.title?document.title.trim():null),!i)return null;let r=i;if(r=r.replace(/\.(mp4|mkv|avi|mov|wmv|flv|webm|m4v)\b/gi,""),!t){let l=r.match(/[\(\[\b\s]((?:19|20)\d{2})[\)\]\b\s]/);l&&(t=parseInt(l[1],10))}let a=r.match(/(?:S(?:eason\s*)?(\d+)[.\s_-]*E(?:pisode\s*)?(\d+)|Season\s*(\d+).*?Episode\s*(\d+))/i);a&&(e="tv",n=parseInt(a[1]||a[3],10),o=parseInt(a[2]||a[4],10));try{let l=window.location.hostname.replace(/^www\./i,""),p=l.split(".")[0];p&&p.length>2&&(r=r.replace(new RegExp(`\\s*[-\u2013|:]?\\s*(?:on\\s+)?(?:${l}|${p})\\b.*$`,"i")).replace(new RegExp(`\\s+on\\s+${p}\\b.*$`,"i")))}catch{}r=r.replace(/^(?:Watch\s+|Watch\s+Online\s+|Stream\s+|Streaming\s+|Download\s+)+/i,""),r=r.replace(/\s*[-–|:]\s*(?:on\s+)?(?:Cinejoy|123movies|Gomovies|Fmovies|Soap2day|Bflix|Lookmovie|Sflix|Filmyzilla|Moviesda|Vegamovies|Katmoviehd|Todaypk).*$/i,"").replace(/\s+on\s+[A-Za-z0-9\-\.]+(?:\.(?:pk|to|is|ru|cx|com|net|org|cc|gd))?\s*$/i,""),r=r.replace(/\s*[-–|:]\s*(Watch|Stream|Play|Online|Free|Full|HD).*$/i,"").replace(/\s*[-–|]\s*(Disney\+?|Hulu|HBO|Peacock|YouTube|Crunchyroll).*$/i,"").replace(/\s*[\(\[]?\s*(?:Full\s+Movie|Full\s+Episode|Watch\s+Online|Free\s+Online|Online\s+Free|Free\s+HD|Hindi\s+Dubbed|Dual\s+Audio|English\s+Subbed|HD\s*Rip|Web-?DL|WebRip|BluRay|BRRip|BDRip|DVDRip|1080p|720p|480p|4K|2160p|UHD|HDR|HDRip|CAMRip|HQ|x264|x265|HEVC|AAC)\s*[\)\]]?/gi,"").replace(/[\(\[]\s*(?:19|20)\d{2}\s*[\)\]]/g,"").replace(/(?:S\d+E\d+|Season\s*\d+|Episode\s*\d+).*$/i,"").replace(/^[\s"'\-:–—]+|[\s"'\-:–—]+$/g,"").trim(),(!r||r.length<2)&&(r=i),console.log(`[wos:generic] Raw: "${i}" \u2192 Cleaned: "${r}" (year: ${t||"none"}, type: ${e||"unknown"})`);let c=/(^|\.)((music\.youtube\.com)|(open\.spotify\.com)|(music\.apple\.com)|(soundcloud\.com)|(tidal\.com)|(deezer\.com))$/i.test(window.location.hostname);return{title:r,type:e,year:t,season:n,episode:o,platform:"generic",platformId:null,isNonMovieContent:c}}};var Oe=[re,ae,le,ce,de];function ue(){let i=window.location.hostname;for(let e of Oe)if(e.matches(i))try{let t=e.detect();if(t?.title)return console.log(`[wos] title detected via ${e.name}:`,t),t}catch(t){console.warn(`[wos] ${e.name} detector error:`,t)}return null}if(typeof window.__wosCleanup=="function")try{window.__wosCleanup()}catch{}document.querySelectorAll("wos-overlay, wos-floating-trigger").forEach(i=>{try{i.remove()}catch{}});(()=>{let i=new q;i.mount();let e=new W,t=null,n=new V(()=>a());n.mount(),i.onHide=()=>n.setOverlayOpen(!1),i.onRescan=async()=>{if(!(!i._fullCast||i._fullCast.length===0)){i.setLoading(i._title||"Scanning shot\u2026");try{let d=$(),u=H(),f=[],h=null;d&&(h=await e.analyzeFrame(d,i._fullCast,u?.subtitleCue,u?.recentDialogue,i._indexTitleKey||i._title),h&&h.matches&&h.matches.length>0&&(f=h.matches)),f.length===0&&(f=i._fullCast.slice(0,3).map(w=>({...w,isSceneLead:!0,matchType:"top_billed",matchLabel:"Top Billed",confidence:"low"}))),i.setResults({title:i._title,titleKey:i._indexTitleKey,matches:f,mode:h?.mode||"top_billed",confidence:h?.confidence||"low",isDrmBlocked:!!h?.isDrmBlocked,faceCount:h?.faceCount||0,fullCast:i._fullCast,season:i._season,episode:i._episode,videoInfo:u,durationMs:h?.durationMs||null})}catch(d){console.warn("[wos] re-scan error:",d),i.setResults({title:i._title,matches:i._fullCast.slice(0,3).map(u=>({...u,isSceneLead:!0,matchType:"top_billed",matchLabel:"Top Billed",confidence:"low"})),mode:"top_billed",confidence:"low",fullCast:i._fullCast})}}};function o(){i.show(),n.setOverlayOpen(!0),chrome.runtime.sendMessage({type:E.REQUEST_IDENTIFY})}function s(){i.hide(),n.setOverlayOpen(!1),chrome.runtime.sendMessage({type:E.HIDE_OVERLAY})}let r=0;function a(){let d=Date.now();d-r<250||(r=d,i.isOpen()?s():o())}setInterval(()=>{if(i.isOpen()){let d=H();d&&i.updateVideoTime(d)}},1e3);let c=null;document.addEventListener("seeked",d=>{d.target&&d.target.tagName==="VIDEO"&&(clearTimeout(c),c=setTimeout(()=>{i.isOpen()&&i.onSeek(d.target.currentTime)},500))},!0),document.addEventListener("pause",async d=>{if(d.target&&d.target.tagName==="VIDEO")try{let{wosAutoPause:u=!1}=await chrome.storage.local.get("wosAutoPause");if(u&&!i.isOpen()){let f=d.target;(!f.duration||f.duration>25)&&a()}}catch{}},!0);let l=d=>{if(d.key==="Escape"&&i.isOpen()&&i.shadow?.activeElement){d.preventDefault(),s();return}let u=d.code==="KeyW"||d.key&&d.key.toLowerCase()==="w",f=d.altKey&&u&&!d.ctrlKey&&!d.metaKey,h=d.metaKey&&d.shiftKey&&u;(f||h)&&(d.preventDefault(),d.stopPropagation(),a())};window.addEventListener("keydown",l,!0);let p=(d,u,f)=>{switch(d.type){case E.PING:f({ok:!0});break;case E.GET_TITLE:{let h=ue()||{},w=h.title||null;w&&w!==t&&(ie(),t=w);let y=se(),b=H();f({title:h.title||null,type:h.type||null,year:h.year||null,platform:h.platform||null,isNonMovieContent:!!h.isNonMovieContent,season:y.season||null,episode:y.episode||null,videoInfo:b});break}case E.SHOW_OVERLAY:i.show(),n.setOverlayOpen(!0),f({ok:!0});break;case E.HIDE_OVERLAY:i.hide(),n.setOverlayOpen(!1),f({ok:!0});break;case E.UPDATE_RESULTS:if(d.error)i.setError(i._friendlyError?.(d.error)||d.error),f({ok:!0});else{let h=d.fullCast||[];(!d.matches||d.matches.length===0)&&h.length>0&&(d.matches=h.slice(0,3).map(w=>({...w,isSceneLead:!0,matchType:"top_billed",matchLabel:"Top Billed",confidence:"low"})),d.mode="top_billed",d.confidence="low"),i.setResults(d),f({ok:!0,staged:h.length>0&&!d.needsManualSearch})}return!0;case E.CAST_INDEXED:{let h=i._indexTitleKey||String(i._title||"").toLowerCase().replace(/[^a-z0-9]+/g,"-");if(d.titleKey&&h&&d.titleKey!==h){f({ok:!0,ignored:!0});break}console.log(`[wos] Cast indexing complete (${d.indexed} actors). Re-scanning active frame...`),i.isOpen()&&i._fullCast&&i._fullCast.length>0&&(async()=>{if(i.currentView!=="onscreen")return;let w=$();if(!w)return;let y=H();try{let b=await e.analyzeFrame(w,i._fullCast,y?.subtitleCue,y?.recentDialogue,i._indexTitleKey||i._title);if(!i.isOpen()||i.currentView!=="onscreen")return;b?.matches&&b.matches.length>0&&b.mode==="face_detected"&&(console.log("[wos] Updating overlay with newly indexed face matches:",b.matches.map(k=>k.name)),i.setResults({title:i._title,titleKey:i._indexTitleKey,matches:b.matches,mode:b.mode,confidence:b.confidence,isDrmBlocked:!!b.isDrmBlocked,fullCast:i._fullCast,season:i._season,episode:i._episode,videoInfo:y,durationMs:b.durationMs||null}))}catch(b){console.warn("[wos] Initial scene scan failed:",b)}})(),f({ok:!0});break}default:break}return!0};chrome.runtime.onMessage.addListener(p);let m=!1,g=setInterval(async()=>{if(document.visibilityState!=="visible"||!i.isOpen()||i.currentView!=="onscreen"||m)return;let d=$();if(!(!d||d.tagName==="VIDEO"&&d.paused||!i._fullCast||i._fullCast.length===0)){m=!0;try{let u=H(),f=await e.analyzeFrame(d,i._fullCast,u?.subtitleCue,u?.recentDialogue,i._indexTitleKey||i._title);if(f?.matches&&f.matches.length>0&&f.mode==="face_detected"){let h=(i._matches||[]).map(y=>y.id).sort().join(","),w=f.matches.map(y=>y.id).sort().join(",");h!==w&&(console.log(`[wos] \u26A1 Scene change detected (${f.durationMs}ms)! Updating on-screen actors:`,f.matches.map(y=>y.name)),i.setResults({title:i._title,titleKey:i._indexTitleKey,matches:f.matches,mode:f.mode,confidence:f.confidence,isDrmBlocked:!!f.isDrmBlocked,faceCount:f.faceCount||0,fullCast:i._fullCast,season:i._season,episode:i._episode,videoInfo:u,durationMs:f.durationMs||null}))}}catch(u){console.warn("[wos] Scene sync scan error:",u)}finally{m=!1}}},2e3);window.__wosCleanup=()=>{clearInterval(g),stopSceneScan();try{i.unmount()}catch{}try{n.unmount()}catch{}document.querySelectorAll("wos-overlay, wos-floating-trigger").forEach(d=>{try{d.remove()}catch{}}),window.removeEventListener("keydown",l,!0),chrome.runtime.onMessage.removeListener(p)}})();})();
