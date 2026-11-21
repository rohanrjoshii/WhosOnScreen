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
`;function ee(){try{let e=pe();if(e)return e}catch(e){console.warn("[wos:now-playing] MediaSession error:",e)}let i=[me,fe,ge,we,ye,be,xe,ve];for(let e of i)try{let t=e();if(t&&t.title)return t}catch{}try{let e=_e();if(e)return e}catch{}return null}function pe(){if(!navigator.mediaSession)return null;let i=location.hostname;if(!["music.youtube.com","open.spotify.com","music.apple.com","soundcloud.com","music.amazon","tidal.com","deezer.com"].some(a=>i===a||i.endsWith(`.${a}`))&&document.querySelector("video"))return null;let t=navigator.mediaSession.metadata;if(!t||!t.title)return null;let n=null;t.artwork&&t.artwork.length>0&&(n=[...t.artwork].sort((r,d)=>{let l=parseInt(r.sizes?.split("x")[0])||0;return(parseInt(d.sizes?.split("x")[0])||0)-l})[0]?.src||null);let o=!0;navigator.mediaSession.playbackState==="paused"?o=!1:navigator.mediaSession.playbackState==="none"&&(o=[...document.querySelectorAll("audio, video")].some(r=>!r.paused&&r.currentTime>0));let s="media-session";return i.includes("music.youtube.com")?s="youtube-music":i.includes("youtube.com")?s="youtube":i.includes("spotify.com")?s="spotify":i.includes("music.apple.com")?s="apple-music":i.includes("soundcloud.com")?s="soundcloud":i.includes("music.amazon")?s="amazon-music":i.includes("tidal.com")?s="tidal":i.includes("deezer.com")&&(s="deezer"),{title:t.title.trim(),artist:(t.artist||"Unknown Artist").trim(),album:t.album?t.album.trim():null,artworkUrl:n,source:s,isPlaying:o}}function me(){if(!location.hostname.includes("music.youtube.com"))return null;let i=document.querySelector("ytmusic-player-bar .title.ytmusic-player-bar, .content-info-wrapper .title"),e=document.querySelector("ytmusic-player-bar .byline.ytmusic-player-bar a, .content-info-wrapper .byline a, ytmusic-player-bar .subtitle .byline a"),t=document.querySelector("ytmusic-player-bar .image img, ytmusic-player-bar img.image"),n=i?.textContent?.trim();if(!n)return null;let o=document.querySelector("video");return{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"youtube-music",isPlaying:o?!o.paused:!0}}function fe(){if(!location.hostname.includes("youtube.com")||location.hostname.includes("music.youtube.com"))return null;let i=document.querySelectorAll("#info-rows ytd-info-row-renderer, ytd-video-description-music-section-renderer ytd-info-row-renderer"),e=null,t=null;if(i.forEach(u=>{let h=(u.querySelector("#title")?.textContent?.trim()||u.querySelector(".ytd-info-row-renderer:first-child")?.textContent?.trim()||"").toLowerCase(),m=u.querySelector("#default-metadata yt-formatted-string")?.textContent?.trim()||u.querySelector("#default-metadata a")?.textContent?.trim()||"";(h==="song"||h.includes("song"))&&m&&(e=m),(h==="artist"||h.includes("artist"))&&m&&(t=m)}),e){let u=document.querySelector("video");return{title:e,artist:t||"Unknown Artist",album:null,artworkUrl:null,source:"youtube",isPlaying:u?!u.paused:!0}}if(!((document.querySelector('meta[itemprop="genre"]')?.content?.toLowerCase()||"")==="music"))return null;let a=document.querySelector("h1.ytd-watch-metadata yt-formatted-string, #title h1 yt-formatted-string, #info-contents h1")?.textContent?.trim(),r=document.querySelector("#owner #channel-name yt-formatted-string a, ytd-video-owner-renderer #channel-name a")?.textContent?.trim();if(!a)return null;let d=a,l=r||"Unknown Artist",c=a.match(/^(.+?)\s*[-–—]\s*(.+)$/);c&&(l=c[1].trim(),d=c[2].trim()),d=d.replace(/\s*\(?\s*(Official\s*)?(Music\s*)?Video\s*\)?\s*/gi,"").replace(/\s*\[?\s*(Official\s*)?(Audio|Lyric|Lyrics)\s*\]?\s*/gi,"").replace(/\s*\|\s*.+$/,"").trim();let p=document.querySelector("video");return{title:d||a,artist:l,album:null,artworkUrl:null,source:"youtube",isPlaying:p?!p.paused:!0}}function ge(){if(!location.hostname.includes("open.spotify.com"))return null;let i=document.querySelector('[data-testid="now-playing-widget"] [data-testid="context-item-link"], .Root__now-playing-bar [data-testid="context-item-info-title"]'),e=document.querySelector('[data-testid="now-playing-widget"] [data-testid="context-item-info-artist"], .Root__now-playing-bar span[data-testid="context-item-info-subtitles"] a'),t=document.querySelector('[data-testid="now-playing-widget"] img, .Root__now-playing-bar img.cover-art-image'),n=i?.textContent?.trim();return n?{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"spotify",isPlaying:!document.querySelector('[data-testid="control-button-playpause"] [data-testid="play-icon"]')}:null}function we(){if(!location.hostname.includes("music.apple.com"))return null;let i=document.querySelector(".web-chrome-playback-lcd__song-name-scroll-inner, .lcd-meta__primary"),e=document.querySelector(".web-chrome-playback-lcd__sub-copy-scroll-inner a, .lcd-meta__secondary a"),t=document.querySelector(".web-chrome-playback-lcd__artwork img, .player-artwork img"),n=i?.textContent?.trim();return n?{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"apple-music",isPlaying:!0}:null}function ye(){if(!location.hostname.includes("soundcloud.com"))return null;let i=document.querySelector('.playbackSoundBadge__titleLink span[aria-hidden="true"], .playbackSoundBadge__title span'),e=document.querySelector(".playbackSoundBadge__lightLink"),t=document.querySelector(".playbackSoundBadge .sc-artwork span"),n=i?.textContent?.trim();if(!n)return null;let o=null;if(t){let a=t.style.backgroundImage?.match(/url\("?(.+?)"?\)/);a&&(o=a[1])}return{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:o,source:"soundcloud",isPlaying:!!document.querySelector(".playControl.playing")}}function be(){if(!location.hostname.includes("music.amazon"))return null;let i=document.querySelector('[class*="playerControls"] [class*="trackTitle"], .nowPlayingDetail .trackTitle'),e=document.querySelector('[class*="playerControls"] [class*="artistLink"], .nowPlayingDetail .trackArtist a'),t=document.querySelector('[class*="playerControls"] img[class*="artwork"], .nowPlayingDetail img'),n=i?.textContent?.trim();return n?{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"amazon-music",isPlaying:!0}:null}function xe(){if(!location.hostname.includes("tidal.com"))return null;let i=document.querySelector('[data-test="footer-track-title"], .now-playing__name'),e=document.querySelector('[data-test="footer-track-artists"] a, .now-playing__artists a'),t=document.querySelector('[data-test="current-media-imagery"] img, .now-playing__artwork img'),n=i?.textContent?.trim();return n?{title:n,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"tidal",isPlaying:!0}:null}function ve(){if(!location.hostname.includes("deezer.com"))return null;let i=document.querySelector(".track-link .track-link-text, .player-track-title a"),e=document.querySelector(".track-link-container .track-link:last-child .track-link-text, .player-track-artist a"),t=i?.textContent?.trim();return t?{title:t,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:null,source:"deezer",isPlaying:!0}:null}function _e(){let e=Array.from(document.querySelectorAll("audio")).find(s=>!s.paused&&s.currentTime>0);if(!e)return null;let t=e.closest('[class*="player"], [id*="player"], [class*="track"], [class*="song"]'),n=null,o=null;if(t){let s=t.querySelector('[class*="title"], [class*="name"], h3, h4'),a=t.querySelector('[class*="artist"], [class*="author"], [class*="subtitle"]');n=s?.textContent?.trim(),o=a?.textContent?.trim()}return n?{title:n,artist:o||"Unknown Artist",album:null,artworkUrl:null,source:"generic",isPlaying:!0}:null}var O="wos_mc_";function te(){try{return location.origin||"extension"}catch{return"extension"}}function ke(i){return i?i.replace(/[\(\[](?:official\s*(?:video|audio|music\s*video|lyric\s*video|hd|4k)?|audio|lyrics?|visualizer|video|hd|4k)[\)\]]/gi,"").replace(/[\(\[](?:feat\.|ft\.|with)[^\)\]]+[\)\]]/gi,"").replace(/\s*\|\s*.*$/g,"").replace(/\s+/g," ").trim():""}function Ce(i){return i?i.replace(/[\(\[](?:feat\.|ft\.|with)[^\)\]]+[\)\]]/gi,"").replace(/\s*-\s*Topic$/i,"").replace(/\s+/g," ").trim():""}var Y=class{constructor(){this._mem=new Map,this._persisted=new Map;try{chrome.storage.onChanged.addListener((e,t)=>{if(t!=="local")return;Object.entries(e).some(([o,s])=>o.startsWith(O)&&s.newValue===void 0)&&this.clearMemory()})}catch{}}_makeTimeKey(e,t){let n=Math.floor((t||0)/15),o=(e||"general").toLowerCase().replace(/[^a-z0-9]+/g,"-");return`${te()}|${o}:t${n}`}async getSongAtTime(e,t){if(typeof t!="number"||isNaN(t))return null;let n=this._makeTimeKey(e,t),o=Date.now();if(this._mem.has(n)){let a=this._mem.get(n);if(o<=a.expiresAt)return a.song;this._mem.delete(n)}let s=O+n;try{let r=(await chrome.storage.local.get(s))[s];return r?o>r.expiresAt?(chrome.storage.local.remove(s),null):(this._mem.set(n,r),this._persisted.set(n,r),r.song):null}catch{return null}}async cacheSongAtTime(e,t,n,o=12096e5){if(!n||!n.title)return;let s=Date.now(),a={...n,title:ke(n.title)||n.title,artist:Ce(n.artist)||n.artist},r={song:a,expiresAt:s+o},d=Math.max(0,Math.floor((t||0)/15)),l=`${te()}|${(e||"general").toLowerCase().replace(/[^a-z0-9]+/g,"-")}`,c=[d],p={},u=!1;for(let h of c){let m=`${l}:t${h}`,g=this._persisted.get(m)||this._mem.get(m);this._mem.set(m,r),(!g||g.expiresAt<=s||!Se(g.song,a))&&(p[O+m]=r,u=!0)}if(u)try{await chrome.storage.local.set(p);for(let h of Object.keys(p))this._persisted.set(h.slice(O.length),r)}catch(h){console.warn("[wos:music-cache] Storage set error:",h)}}clearMemory(){this._mem.clear(),this._persisted.clear()}};function Se(i,e){return i?.title===e?.title&&i?.artist===e?.artist&&(i?.album||null)===(e?.album||null)&&(i?.source||null)===(e?.source||null)}var F=new Y;function X(i=document){let e=[];try{let t=i.querySelectorAll("video");for(let n of t)e.push(n)}catch{}try{let t=i.querySelectorAll("*");for(let n of t)n.shadowRoot&&e.push(...X(n.shadowRoot))}catch{}return e}function I(){let i=X(document);try{let o=Array.from(document.querySelectorAll("iframe"));for(let s of o)try{let a=s.contentDocument||s.contentWindow?.document;a&&i.push(...X(a))}catch{}}catch{}if(i.length===0)return null;let e=i.filter(o=>{try{let s=o.getBoundingClientRect();return s.width>=160&&s.height>=90}catch{return!1}});if(e.length===0)return i[0]||null;let t=e.find(o=>!o.paused&&o.currentTime>0);if(t)return t;let n=e.map(o=>{let s=o.getBoundingClientRect(),a=s.width*s.height,r=s.top<window.innerHeight&&s.bottom>0&&s.left<window.innerWidth&&s.right>0,d=!!(o.currentSrc||o.src||o.querySelector("source")),l=a+(r?1e6:0)+(d?5e5:0);return{video:o,score:l}});return n.sort((o,s)=>s.score-o.score),n[0]?.video||e[0]}function $(){let i=I();if(i)return i;let t=Array.from(document.querySelectorAll("iframe")).filter(o=>{try{let s=o.getBoundingClientRect();return s.width>=280&&s.height>=150&&s.top<window.innerHeight&&s.bottom>0}catch{return!1}});if(t.length>0)return t.sort((o,s)=>{let a=o.getBoundingClientRect(),r=s.getBoundingClientRect();return r.width*r.height-a.width*a.height}),t[0];let n=Array.from(document.querySelectorAll("#player, .player, #video-player, .video-player, .jwplayer, .video-js, #player-container, .player-holder"));for(let o of n){let s=o.getBoundingClientRect();if(s.width>=280&&s.height>=150)return o}return null}function z(i){if(!i?.getBoundingClientRect)return null;let e=i.getBoundingClientRect(),t={left:e.left,top:e.top,width:e.width,height:e.height,right:e.right,bottom:e.bottom};try{let n=i.ownerDocument?.defaultView?.frameElement;for(;n;){let o=n.getBoundingClientRect();t={left:t.left+o.left,top:t.top+o.top,width:t.width,height:t.height,right:t.right+o.left,bottom:t.bottom+o.top},n=n.ownerDocument?.defaultView?.frameElement}}catch{}return t}function H(){let i=I();if(!i||isNaN(i.duration))return null;let e=Number.isFinite(i.currentTime)?i.currentTime:0,t=i.duration,n=Number.isFinite(t)&&t>0;return{currentTime:e,duration:n?t:null,formattedTime:ne(e),formattedDuration:n?ne(t):"Live",progressPercent:n?Math.min(100,e/t*100):0,isPaused:i.paused,subtitleCue:Q(),recentDialogue:Ee(45)}}var B=[],G="";function ie(){B.length=0,G="",R={value:null,expiresAt:0}}function oe(){if(!document.querySelector("video, iframe"))return;let i=Q();if(!i||i===G)return;G=i;let e=I(),t=e&&e.currentTime||0,n=Date.now();B.push({videoTime:t,realTime:n,text:i}),B.length>50&&B.shift()}setInterval(oe,750);function Ee(i=45){oe();let e=I(),t=e&&e.currentTime||0,n=Date.now(),s=B.filter(r=>t>0&&Math.abs(r.videoTime-t)<=i?!0:n-r.realTime<=i*1e3).map(r=>r.text),a=Q();return a&&!s.includes(a)&&s.push(a),s.join(`
`)}var R={value:null,expiresAt:0};function Q(){let i=Date.now();if(i<R.expiresAt)return R.value;let e=[".player-timedtext",".player-timedtext-text-container",".player-timedtext-text-container span",".rendererContainer",".atvwebplayersdk-captions-overlay",".timedTextOverlay","span.timedTextOverlay",".ytp-caption-segment",".caption-window",".shaka-text-container",".bmpui-ui-subtitle-label",'[data-testid="subtitles-container"]','[data-testid="player-caption"]',".caption-style",".subtitle-text",".timedTextContainer",'[class*="timed-text"]','[class*="timedtext"]','[class*="subtitle"]','[class*="caption"]'];for(let n of e)try{let o=document.querySelector(n);if(o&&o.innerText&&o.innerText.trim().length>0){let s=o.innerText.trim();return R={value:s,expiresAt:i+250},s}}catch{}let t=Array.from(document.querySelectorAll("video"));for(let n of t)try{if(n.textTracks)for(let o=0;o<n.textTracks.length;o++){let s=n.textTracks[o];if(s.activeCues&&s.activeCues.length>0){let a=s.activeCues[0];if(a&&a.text)return R={value:a.text,expiresAt:i+250},a.text}}}catch{}return R={value:null,expiresAt:i+250},null}function se(){let i=window.location.pathname,e=document.title+" "+(document.body?.innerText?.slice(0,5e3)||""),t=i.match(/season[/-](\d+)[/-]episode[/-](\d+)/i)||i.match(/\/s(\d+)[/-]e(\d+)/i);if(t)return{season:parseInt(t[1],10),episode:parseInt(t[2],10)};let n=e.match(/(?:Season|S)\s*(\d+)[^\w\n]{1,5}(?:Episode|Ep|E)\s*(\d+)/i);if(n)return{season:parseInt(n[1],10),episode:parseInt(n[2],10)};let o=e.match(/(?:Episode|Ep)\s*(\d+)/i)||i.match(/episode[/-](\d+)/i);return o?{season:1,episode:parseInt(o[1],10)}:{season:null,episode:null}}function ne(i){if(!Number.isFinite(Number(i))||i<0)return"0:00";let e=Math.floor(i),t=Math.floor(e/3600),n=Math.floor(e%3600/60),o=e%60;return t>0?`${t}:${n.toString().padStart(2,"0")}:${o.toString().padStart(2,"0")}`:`${n}:${o.toString().padStart(2,"0")}`}var Te='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',Me='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',V=class{constructor(){this.host=null,this.shadow=null,this.panel=null,this.content=null,this.closeBtn=null,this.searchToggleBtn=null,this.titleText=null,this.searchBar=null,this.searchInput=null,this._nowPlayingInterval=null,this._lastNowPlaying=null,this.onHide=null,this.onRescan=null,this._previouslyFocused=null,this.state="hidden",this.currentView="onscreen",this.previousListView="onscreen",this._matches=[],this._fullCast=[],this._title="",this._season=null,this._episode=null,this._selectedPerson=null,this._personDetails=null,this._videoTime=null,this._isDrmBlocked=!1,this._needsApiKey=!1,this._needsManualSearch=!1,this._indexTitleKey=null,this._popularSuggestions=[]}mount(){if(this.host)return;this.host=document.createElement("wos-overlay"),this.host.setAttribute("popover","manual"),this.host.style.cssText="all: initial; position: fixed; top: 0; left: 0; width: 0; height: 0; margin: 0; padding: 0; border: 0; z-index: 2147483647; pointer-events: none;",document.documentElement.appendChild(this.host),this.shadow=this.host.attachShadow({mode:"closed"}),this._fullscreenHandler=()=>this._syncFullscreenParent(),window.addEventListener("fullscreenchange",this._fullscreenHandler),this._syncFullscreenParent();let e=document.createElement("style");e.textContent=J,this.shadow.appendChild(e),this.panel=this._buildPanel(),this.shadow.appendChild(this.panel)}_syncFullscreenParent(){if(!this.host)return;let e=document.fullscreenElement||document.documentElement;if(this.host.parentNode!==e)try{e.appendChild(this.host)}catch{this.host.parentNode!==document.documentElement&&document.documentElement.appendChild(this.host)}}unmount(){try{this.host?.hidePopover?.()}catch{}this._stopNowPlayingPolling(),this._fullscreenHandler&&(window.removeEventListener("fullscreenchange",this._fullscreenHandler),this._fullscreenHandler=null),this.host&&(this.host.remove(),this.host=null,this.shadow=null,this.panel=null)}isOpen(){return this.panel?.classList.contains("wos-visible")??!1}show(){this.panel||this.mount(),this.isOpen()||(this._previouslyFocused=document.activeElement),this.panel.inert=!1,this.panel.setAttribute("aria-hidden","false"),this.panel.classList.add("wos-visible");try{this.host.showPopover?.()}catch{}this.state="loading",this._renderLoading(),this._startNowPlayingPolling(),requestAnimationFrame(()=>this.closeBtn?.focus({preventScroll:!0}))}hide(){if(!this.panel)return;let e=this.isOpen();this.panel.classList.remove("wos-visible");try{this.host.hidePopover?.()}catch{}this.panel.setAttribute("aria-hidden","true"),this.panel.inert=!0,this.state="hidden",this._stopNowPlayingPolling(),this._selectedPerson=null,this._personDetails=null,e&&typeof this.onHide=="function"&&this.onHide(),e&&this._previouslyFocused?.isConnected&&this._previouslyFocused.focus({preventScroll:!0}),this._previouslyFocused=null}setLoading(e){this.state="loading",this.content?.setAttribute("aria-busy","true"),e&&this.titleText&&(this.titleText.textContent=e),this._renderLoading()}updateVideoTime(e){e&&(this._videoTime=e)}setResults(e,t,n){e&&typeof e=="object"&&!Array.isArray(e)?(this._matches=Array.isArray(e.matches)?e.matches:[],this._fullCast=Array.isArray(e.fullCast)?e.fullCast:[],this._title=e.title||e.detectedTitle||"",this._indexTitleKey=e.titleKey||this._normalizeTitleKey(this._title),this._season=e.season||null,this._episode=e.episode||null,this._needsManualSearch=e.needsManualSearch||!1,this._isNonMovieContent=e.isNonMovieContent||!1,this._needsApiKey=!!e.needsApiKey,this._isDrmBlocked=!!e.isDrmBlocked,this._popularSuggestions=e.popularSuggestions||[],this._durationMs=e.durationMs||null,this._mode=e.mode||null,e.videoInfo&&this.updateVideoTime(e.videoInfo)):(this._matches=Array.isArray(e)?e:[],this._fullCast=Array.isArray(t)?t:[],this._title=n||"",this._indexTitleKey=this._normalizeTitleKey(this._title),this._needsManualSearch=!1,this._needsApiKey=!1,this._popularSuggestions=[],this._durationMs=null,this._mode=null),this._matches.length===0&&this._fullCast.length>0&&(this._matches=this._fullCast.slice(0,3).map(o=>({...o,isSceneLead:!0}))),this.titleText&&(this.titleText.textContent=this._title||(this._needsManualSearch?"Who's On Screen":"X-Ray"),this.titleText.title=this._title||""),this.state="results",this.currentView="onscreen",this.previousListView="onscreen",this._selectedPerson=null,this._personDetails=null,this.content?.setAttribute("aria-busy","false"),this._renderCurrentView()}setError(e){this.state="error",this.titleText&&(this.titleText.textContent="Who's On Screen"),this.content?.setAttribute("aria-busy","false"),this._renderError(e)}_buildPanel(){let e=document.createElement("div");e.className="wos-panel",e.tabIndex=-1,e.setAttribute("role","dialog"),e.setAttribute("aria-modal","false"),e.setAttribute("aria-label","Who's On Screen X-Ray"),e.setAttribute("aria-hidden","true"),e.inert=!0;let t=document.createElement("div");t.className="wos-header";let n=document.createElement("div");n.className="wos-header-title-wrap",this.titleText=document.createElement("span"),this.titleText.className="wos-title-text",this.titleText.textContent="Who's On Screen",this.searchToggleBtn=document.createElement("button"),this.searchToggleBtn.type="button",this.searchToggleBtn.className="wos-search-toggle",this.searchToggleBtn.setAttribute("aria-label","Search or change title"),this.searchToggleBtn.title="Change title",this.searchToggleBtn.innerHTML=Me,this.searchToggleBtn.addEventListener("click",l=>{l.stopPropagation(),this._toggleSearchBar()});let o=document.createElement("button");o.type="button",o.className="wos-close-btn",o.setAttribute("aria-label","Close"),o.title="Close",o.innerHTML=Te,this.closeBtn=o,o.addEventListener("click",()=>{this.hide(),chrome.runtime.sendMessage({type:E.HIDE_OVERLAY})}),n.append(this.titleText,this.searchToggleBtn),n.addEventListener("click",()=>this._toggleSearchBar()),t.append(n,o),this.searchBar=document.createElement("div"),this.searchBar.className="wos-search-bar",this.searchBar.style.display="none",this.searchInput=document.createElement("input"),this.searchInput.className="wos-search-input",this.searchInput.type="search",this.searchInput.setAttribute("aria-label","Search movie or show title"),this.searchInput.placeholder="Search movie or show\u2026",this.searchInput.addEventListener("keydown",l=>{l.key==="Enter"&&this._handleSearchSubmit(),l.key==="Escape"&&this._toggleSearchBar(!1)});let s=document.createElement("button");s.type="button",s.className="wos-search-submit",s.textContent="Find",s.addEventListener("click",()=>this._handleSearchSubmit()),this.searchBar.append(this.searchInput,s),this.content=document.createElement("div"),this.content.className="wos-content",this.content.setAttribute("aria-live","polite"),this.content.setAttribute("aria-busy","false");let a=document.createElement("div");a.className="wos-footer";let d=(navigator.userAgentData?.platform||navigator.platform||"").toLowerCase().includes("mac");return a.innerHTML=`
      <span class="wos-footer-brand">WhosOnScreen</span>
      <span class="wos-footer-dot">\u2022</span>
      <span class="wos-footer-shortcut">${d?"\u2325W":"Alt+W"}</span>
    `,e.append(t,this.searchBar,this.content,a),e.addEventListener("keydown",l=>{if(l.key!=="Tab")return;let c=Array.from(e.querySelectorAll("button:not([disabled]), input, a[href]")).filter(h=>h.offsetParent!==null||h===this.shadow?.activeElement);if(c.length===0){l.preventDefault(),e.focus();return}let p=c[0],u=c[c.length-1];l.shiftKey&&this.shadow?.activeElement===p?(l.preventDefault(),u.focus()):!l.shiftKey&&this.shadow?.activeElement===u&&(l.preventDefault(),p.focus())}),e}_toggleSearchBar(e){if(!this.searchBar)return;let t=typeof e=="boolean"?e:this.searchBar.style.display==="none";this.searchBar.style.display=t?"flex":"none",t&&(this.searchInput.value=this._title||"",setTimeout(()=>{this.searchInput.focus(),this.searchInput.select()},50))}_switchView(e){this.currentView=e,e!=="detail"&&(this.previousListView=e),this._renderCurrentView()}_renderCurrentView(){if(this.content.innerHTML="",this.content?.setAttribute("aria-busy","false"),this.currentView==="detail"&&this._selectedPerson){this._renderActorDetail(this._selectedPerson);return}if(this._needsManualSearch||this._matches.length===0&&this._fullCast.length===0){this._renderManualSearchCard();let e=this._buildQuietMusicRow();e&&this.content.appendChild(e);return}if(this.currentView==="onscreen"){let e=this._matches&&this._matches.length>0?this._matches:[];if(e.length===0&&this._fullCast.length>0&&(e=this._fullCast.slice(0,3)),e.length===0){this._renderEmptyOnScreen();let r=this._buildQuietMusicRow();r&&this.content.appendChild(r);return}let t=document.createElement("div");t.className="wos-list-container";let n=document.createElement("div");n.className="wos-section-title";let o=document.createElement("span");if(o.className="wos-section-title-text",o.textContent="IN THIS SCENE",n.appendChild(o),this._durationMs){let r=document.createElement("span");r.className="wos-timing-badge",r.innerHTML=`<span class="wos-timing-bolt">\u26A1</span> ${this._durationMs}ms`,r.title=`Identified in ${this._durationMs} milliseconds`,n.appendChild(r)}else if(this._mode==="face_detected"||e&&e.some(r=>r.matchType==="face_match")){let r=document.createElement("span");r.className="wos-timing-badge",r.innerHTML='<span class="wos-timing-bolt">\u26A1</span> Live Match',n.appendChild(r)}t.appendChild(n);let s=document.createElement("div");if(s.className="wos-cards-list",e.forEach((r,d)=>{s.appendChild(this._createCard(r,d))}),t.appendChild(s),this._fullCast.length>0){let r=document.createElement("div");r.className="wos-fullcast-row";let d=document.createElement("button");d.type="button",d.className="wos-fullcast-link",d.innerHTML=`<span>Full Cast (${this._fullCast.length})</span> <span class="wos-arrow">\u2192</span>`,d.addEventListener("click",()=>{this._switchView("fullcast")}),r.appendChild(d),t.appendChild(r)}this.content.appendChild(t);let a=this._buildQuietMusicRow();a&&this.content.appendChild(a);return}if(this.currentView==="fullcast"){if(this._fullCast.length===0){this._renderEmpty();return}let e=document.createElement("div");e.className="wos-list-container";let t=document.createElement("div");t.className="wos-back-row";let n=document.createElement("button");n.type="button",n.className="wos-back-link",n.innerHTML="<span>\u2190 In This Scene</span>",n.addEventListener("click",()=>{this._switchView("onscreen")}),t.appendChild(n),e.appendChild(t);let o=document.createElement("div");o.className="wos-section-title",o.textContent=`ALL CAST (${this._fullCast.length})`,e.appendChild(o);let s=document.createElement("div");s.className="wos-cards-list",this._fullCast.forEach((r,d)=>{s.appendChild(this._createCard(r,d))}),e.appendChild(s),this.content.appendChild(e);let a=this._buildQuietMusicRow();a&&this.content.appendChild(a)}}_createCard(e,t){let n=document.createElement("div");n.className="wos-card",n.setAttribute("role","button"),n.setAttribute("tabindex","0"),n.setAttribute("aria-label",`${e.name||"Actor"}${e.character?` as ${e.character}`:""}`),n.title=`View ${e.name||"actor"}'s profile & notable works`,n.addEventListener("click",()=>this._openActorDetail(e)),n.addEventListener("keydown",l=>{(l.key==="Enter"||l.key===" ")&&(l.preventDefault(),this._openActorDetail(e))});let o=document.createElement("div");if(o.className="wos-photo-wrap",e.profileUrl){let l=document.createElement("img");l.className="wos-photo",l.src=e.profileUrl,l.alt=e.name||"Actor",l.loading="lazy",l.onerror=()=>l.replaceWith(this._createPhotoPlaceholder(e.name)),o.appendChild(l)}else o.appendChild(this._createPhotoPlaceholder(e.name));n.appendChild(o);let s=document.createElement("div");s.className="wos-info";let a=document.createElement("div");a.className="wos-actor-name-row";let r=document.createElement("div");if(r.className="wos-actor-name",r.textContent=e.name||"Unknown",a.appendChild(r),e.matchLabel&&e.matchLabel!=="Top Billed"){let l=document.createElement("span"),c=e.matchLabel==="On Screen"||e.matchLabel==="Speaking";l.className=`wos-match-pill ${c?"wos-match-pill-live":""}`,l.textContent=e.matchLabel,a.appendChild(l)}if(s.appendChild(a),e.character){let l=document.createElement("div");l.className="wos-character-name",l.textContent=`as ${e.character}`,s.appendChild(l)}n.appendChild(s);let d=document.createElement("div");return d.className="wos-card-arrow",d.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',n.appendChild(d),n.style.setProperty("--wos-i",t),n}_openActorDetail(e){this._selectedPerson=e,this.currentView="detail",this.content.innerHTML="",this._renderActorDetail(e),chrome.runtime.sendMessage({type:E.GET_PERSON_DETAILS,personId:e.id,personName:e.name},t=>{t?.ok&&t.details&&this._selectedPerson?.id===e.id&&(t.details.birthday&&(e.birthday=t.details.birthday),t.details.age!==void 0&&t.details.age!==null&&(e.age=t.details.age),t.details.deathday&&(e.deathday=t.details.deathday),this._personDetails=t.details,this._renderActorDetail(e,t.details))})}_renderActorDetail(e,t=this._personDetails){this.content.innerHTML="";let n=document.createElement("div");n.className="wos-detail-view";let o=document.createElement("button");o.type="button",o.className="wos-detail-back-btn";let s=this.previousListView==="onscreen"?"In This Scene":"Full Cast";o.innerHTML=`
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
      <span>${s}</span>
    `,o.addEventListener("click",()=>{this._selectedPerson=null,this._personDetails=null,this._switchView(this.previousListView)}),n.appendChild(o);let a=document.createElement("div");a.className="wos-detail-hero";let r=t?.profileUrlLarge||t?.profileUrl||e.profileUrlLarge||e.profileUrl;if(r){let y=document.createElement("img");y.className="wos-detail-photo",y.src=r,y.alt=e.name,a.appendChild(y)}else{let y=document.createElement("div");y.className="wos-detail-photo-placeholder",y.textContent=(e.name||"?")[0].toUpperCase(),a.appendChild(y)}let d=document.createElement("div");d.className="wos-detail-hero-info";let l=document.createElement("h2");l.className="wos-detail-name",l.textContent=e.name;let c=document.createElement("div");c.className="wos-detail-role",c.textContent=e.character?`as ${e.character}`:"Cast Member",d.append(l,c);let p=t?.birthday||e.birthday,u=t?.deathday||e.deathday,h=t?.age??e.age??this._calculateAge(p,u),m=[];if(h!=null)m.push(`${h} yrs`);else if(p){let y=String(p).slice(0,4);y&&m.push(`Born ${y}`)}if(t?.placeOfBirth){let y=t.placeOfBirth.split(",").map(L=>L.trim()),A=y.length>2?`${y[0]}, ${y[y.length-1]}`:t.placeOfBirth;m.push(A)}else t?.knownForDepartment&&t.knownForDepartment!=="Acting"&&m.push(t.knownForDepartment);if(m.length>0){let y=document.createElement("div");y.className="wos-detail-submeta",y.textContent=m.join(" \u2022 "),d.appendChild(y)}a.appendChild(d),n.appendChild(a);let g=t?.biography||e.knownFor||`Appearing as ${e.character||"cast member"} in ${this._title||"this title"}.`,f=document.createElement("div");f.className="wos-detail-section";let w=g.length>180;if(f.innerHTML=`
      <div class="wos-detail-section-title">About</div>
      <p class="wos-detail-bio ${w?"clamped":""}">${this._escapeHtml(g)}</p>
      ${w?'<button class="wos-bio-more-btn">Read more</button>':""}
    `,w){let y=f.querySelector(".wos-bio-more-btn"),A=f.querySelector(".wos-detail-bio");y.addEventListener("click",()=>{let L=A.classList.toggle("clamped");y.textContent=L?"Read more":"Show less"})}n.appendChild(f);let x=t?.credits||[];if(x.length===0&&e.knownFor&&(x=e.knownFor.split(",").map((y,A)=>({id:`kf-${A}`,title:y.trim(),role:"Notable Work",year:null,posterUrl:null})).filter(y=>!!y.title)),x.length>0){let y=document.createElement("div");y.className="wos-detail-section";let A=document.createElement("div");A.className="wos-detail-section-title",A.textContent="Notable Works",y.appendChild(A);let L=document.createElement("div");L.className="wos-film-grid",x.slice(0,9).forEach(C=>{let D=document.createElement("div");D.className="wos-film-card",D.setAttribute("role","button"),D.setAttribute("tabindex","0"),D.title=`Search "${C.title}" on TMDB`,D.addEventListener("click",()=>{window.open(`https://www.themoviedb.org/search?query=${encodeURIComponent(C.title)}`,"_blank","noopener,noreferrer")});let P=document.createElement("div");if(P.className="wos-film-poster-wrap",C.posterUrl){let N=document.createElement("img");N.className="wos-film-poster",N.src=C.posterUrl,N.alt=C.title,N.loading="lazy",N.onerror=()=>{P.innerHTML=`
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
        `,D.appendChild(K),L.appendChild(D)}),y.appendChild(L),n.appendChild(y)}let _=document.createElement("div");_.className="wos-detail-links";let k=e.name||"Actor",b=encodeURIComponent(k),T=t?.id&&Number(t.id)>1e4?t.id:e.id&&Number(e.id)>1e4?e.id:null,v=document.createElement("a");v.className="wos-detail-link wos-tmdb-link",v.href=T?`https://www.themoviedb.org/person/${T}`:`https://www.themoviedb.org/search/person?query=${b}`,v.target="_blank",v.rel="noopener noreferrer",v.title=`View ${k}'s full filmography on TMDB`,v.innerHTML='<span class="wos-link-icon">\u{1F3AC}</span><span>TMDB Profile \u2197</span>';let S=t?.imdbId&&/^nm\d+$/.test(t.imdbId)?t.imdbId:null,M=document.createElement("a");M.className="wos-detail-link wos-imdb-link",M.href=S?`https://www.imdb.com/name/${S}`:`https://www.imdb.com/find/?q=${b}&s=nm`,M.target="_blank",M.rel="noopener noreferrer",M.title=`View ${k} on IMDb`,M.innerHTML='<span class="wos-link-icon">\u2B50</span><span>IMDb \u2197</span>',_.append(M,v),n.appendChild(_),this.content.appendChild(n)}_buildQuietMusicRow(){let e=document.createElement("div");if(e.className="wos-quiet-music-row",this._lastNowPlaying&&this._lastNowPlaying.title){let n=this._lastNowPlaying;return e.innerHTML=`
        <span class="wos-music-icon">\u266B</span>
        <span class="wos-music-text" title="${this._escapeHtml(n.title)} \u2014 ${this._escapeHtml(n.artist||"")}">
          <strong>${this._escapeHtml(n.title)}</strong> ${n.artist?`\u2014 ${this._escapeHtml(n.artist)}`:""}
        </span>
      `,e}let t=document.createElement("button");return t.type="button",t.className="wos-quiet-music-btn",t.innerHTML=`
      <span class="wos-music-icon">\u266B</span>
      <span>What song is this?</span>
    `,t.addEventListener("click",()=>this._identifySong(t)),e.appendChild(t),e}_startNowPlayingPolling(){this._stopNowPlayingPolling(),this._pollNowPlaying(),this._nowPlayingInterval=setInterval(()=>this._pollNowPlaying(),3e3)}_stopNowPlayingPolling(){this._nowPlayingInterval&&(clearInterval(this._nowPlayingInterval),this._nowPlayingInterval=null)}async _pollNowPlaying(){if(!this.panel||!this.isOpen())return;let t=I()?.currentTime;if(this._title&&typeof t=="number"){let o=await F.getSongAtTime(this._title,t);if(o){(!this._lastNowPlaying||this._lastNowPlaying.title!==o.title)&&(this._lastNowPlaying=o,this._renderCurrentView());return}}let n=ee();if(!n){this._lastNowPlaying&&(this._lastNowPlaying=null,this._renderCurrentView());return}this._title&&typeof t=="number"&&F.cacheSongAtTime(this._title,t,n),!(this._lastNowPlaying&&this._lastNowPlaying.title===n.title&&this._lastNowPlaying.artist===n.artist)&&(this._lastNowPlaying=n,this._renderCurrentView())}async onSeek(e){if(!(!this.panel||!this.isOpen())){if(this._title&&typeof e=="number"){let t=await F.getSongAtTime(this._title,e);if(t){this._lastNowPlaying=t,this._renderCurrentView();return}}this._pollNowPlaying()}}async _identifySong(e){if(!e._wosIdentifying){e._wosIdentifying=!0,e.disabled=!0,e.innerHTML='<span class="wos-music-icon">\u266B</span><span>Listening\u2026</span>';try{let t=await new Promise(n=>{chrome.runtime.sendMessage({type:E.IDENTIFY_SONG},o=>n(o))});if(t?.ok&&t.song){let n={title:t.song.title,artist:t.song.artist,album:t.song.album,isPlaying:!0};this._lastNowPlaying=n;let o=I();this._title&&typeof o?.currentTime=="number"&&F.cacheSongAtTime(this._title,o.currentTime,n),this._renderCurrentView()}else{let n=t?.error&&t.error.includes("toolbar")?"Click toolbar icon":t?.error||"No song found";e.innerHTML=`<span class="wos-music-icon">\u266B</span><span>${this._escapeHtml(n.slice(0,24))}</span>`,t?.error&&(e.title=t.error),setTimeout(()=>{e._wosIdentifying=!1,e.disabled=!1,e.title="",e.innerHTML='<span class="wos-music-icon">\u266B</span><span>What song is this?</span>'},3500)}}catch{e.innerHTML=`<span class="wos-music-icon">\u266B</span><span>Couldn't identify</span>`,setTimeout(()=>{e._wosIdentifying=!1,e.disabled=!1,e.innerHTML='<span class="wos-music-icon">\u266B</span><span>What song is this?</span>'},3e3)}}}_renderManualSearchCard(){this.content.innerHTML="";let e=document.createElement("div");e.className="wos-search-prompt-card",e.innerHTML=`
      <div class="wos-prompt-title">Identify Movie or Show</div>
      <p class="wos-prompt-sub">Search to load cast & detect on-screen actors:</p>
    `;let t=document.createElement("div");t.className="wos-prompt-input-row";let n=document.createElement("input");n.className="wos-search-input",n.type="search",n.placeholder="e.g. Oppenheimer, Panchayat, Inception\u2026",n.addEventListener("keydown",r=>{if(r.key==="Enter"){let d=n.value.trim();d&&this._handleSearchSubmit(d)}});let o=document.createElement("button");o.type="button",o.className="wos-search-submit",o.textContent="Find",o.addEventListener("click",()=>{let r=n.value.trim();r&&this._handleSearchSubmit(r)}),t.append(n,o),e.appendChild(t);let s=this._popularSuggestions&&this._popularSuggestions.length>0?this._popularSuggestions:["Oppenheimer","Inception","The Night Manager","Panchayat","Stranger Things","Sh\u014Dgun"],a=document.createElement("div");a.className="wos-pills-wrap",s.forEach(r=>{let d=document.createElement("button");d.type="button",d.className="wos-pill",d.textContent=r,d.addEventListener("click",()=>{n.value=r,this._handleSearchSubmit(r)}),a.appendChild(d)}),e.appendChild(a),this.content.appendChild(e),setTimeout(()=>n.focus(),60)}_handleSearchSubmit(e){let t=(typeof e=="string"?e:this.searchInput?.value||"").trim();t&&(this._needsManualSearch=!1,this._toggleSearchBar(!1),this.setLoading(t),chrome.runtime.sendMessage({type:E.SEARCH_TITLE,title:t},n=>{n?.ok&&n.data?this.setResults({title:n.data.title,titleKey:n.data.titleKey,matches:n.data.matches,fullCast:n.data.fullCast,needsApiKey:n.data.needsApiKey}):this.setError(this._friendlyError(n?.error||`No matches found for "${t}".`))}))}_renderLoading(){this.content.innerHTML="",this.content?.setAttribute("aria-busy","true");for(let e=0;e<3;e++){let t=document.createElement("div");t.className="wos-skeleton",t.innerHTML=`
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
    `;let n=document.createElement("button");n.type="button",n.className="wos-pill",n.style.marginTop="12px",n.textContent="Search another title",n.addEventListener("click",()=>this._renderManualSearchCard()),t.appendChild(n),this.content.appendChild(t)}_createPhotoPlaceholder(e){let t=document.createElement("div");return t.className="wos-photo-placeholder",t.textContent=(e||"?")[0].toUpperCase(),t}_normalizeTitleKey(e){return String(e||"").toLowerCase().replace(/[^a-z0-9]+/g,"-")}_friendlyError(e){let t=String(e||"");return/TMDB HTTP 401|unauthori[sz]ed|api key/i.test(t)?"TMDB API token needed. Open Settings to configure.":/HTTP 429|rate limit/i.test(t)?"Rate limit reached. Please wait a moment.":t||"Something went wrong."}_formatDate(e){if(!e)return"";try{let[t,n,o]=e.split("-"),s=Number(t),a=Number(n),r=Number(o);if(!s||!a||!r)return e;let l=["January","February","March","April","May","June","July","August","September","October","November","December"][a-1];return l?`${l} ${r}, ${s}`:e}catch{return e}}_calculateAge(e,t){if(!e)return null;try{let n=new Date(e);if(isNaN(n.getTime()))return null;let o=t?new Date(t):new Date;return Math.floor((o-n)/(365.25*24*60*60*1e3))}catch{return null}}_escapeHtml(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}};var Ae='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M7 18c0-2.2 2.2-4 5-4s5 1.8 5 4"/><path d="M3 12h2M19 12h2M12 3v2M12 19v2"/></svg>',q=class{constructor(e){this.onToggle=e,this.host=null,this.shadow=null,this.btn=null,this.idleTimer=null,this.isVisible=!1,this.overlayOpen=!1,this._pointerRaf=0,this._fullscreenHandler=null,this._pointerActivityHandler=null,this._qualifyingTimer=null}mount(){if(this.host)return;this.host=document.createElement("wos-floating-trigger"),this.host.setAttribute("popover","manual"),this.host.style.cssText="all: initial; position: fixed; top: 24px; right: 24px; width: 0; height: 0; margin: 0; padding: 0; border: 0; z-index: 2147483640; pointer-events: auto;",document.documentElement.appendChild(this.host),this._fullscreenHandler=()=>this._syncFullscreenParent(),window.addEventListener("fullscreenchange",this._fullscreenHandler),this._syncFullscreenParent(),this.shadow=this.host.attachShadow({mode:"closed"});let e=document.createElement("style");e.textContent=`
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
    `,this.btn.addEventListener("click",t=>{t.stopPropagation(),this.onToggle&&this.onToggle()}),this.shadow.appendChild(this.btn),this._setupListeners()}_syncFullscreenParent(){if(!this.host)return;let e=document.fullscreenElement||document.documentElement;if(this.host.parentNode!==e)try{e.appendChild(this.host)}catch{this.host.parentNode!==document.documentElement&&document.documentElement.appendChild(this.host)}}unmount(){try{this.host?.hidePopover?.()}catch{}this._pointerRaf&&cancelAnimationFrame(this._pointerRaf),this.idleTimer&&clearTimeout(this.idleTimer),this._qualifyingTimer&&clearInterval(this._qualifyingTimer),this._pointerActivityHandler&&(window.removeEventListener("mousemove",this._pointerActivityHandler),window.removeEventListener("pointerdown",this._pointerActivityHandler),this._pointerActivityHandler=null),this._fullscreenHandler&&(window.removeEventListener("fullscreenchange",this._fullscreenHandler),this._fullscreenHandler=null),this.host?.remove(),this.host=null,this.shadow=null,this.btn=null}_setupListeners(){let e=()=>{this.overlayOpen||(this.show(),clearTimeout(this.idleTimer),this.idleTimer=setTimeout(()=>{this.hide()},2200))},t=()=>{this._pointerRaf||(this._pointerRaf=requestAnimationFrame(()=>{this._pointerRaf=0,e()}))};this._pointerActivityHandler=t,window.addEventListener("mousemove",t,{passive:!0}),window.addEventListener("pointerdown",t,{passive:!0}),this._qualifyingTimer=setInterval(()=>{this._getQualifyingVideo()?this.isVisible&&this.show():this.isVisible&&this.hide()},2e3)}_getQualifyingVideo(){let e=Array.from(document.querySelectorAll("video"));for(let n of e){let o=n.getBoundingClientRect();if(o.width<280||o.height<150||n.loop&&n.muted&&n.duration>0&&n.duration<15)continue;let s=window.getComputedStyle(n);if(!(s.display==="none"||s.visibility==="hidden"||parseFloat(s.opacity)<.2))return n}let t=I();if(t&&t!==e[0]){let n=t.getBoundingClientRect();if(n.width>=280&&n.height>=150)return t}return null}show(){if(this.overlayOpen||!this.btn)return;let e=this._getQualifyingVideo();if(!e){this.isVisible&&this.hide();return}let t=z(e)||e.getBoundingClientRect();if(!!!document.fullscreenElement&&t.top>=0&&t.left>=0){let o=Math.max(16,t.top+16),s=Math.max(20,t.left+20);this.host.style.top=`${o}px`,this.host.style.left=`${s}px`,this.host.style.right="auto"}else this.host.style.top="24px",this.host.style.left="28px",this.host.style.right="auto";this.isVisible=!0;try{this.host.showPopover?.()}catch{}this.btn.classList.add("wos-visible")}hide(){if(this.btn){this.isVisible=!1;try{this.host.hidePopover?.()}catch{}this.btn.classList.remove("wos-visible")}}setOverlayOpen(e){this.overlayOpen=e,e?this.hide():(this.show(),clearTimeout(this.idleTimer),this.idleTimer=setTimeout(()=>this.hide(),2500))}};var Z=new Set(["the","and","with","young","child","boy","girl","man","woman","will","may","can","her","his","him","she","you","one","two","don","rob","ray","guy","bar","van","pat","bob","sam","ted","art","dan","lee","joe","son","cop","sir","red","not","but","for","all","any","out","off","who","how","why","what","when","where","yes","no","are","was","were","been","have","has","had","say","said","tell","told","see","saw","come","came","went","get","got","good","bad","new","old","day","night","now","then","over","under","into","from","than","more","some","them","these","doctor","officer","agent","detective","captain","sergeant","judge","mr","mrs","ms","dr","prof","jr","sr","uncredited","voice","student","students","teacher","professor","reporter","journalist","waiter","waitress","driver","bartender","guard","soldier","nurse","patient","officer","police","assistant","clerk","cashier","guest","host","announcer","pilot","passenger","customer","lawyer","priest","worker","bystander","extra","intern","thug","goon","bodyguard","crew","staff","fan","stranger","neighbor","father","mother","brother","sister","friend","someone","people","person"]),Ne=/\b(student|waiter|waitress|guard|soldier|cop|officer|reporter|driver|passenger|clerk|bystander|customer|thug|extra|patron|intern|guest)\b/i;function Ie(i){return i.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function Le(i,e=""){if(!i&&!e)return[];let t=(i||"").toLowerCase(),n=new Set,o=Ne.test(t)||/#\d+/.test(t),a=t.replace(/\((uncredited|voice|archive footage|stunt double)\)/gi,"").trim().split(/[/\\()|]|\baka\b|\bas\b/gi).map(r=>r.trim()).filter(r=>r.length>=2);for(let r of a){let d=r.replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim();if(d.length>=3&&!Z.has(d)&&(n.add(d),d.includes(" ji")&&n.add(d.replace(/\s+ji/g,"ji"))),!o){let l=d.split(/\s+/).filter(c=>c.length>=3);for(let c of l)!Z.has(c)&&c.length>=3&&n.add(c)}}if(e){let r=e.toLowerCase().split(/\s+/).filter(d=>d.length>=3);for(let d of r)!Z.has(d)&&d.length>=4&&n.add(d)}return Array.from(n)}function U(i,e=[]){if(!i||!e||e.length===0)return[];let t=i.trim(),n=t.toLowerCase(),o=new Set,s=t.matchAll(/(?:^|\n)\s*([A-Za-z0-9\s.]{2,24}):/g);for(let l of s)o.add(l[1].trim().toLowerCase());let a=t.matchAll(/(?:^|\n)\s*[-–]\s*([A-Za-z0-9\s.]{2,24})(?=\s*[:\-–])/g);for(let l of a)o.add(l[1].trim().toLowerCase());let r=t.matchAll(/[\[(]([A-Za-z0-9\s.]{2,24})[\])]/g);for(let l of r)o.add(l[1].trim().toLowerCase());let d=[];for(let l of e){let c=Le(l.character,l.name),p=0,u=!1,h="";for(let m of c){for(let f of o)if(f===m||f.includes(m)||m.includes(f)){p=Math.max(p,100),u=!0,h=m;break}if(u)break;if(new RegExp(`\\b${Ie(m)}\\b`,"i").test(n)){let w=m.includes(" ")?80:55;w>p&&(p=w,h=m)}}p>=60&&d.push({actor:l,score:p,isSpeaker:u,matchedTerm:h})}return d.sort((l,c)=>c.score-l.score),d}var W=class{constructor(){this._canvas=document.createElement("canvas"),this._ctx=this._canvas.getContext("2d",{willReadFrequently:!0}),this._profileSignatures=new Map,this._profileLoading=new Set,this._analysisInFlight=null,this._frameRequestCounter=0,this._onnxAvailable=!1,this._onnxChecked=!1}async analyzeFrame(e,t=[],n=null,o=null,s=""){if(this._analysisInFlight)return this._analysisInFlight;this._analysisInFlight=this._analyzeFrameInternal(e,t,n,o,s);try{return await this._analysisInFlight}finally{this._analysisInFlight=null}}async _analyzeFrameInternal(e,t,n,o,s){if(!e||!t||t.length===0)return{hasFaces:!1,faceCount:0,matches:[],isDrmBlocked:!1};try{let a=await this._analyzeFrameONNX(e,t,n,o,s);if(a)return a}catch(a){console.warn("[wos:face-engine] ONNX pipeline error, falling back to heuristic:",a.message)}return this._analyzeFrameHeuristic(e,t,n,o)}async _analyzeFrameONNX(e,t,n,o,s=""){let a=performance.now(),r=320,d=240,l=e.videoWidth||e.clientWidth||640,c=e.videoHeight||e.clientHeight||360,p=Math.min(1,r/l,d/c),u=Math.round(l*p),h=Math.round(c*p);this._canvas.width=u,this._canvas.height=h;let m=null,g="direct_canvas";try{this._ctx.drawImage(e,0,0,u,h);let f=this._ctx.getImageData(0,0,u,h);this._isFrameBlack(this._ctx,u,h)?console.warn("[wos:face-engine] Direct canvas frame is black, attempting fallback capture..."):m=f}catch(f){console.warn("[wos:face-engine] Direct canvas draw failed or tainted by CORS:",f.message)}if(!m)try{g="tab_capture_fallback";let f=z(e)||e.getBoundingClientRect(),w=window.devicePixelRatio||1;if(f.width>50&&f.height>50){let x=await chrome.runtime.sendMessage({type:E.CAPTURE_VISIBLE_VIDEO,rect:{x:f.left,y:f.top,width:f.width,height:f.height,dpr:w}});x?.ok&&x.dataUrl&&(m=await this._cropDataUrlToImageData(x.dataUrl,f,w,u,h))}}catch(f){f?.message?.includes("Extension context invalidated")?console.warn("[wos] Extension context invalidated (extension was reloaded). Please refresh this page (F5)."):console.warn("[wos:face-engine] Fallback tab capture notice:",f.message)}if(!m){console.warn("[wos:face-engine] Unable to capture usable video frame, falling back to dialogue/leads");let f=this._fallbackHeuristic(t,n,o);return f.durationMs=Math.round(performance.now()-a),f}try{this._ctx.putImageData(m,0,0);let f=this._canvas.toDataURL("image/jpeg",.8);if(!f||f.length>2e6)throw new Error("Captured frame is too large to send");let w=await chrome.runtime.sendMessage({type:E.RECOGNIZE_FACES,frameData:f,frameFormat:"jpeg-data-url",requestId:`${Date.now()}-${++this._frameRequestCounter}`,width:u,height:h,titleKey:String(s||"").toLowerCase().replace(/[^a-z0-9]+/g,"-")});if(!w?.ok){console.warn("[wos:face-engine] ONNX recognition response error:",w?.error);let b=this._fallbackHeuristic(t,n,o);return b.durationMs=Math.round(performance.now()-a),b}if(w.allCandidates&&w.allCandidates.length>0)for(let b of w.allCandidates){let T=b.topCandidates.map(v=>`${v.name}: ${v.similarity.toFixed(3)}`).join(", ");console.log(`[wos:face-engine] Face #${b.faceIndex+1} top similarities: [${T}]`)}if(!w.matches||w.matches.length===0){console.log("[wos:face-engine] No faces met the similarity threshold against cast index.");let b=this._fallbackHeuristic(t,n,o);return b.durationMs=Math.round(performance.now()-a),b}let x=U(o||n,t),_=new Map(x.map(b=>[b.actor.id,b])),k=[];for(let b of w.matches){let T=t.find(y=>y.id===b.actorId);if(!T)continue;let v=_.get(T.id),S,M;b.confidence==="high"?(S=v?.isSpeaker?"Speaking":"On Screen",M=v?.isSpeaker?"speaking_match":"face_match"):b.confidence==="likely"?(S=v?.isSpeaker?"Speaking":"Likely",M=v?"dialogue_match":"face_match"):(S=v?.isSpeaker?"Speaking":"Possible",M=v?"dialogue_match":"face_match"),k.push({...T,character:T.character||b.character||"",isSceneLead:!0,matchType:M,matchLabel:S,confidence:b.confidence,similarity:b.similarity,faceBox:b.faceBox||null,faceIndex:k.length+1})}if(k.length>0){let b=Math.round(performance.now()-a);console.log(`[wos:face-engine] \u26A1 ONNX matched ${k.length} actor(s) on screen in ${b}ms: `+k.map(S=>`${S.name} (${S.matchLabel}, sim: ${(S.similarity||0).toFixed(2)})`).join(", "));let T=k[0].confidence;return{hasFaces:!0,mode:"face_detected",confidence:T==="high"?"high":T==="likely"?"mid":"low",faceCount:w.faceCount||k.length,matches:k,isDrmBlocked:!1,onnx:!0,durationMs:b}}}catch(f){console.warn("[wos:face-engine] ONNX message failed:",f.message)}return null}async _cropDataUrlToImageData(e,t,n,o,s){return new Promise(a=>{let r=new Image;r.onload=()=>{try{let d=document.createElement("canvas");d.width=o,d.height=s;let l=d.getContext("2d",{willReadFrequently:!0}),c=Math.max(0,Math.round(t.left*n)),p=Math.max(0,Math.round(t.top*n)),u=Math.min(r.width,Math.round((t.left+t.width)*n)),h=Math.min(r.height,Math.round((t.top+t.height)*n)),m=Math.max(0,u-c),g=Math.max(0,h-p);if(m<=10||g<=10){a(null);return}l.drawImage(r,c,p,m,g,0,0,o,s),a(l.getImageData(0,0,o,s))}catch(d){console.warn("[wos:face-engine] Failed to crop screenshot dataUrl:",d),a(null)}},r.onerror=()=>a(null),r.src=e})}async _analyzeFrameHeuristic(e,t,n,o){let r=e.videoWidth||640,d=e.videoHeight||360,l=Math.min(1,480/r,360/d),c=Math.round(r*l),p=Math.round(d*l);this._canvas.width=c,this._canvas.height=p;let u=[];try{if(this._ctx.drawImage(e,0,0,c,p),!this._isFrameBlack(this._ctx,c,p)&&(u=await this._detectFaces(this._canvas,this._ctx,c,p),u=u.filter(_=>this._passesQualityFilter(_)),u.length>0&&!e.paused)){await new Promise(_=>setTimeout(_,180));try{this._ctx.drawImage(e,0,0,c,p);let _=await this._detectFaces(this._canvas,this._ctx,c,p),k=_?_.filter(b=>this._passesQualityFilter(b)):[];u=this._mergeTemporalFaces(u,k)}catch{}}}catch(x){return console.warn("[wos:face-engine] canvas capture restricted by CORS/DRM, using scene audio/metadata:",x.message),this._fallbackHeuristic(t,n,o)}if(!u||u.length===0)return this._fallbackHeuristic(t,n,o);u.sort((x,_)=>(_.temporalConfidence||.85)*_.area-(x.temporalConfidence||.85)*x.area);let h=[],m=new Set,g=U(o||n,t),f=new Map(g.map(x=>[x.actor.id,x])),w=u.slice(0,4);for(let x=0;x<w.length;x++){let _=w[x],k=null,b=-1,T=t.slice(0,24);for(let v=0;v<T.length;v++){let S=T[v];if(m.has(S.id))continue;let M=this._getActorSignature(S);if(!M)continue;let A=this._calculateVisualSimilarity(_.signature,M)*.55,L=f.get(S.id);L&&(A+=L.isSpeaker?.45:.28),A+=.03/(v+1),A>b&&(b=A,k=S)}if(k){m.add(k.id);let v=f.get(k.id),S=v?.isSpeaker?"Speaking":"Likely";h.push({...k,isSceneLead:!0,matchType:v?.isSpeaker?"speaking_match":"heuristic_match",matchLabel:S,confidence:b>.82?"mid":"low",faceProminence:_.area/(c*p),faceIndex:x+1})}}return h.length>0?{hasFaces:!0,mode:"heuristic",confidence:h.some(x=>x.matchLabel==="Speaking")?"mid":"low",faceCount:w.length,matches:h,isDrmBlocked:!1}:this._fallbackHeuristic(t,n,o)}async _detectFaces(e,t,n,o){if("FaceDetector"in window)try{let a=await new window.FaceDetector({fastMode:!0,maxDetectedFaces:6}).detect(e);if(a&&a.length>0)return a.map(r=>{let d=r.boundingBox,l=this._sampleFaceSignature(t,d.x,d.y,d.width,d.height);return{x:d.x,y:d.y,width:d.width,height:d.height,area:d.width*d.height,signature:l}})}catch{}return this._scanSkinChromaFaces(t,n,o)}_scanSkinChromaFaces(e,t,n){let a=e.getImageData(0,0,t,n).data,r=[],d=Math.max(30,Math.round(Math.min(t,n)*.1));for(let l=8;l<n-d;l+=16)for(let c=8;c<t-d;c+=16){let p=0,u=0;for(let m=0;m<d;m+=8)for(let g=0;g<d;g+=8){let f=((l+m)*t+(c+g))*4,w=a[f],x=a[f+1],_=a[f+2];this._isSkinPixel(w,x,_)&&p++,u++}if(p/(u||1)>.42){let m=Math.round(d*1.25),g=Math.round(m*1.35);if(!r.some(w=>Math.abs(w.x-c)<m*.65&&Math.abs(w.y-l)<g*.65)){let w=this._sampleFaceSignature(e,c,l,m,g);r.push({x:c,y:l,width:m,height:g,area:m*g,signature:w})}}}return r.slice(0,5)}_passesQualityFilter(e){if(!e||e.width<30||e.height<34)return!1;let t=e.height/(e.width||1);if(t<.95||t>1.8)return!1;if(e.signature){let n=e.signature,o=.299*n.r+.587*n.g+.114*n.b;if(o<8||o>248)return!1}return!0}_mergeTemporalFaces(e,t){let n=[];for(let o of e){let s=o.width>=48&&o.height>=48||o.area>=2300,a=o.width>=36&&o.height>=40||o.area>=1500,r=(t||[]).find(d=>Math.abs(o.x-d.x)<o.width*.55&&Math.abs(o.y-d.y)<o.height*.55);r?n.push({...o,area:Math.max(o.area,r.area),temporalConfidence:1}):s?n.push({...o,temporalConfidence:.94,singleFrameOverride:!0}):a?n.push({...o,temporalConfidence:.88,singleFrameOverride:!0}):n.push({...o,temporalConfidence:.65})}return n}_isSkinPixel(e,t,n){return e>60&&t>40&&n>20&&e>t&&e>n&&Math.abs(e-t)>12&&e-n>12}_sampleRegion(e,t,n,o,s){try{let a=Math.max(0,Math.min(e.canvas.width-2,Math.round(t))),r=Math.max(0,Math.min(e.canvas.height-2,Math.round(n))),d=Math.max(2,Math.min(e.canvas.width-a,Math.round(o))),l=Math.max(2,Math.min(e.canvas.height-r,Math.round(s))),c=e.getImageData(a,r,d,l),p=0,u=0,h=0,g=c.data.length/4>80?16:4,f=0;for(let w=0;w<c.data.length;w+=g)p+=c.data[w],u+=c.data[w+1],h+=c.data[w+2],f++;return{r:p/(f||1),g:u/(f||1),b:h/(f||1)}}catch{return{r:120,g:100,b:90}}}_sampleFaceSignature(e,t,n,o,s){let a=Math.max(0,Math.min(e.canvas.width-4,Math.round(t))),r=Math.max(0,Math.min(e.canvas.height-4,Math.round(n))),d=Math.max(4,Math.min(e.canvas.width-a,Math.round(o))),l=Math.max(4,Math.min(e.canvas.height-r,Math.round(s))),c=Math.max(2,Math.round(l*.25)),p=this._sampleRegion(e,a+d*.2,r,d*.6,c),u=r+Math.round(l*.3),h=Math.max(3,Math.round(l*.45)),m=this._sampleRegion(e,a+d*.25,u,d*.5,h),g=.299*m.r+.587*m.g+.114*m.b,f=l/(d||1);return{r:m.r,g:m.g,b:m.b,hair:p,skin:m,luma:g,aspect:f}}_getActorSignature(e){if(!e)return null;if(this._profileSignatures.has(e.id))return this._profileSignatures.get(e.id);let t={hair:{r:50,g:45,b:40},skin:{r:180,g:140,b:120},aspect:1.35};if(e.profileUrl&&!this._profileLoading.has(e.id)){this._profileLoading.add(e.id);let n=new Image;return n.crossOrigin="anonymous",n.onload=()=>{try{let o=document.createElement("canvas");o.width=48,o.height=64;let s=o.getContext("2d",{willReadFrequently:!0});s.drawImage(n,0,0,48,64);let a=this._sampleRegion(s,12,2,24,14),r=this._sampleRegion(s,12,20,24,26);this._profileSignatures.set(e.id,{hair:a,skin:r,aspect:64/48})}catch{}finally{this._profileLoading.delete(e.id)}},n.onerror=()=>this._profileLoading.delete(e.id),n.src=e.profileUrl,null}return e.profileUrl?t:null}_calculateVisualSimilarity(e,t){if(!e||!t)return .5;let n=Math.hypot((e.hair?.r||50)-(t.hair?.r||50),(e.hair?.g||45)-(t.hair?.g||45),(e.hair?.b||40)-(t.hair?.b||40))/441.67,o=Math.hypot((e.skin?.r||180)-(t.skin?.r||180),(e.skin?.g||140)-(t.skin?.g||140),(e.skin?.b||120)-(t.skin?.b||120))/441.67,s=Math.min(1,Math.abs((e.aspect||1.3)-(t.aspect||1.3))),a=1-(n*.45+o*.45+s*.1);return Math.max(.1,Math.min(1,a))}_isFrameBlack(e,t,n){try{let s=0;for(let a=0;a<36;a++){let r=Math.floor(t*(.15+a%6*.14)),d=Math.floor(n*(.15+Math.floor(a/6)*.14)),l=e.getImageData(r,d,1,1).data;l[0]<12&&l[1]<12&&l[2]<12&&s++}return s/36>.92}catch{return!1}}_fallbackHeuristic(e,t,n=null){let o=U(n||t,e);if(o.length>0){let s=o.slice(0,3).map(a=>({...a.actor,isSceneLead:!0,matchType:"dialogue_match",matchLabel:a.isSpeaker?"Speaking":"In Scene",confidence:a.isSpeaker?"high":"mid"}));return{hasFaces:!1,mode:"dialogue_match",confidence:s.some(a=>a.matchLabel==="Speaking")?"high":"mid",faceCount:s.length,matches:s,isDrmBlocked:!0}}return{hasFaces:!1,mode:"top_billed",confidence:"low",faceCount:0,matches:e.slice(0,3).map(s=>({...s,isSceneLead:!0,matchType:"top_billed",matchLabel:"Top Billed",confidence:"low"})),isDrmBlocked:!1}}};var ae={name:"netflix",matches(i){return i==="netflix.com"||i.endsWith(".netflix.com")},detect(){let i=window.location.href,e=window.location.pathname;if(!e.startsWith("/watch/"))return null;let t=e.match(/^\/watch\/(\d+)/),n=t?t[1]:null,o=null,s=null,a=document.title;if(a&&a!=="Netflix"&&(o=a.replace(/\s*\|\s*Netflix\s*$/i,"").trim()),!o){let r=['[data-uia="video-title"]',".video-title",".ellipsize-text",".title-card-container .title-card"];for(let d of r){let l=document.querySelector(d);if(l?.textContent?.trim()){o=l.textContent.trim();break}}}if(!o){let r=De();r?.name&&(o=r.name,s=r["@type"]==="TVSeries"?"tv":"movie")}return o?{title:o,type:s||null,year:null,platform:"netflix",platformId:n}:null}};function De(){let i=document.querySelectorAll('script[type="application/ld+json"]');for(let e of i)try{let t=JSON.parse(e.textContent);if(t?.name)return t}catch{}return null}var re={name:"prime",matches(i){return i==="primevideo.com"||i.endsWith(".primevideo.com")||(i==="amazon.com"||i.endsWith(".amazon.com"))&&window.location.pathname.startsWith("/gp/video")},detect(){let i=window.location.pathname,e=null,t=i.match(/(?:detail|dp)\/([A-Z0-9]{10})/i);t&&(e=t[1]);let n=null,o=null,s=null,a=document.title;if(a&&(n=a.replace(/^Watch\s+/i,"").replace(/\s*[-–|]\s*(Prime Video|Amazon\.com).*$/i,"").trim()),!n){let r=['[data-automation-id="title"]',".av-detail-section h1",'h1[data-testid="title"]',".dv-node-dp-title"];for(let d of r){let l=document.querySelector(d);if(l?.textContent?.trim()){n=l.textContent.trim();break}}}if(!n){let r=Pe();r?.name&&(n=r.name,o=r["@type"]==="TVSeries"?"tv":"movie",r.datePublished&&(s=new Date(r.datePublished).getFullYear()))}if(!n){let r=document.querySelector('meta[property="og:title"]');r?.content&&(n=r.content.replace(/\s*[-–|]\s*(Prime Video|Amazon).*$/i,"").trim())}return n?{title:n,type:o||null,year:s||null,platform:"prime",platformId:e}:null}};function Pe(){let i=document.querySelectorAll('script[type="application/ld+json"]');for(let e of i)try{let t=JSON.parse(e.textContent);if(t?.name)return t}catch{}return null}var le={name:"hotstar",matches(i){return i==="jiohotstar.com"||i.endsWith(".jiohotstar.com")||i==="hotstar.com"||i.endsWith(".hotstar.com")||i==="jiocinema.com"||i.endsWith(".jiocinema.com")},detect(){let i=window.location.pathname,e=null,t=null,n=null;i.includes("/movies/")||i.includes("/movie/")?t="movie":(i.includes("/shows/")||i.includes("/tv/")||i.includes("/tv-shows/")||i.includes("/series/"))&&(t="tv");let o=['[data-testid="player-title"]','[data-testid="content-title"]','[data-testid="title"]',".shaka-player-title",".player-title",".player-metadata-title",".title-name",".content-title",'h1[class*="title" i]','div[class*="player" i] div[class*="title" i]'];for(let s of o){let r=document.querySelector(s)?.textContent?.trim();if(r&&r.length>1&&!r.toLowerCase().includes("jiohotstar")&&(e=j(r),e))break}if(!e){let s=He();if(s?.name){if(e=j(s.name),s["@type"]){let a=s["@type"].toLowerCase();a.includes("movie")||a.includes("film")?t="movie":(a.includes("tv")||a.includes("series")||a.includes("episode"))&&(t="tv")}s.datePublished&&(n=new Date(s.datePublished).getFullYear())}}if(!e){let s=document.querySelector('meta[property="og:title"]')?.content||document.querySelector('meta[name="twitter:title"]')?.content;s&&(e=j(s))}if(!e&&document.title&&(e=j(document.title)),!e||e.length<2){let s=i.match(/(?:\/(?:in|us|ca|gb|my|th|id))?\/(?:movies|movie|shows|tv|tv-shows|watch)\/([a-zA-Z0-9-]+?)(?:\/\d+|$)/i);if(s&&s[1]){let a=s[1].replace(/-\d+$/,"");e=Re(a)}}return!e||e.length<2?null:{title:e,type:t,year:n,platform:"hotstar",platformId:null}}};function j(i){if(!i||typeof i!="string")return null;let e=i.trim();return e=e.replace(/^(Watch|Stream|Play)\s+/i,""),e=e.replace(/\s*(?:[-–|•:]\s*)?(?:Watch\s+(?:on|in\s+HD\s+on)\s+)?(?:Disney\+?\s*Hotstar|JioHotstar|Hotstar|JioCinema|Disney).*$/i,""),e=e.replace(/\s*(?:in\s+HD|Full\s+HD|Full\s+Movie|All\s+Episodes?|Online(?:\s+Free)?|Free\s+Streaming).*$/i,""),e=e.replace(/\s*(?:Season\s+\d+|Episode\s+\d+|S\d+\s*E\d+).*$/i,""),e=e.replace(/\s*[-–|•:]\s*$/,"").trim(),e.length>=2?e:null}function Re(i){return i?i.split("-").filter(Boolean).map(e=>e.charAt(0).toUpperCase()+e.slice(1).toLowerCase()).join(" ").trim():null}function He(){let i=document.querySelectorAll('script[type="application/ld+json"]');for(let e of i)try{let t=JSON.parse(e.textContent);if(t?.name)return t;if(t?.["@graph"]){let n=t["@graph"].find(o=>o?.name&&(o["@type"]?.includes("Movie")||o["@type"]?.includes("TV")));if(n)return n}}catch{}return null}var Fe=["rotten tomatoes","movieclips","warner bros","sony pictures","universal pictures","paramount","a24","marvel","dc","lionsgate","walt disney","searchlight","mgm","20th century","netflix","prime video","hbo","filmspot","kinocheck"],Be=["trailer","teaser","movie clip","scene clip","official clip","full movie","sneak peek","featurette","buy or rent","free with ads"],ce={name:"youtube",matches(i){return(i==="youtube.com"||i.endsWith(".youtube.com"))&&i!=="music.youtube.com"&&!i.endsWith(".music.youtube.com")},detect(){let i=window.location.pathname;if(!i.startsWith("/watch")&&!i.startsWith("/embed/"))return null;let e=null,t=document.querySelector("h1.ytd-watch-metadata yt-formatted-string")||document.querySelector("h1.title yt-formatted-string")||document.querySelector(".ytp-title-link");if(t?.textContent?.trim()?e=t.textContent.trim():e=(document.title||"").replace(/\s*-\s*YouTube\s*$/i,"").trim(),!e||e.length<2)return null;let o=((document.querySelector("ytd-channel-name yt-formatted-string")||document.querySelector("#channel-name yt-formatted-string")||document.querySelector(".ytd-video-owner-renderer #channel-name"))?.textContent||"").trim().toLowerCase(),s=Array.from(document.querySelectorAll("ytd-badge-supported-renderer, .ytd-badge-supported-renderer")).map(m=>m.textContent||"").join(" ").toLowerCase(),a=s.includes("buy or rent")||s.includes("free with ads")||s.includes("youtube movies"),r=Fe.some(m=>o.includes(m)),d=e.toLowerCase(),l=Be.some(m=>d.includes(m)),c=a||r||l,p=null,u=e.match(/[\(\[]\s*((?:19|20)\d{2})\s*[\)\]]/);u&&(p=parseInt(u[1],10));let h=e;return h=h.replace(/\s*\|\s*(?:Rotten Tomatoes|Movieclips|FilmSpot|Sony Pictures|Warner Bros|Universal|Paramount|Netflix|HBO).*$/i,""),h=h.replace(/\s*[\(\[]?\s*(?:Official\s+)?(?:Final\s+|Main\s+|Teaser\s+|Extended\s+)?(?:Trailer|Teaser|Sneak\s+Peek|Featurette|Promo|Clip|Scene|Movie\s+Clip|Preview|B-Roll)(?:\s*#?\d+)?\s*[\)\]]?/gi,"").replace(/\s*[\(\[]?\s*(?:4K|HD|1080p|720p|Ultra\s*HD|Remastered|IMAX|Dolby)\s*[\)\]]?/gi,"").replace(/\s*[\(\[]?\s*(?:Full\s+Movie|Complete\s+Film|Hindi\s+Dubbed|Dual\s+Audio)\s*[\)\]]?/gi,"").replace(/\s*[\(\[]\s*(?:19|20)\d{2}\s*[\)\]]/g,"").replace(/\s*-\s*Movie\s*(?:HD|4K)?/gi,"").replace(/^[\s"'\-:–—]+|[\s"'\-:–—]+$/g,"").trim(),h.length<2&&(h=e),console.log(`[wos:youtube] Raw: "${e}" \u2192 Cleaned: "${h}" (isMovieContent: ${c})`),{title:h,type:"movie",year:p,platform:"youtube",isNonMovieContent:!c}}};var de={name:"generic",matches(){return!0},detect(){let i=null,e=null,t=null,n=null,o=null,s=document.querySelectorAll('script[type="application/ld+json"]');for(let l of s)try{let c=JSON.parse(l.textContent),p=Array.isArray(c)?c[0]:c["@graph"]?c["@graph"][0]:c;if(p?.name&&(p["@type"]?.includes?.("Movie")||p["@type"]?.includes?.("TV")||p["@type"]?.includes?.("Video"))){i=p.name,e=p["@type"]?.includes?.("TV")?"tv":"movie",p.datePublished&&(t=new Date(p.datePublished).getFullYear());break}}catch{}if(!i){let l=document.querySelector('meta[property="og:title"], meta[name="twitter:title"], meta[name="title"], meta[itemprop="name"]');l?.content&&l.content.trim().length>1&&(i=l.content.trim())}if(!e){let l=document.querySelector('meta[property="og:type"]')?.content?.toLowerCase()||"";l.includes("movie")||l.includes("film")?e="movie":(l.includes("tv")||l.includes("series")||l.includes("episode"))&&(e="tv")}if(!i){let l=I();if(l){let c=l.closest('.player, #player, .video-player, #video-player, .jwplayer, .video-js, main, article, section, [role="main"]');if(c){let p=c.querySelector("h1, h2, .title, .video-title, .entry-title");p&&p.textContent.trim().length>2&&(i=p.textContent.trim())}}}if(!i){let l=document.querySelector("h1.entry-title, h1.movie-title, .post-title h1, h1.title, h1");l&&l.textContent.trim().length>2&&(i=l.textContent.trim())}if(i||(i=document.title?document.title.trim():null),!i)return null;let a=i;if(a=a.replace(/\.(mp4|mkv|avi|mov|wmv|flv|webm|m4v)\b/gi,""),!t){let l=a.match(/[\(\[\b\s]((?:19|20)\d{2})[\)\]\b\s]/);l&&(t=parseInt(l[1],10))}let r=a.match(/(?:S(?:eason\s*)?(\d+)[.\s_-]*E(?:pisode\s*)?(\d+)|Season\s*(\d+).*?Episode\s*(\d+))/i);r&&(e="tv",n=parseInt(r[1]||r[3],10),o=parseInt(r[2]||r[4],10));try{let l=window.location.hostname.replace(/^www\./i,""),c=l.split(".")[0];c&&c.length>2&&(a=a.replace(new RegExp(`\\s*[-\u2013|:]?\\s*(?:on\\s+)?(?:${l}|${c})\\b.*$`,"i")).replace(new RegExp(`\\s+on\\s+${c}\\b.*$`,"i")))}catch{}a=a.replace(/^(?:Watch\s+|Watch\s+Online\s+|Stream\s+|Streaming\s+|Download\s+)+/i,""),a=a.replace(/\s*[-–|:]\s*(?:on\s+)?(?:Cinejoy|123movies|Gomovies|Fmovies|Soap2day|Bflix|Lookmovie|Sflix|Filmyzilla|Moviesda|Vegamovies|Katmoviehd|Todaypk).*$/i,"").replace(/\s+on\s+[A-Za-z0-9\-\.]+(?:\.(?:pk|to|is|ru|cx|com|net|org|cc|gd))?\s*$/i,""),a=a.replace(/\s*[-–|:]\s*(Watch|Stream|Play|Online|Free|Full|HD).*$/i,"").replace(/\s*[-–|]\s*(Disney\+?|Hulu|HBO|Peacock|YouTube|Crunchyroll).*$/i,"").replace(/\s*[\(\[]?\s*(?:Full\s+Movie|Full\s+Episode|Watch\s+Online|Free\s+Online|Online\s+Free|Free\s+HD|Hindi\s+Dubbed|Dual\s+Audio|English\s+Subbed|HD\s*Rip|Web-?DL|WebRip|BluRay|BRRip|BDRip|DVDRip|1080p|720p|480p|4K|2160p|UHD|HDR|HDRip|CAMRip|HQ|x264|x265|HEVC|AAC)\s*[\)\]]?/gi,"").replace(/[\(\[]\s*(?:19|20)\d{2}\s*[\)\]]/g,"").replace(/(?:S\d+E\d+|Season\s*\d+|Episode\s*\d+).*$/i,"").replace(/^[\s"'\-:–—]+|[\s"'\-:–—]+$/g,"").trim(),(!a||a.length<2)&&(a=i),console.log(`[wos:generic] Raw: "${i}" \u2192 Cleaned: "${a}" (year: ${t||"none"}, type: ${e||"unknown"})`);let d=/(^|\.)((music\.youtube\.com)|(open\.spotify\.com)|(music\.apple\.com)|(soundcloud\.com)|(tidal\.com)|(deezer\.com))$/i.test(window.location.hostname);return{title:a,type:e,year:t,season:n,episode:o,platform:"generic",platformId:null,isNonMovieContent:d}}};var Oe=[ae,re,le,ce,de];function ue(){let i=window.location.hostname;for(let e of Oe)if(e.matches(i))try{let t=e.detect();if(t?.title)return console.log(`[wos] title detected via ${e.name}:`,t),t}catch(t){console.warn(`[wos] ${e.name} detector error:`,t)}return null}if(!window.__wosInjected){let o=function(){i.show(),n.setOverlayOpen(!0),chrome.runtime.sendMessage({type:E.REQUEST_IDENTIFY})},s=function(){i.hide(),n.setOverlayOpen(!1),chrome.runtime.sendMessage({type:E.HIDE_OVERLAY})},r=function(){let c=Date.now();c-a<250||(a=c,i.isOpen()?s():o())};window.__wosInjected=!0;let i=new V;i.mount();let e=new W,t=null,n=new q(()=>r());n.mount(),i.onHide=()=>n.setOverlayOpen(!1),i.onRescan=async()=>{if(!(!i._fullCast||i._fullCast.length===0)){i.setLoading(i._title||"Scanning shot\u2026");try{let c=$(),p=H(),u=[],h=null;c&&(h=await e.analyzeFrame(c,i._fullCast,p?.subtitleCue,p?.recentDialogue,i._indexTitleKey||i._title),h&&h.matches&&h.matches.length>0&&(u=h.matches)),u.length===0&&(u=i._fullCast.slice(0,3).map(m=>({...m,isSceneLead:!0,matchType:"top_billed",matchLabel:"Top Billed",confidence:"low"}))),i.setResults({title:i._title,titleKey:i._indexTitleKey,matches:u,mode:h?.mode||"top_billed",confidence:h?.confidence||"low",isDrmBlocked:!!h?.isDrmBlocked,faceCount:h?.faceCount||0,fullCast:i._fullCast,season:i._season,episode:i._episode,videoInfo:p,durationMs:h?.durationMs||null})}catch(c){console.warn("[wos] re-scan error:",c),i.setResults({title:i._title,matches:i._fullCast.slice(0,3).map(p=>({...p,isSceneLead:!0,matchType:"top_billed",matchLabel:"Top Billed",confidence:"low"})),mode:"top_billed",confidence:"low",fullCast:i._fullCast})}}};let a=0;setInterval(()=>{if(i.isOpen()){let c=H();c&&i.updateVideoTime(c)}},1e3);let d=null;document.addEventListener("seeked",c=>{c.target&&c.target.tagName==="VIDEO"&&(clearTimeout(d),d=setTimeout(()=>{i.isOpen()&&i.onSeek(c.target.currentTime)},500))},!0),document.addEventListener("pause",async c=>{if(c.target&&c.target.tagName==="VIDEO")try{let{wosAutoPause:p=!1}=await chrome.storage.local.get("wosAutoPause");if(p&&!i.isOpen()){let u=c.target;(!u.duration||u.duration>25)&&r()}}catch{}},!0),window.addEventListener("keydown",c=>{if(c.key==="Escape"&&i.isOpen()&&i.shadow?.activeElement){c.preventDefault(),s();return}let p=c.code==="KeyW"||c.key&&c.key.toLowerCase()==="w",u=c.altKey&&p&&!c.ctrlKey&&!c.metaKey,h=c.metaKey&&c.shiftKey&&p;(u||h)&&(c.preventDefault(),c.stopPropagation(),r())},!0),chrome.runtime.onMessage.addListener((c,p,u)=>{switch(c.type){case E.PING:u({ok:!0});break;case E.GET_TITLE:{let h=ue()||{},m=h.title||null;m&&m!==t&&(ie(),t=m);let g=se(),f=H();u({title:h.title||null,type:h.type||null,year:h.year||null,platform:h.platform||null,isNonMovieContent:!!h.isNonMovieContent,season:g.season||null,episode:g.episode||null,videoInfo:f});break}case E.SHOW_OVERLAY:i.show(),n.setOverlayOpen(!0),u({ok:!0});break;case E.HIDE_OVERLAY:i.hide(),n.setOverlayOpen(!1),u({ok:!0});break;case E.UPDATE_RESULTS:if(c.error)i.setError(i._friendlyError?.(c.error)||c.error),u({ok:!0});else{let h=c.fullCast||[];(!c.matches||c.matches.length===0)&&h.length>0&&(c.matches=h.slice(0,3).map(m=>({...m,isSceneLead:!0,matchType:"top_billed",matchLabel:"Top Billed",confidence:"low"})),c.mode="top_billed",c.confidence="low"),i.setResults(c),u({ok:!0,staged:h.length>0&&!c.needsManualSearch})}return!0;case E.CAST_INDEXED:{let h=i._indexTitleKey||String(i._title||"").toLowerCase().replace(/[^a-z0-9]+/g,"-");if(c.titleKey&&h&&c.titleKey!==h){u({ok:!0,ignored:!0});break}console.log(`[wos] Cast indexing complete (${c.indexed} actors). Re-scanning active frame...`),i.isOpen()&&i._fullCast&&i._fullCast.length>0&&(async()=>{if(i.currentView!=="onscreen")return;let m=$();if(!m)return;let g=H();try{let f=await e.analyzeFrame(m,i._fullCast,g?.subtitleCue,g?.recentDialogue,i._indexTitleKey||i._title);if(!i.isOpen()||i.currentView!=="onscreen")return;f?.matches&&f.matches.length>0&&f.mode==="face_detected"&&(console.log("[wos] Updating overlay with newly indexed face matches:",f.matches.map(w=>w.name)),i.setResults({title:i._title,titleKey:i._indexTitleKey,matches:f.matches,mode:f.mode,confidence:f.confidence,isDrmBlocked:!!f.isDrmBlocked,fullCast:i._fullCast,season:i._season,episode:i._episode,videoInfo:g,durationMs:f.durationMs||null}))}catch(f){console.warn("[wos] Initial scene scan failed:",f)}})(),u({ok:!0});break}default:break}return!0});let l=!1;setInterval(async()=>{if(document.visibilityState!=="visible"||!i.isOpen()||i.currentView!=="onscreen"||l)return;let c=$();if(!(!c||c.tagName==="VIDEO"&&c.paused||!i._fullCast||i._fullCast.length===0)){l=!0;try{let p=H(),u=await e.analyzeFrame(c,i._fullCast,p?.subtitleCue,p?.recentDialogue,i._indexTitleKey||i._title);if(u?.matches&&u.matches.length>0&&u.mode==="face_detected"){let h=(i._matches||[]).map(g=>g.id).sort().join(","),m=u.matches.map(g=>g.id).sort().join(",");h!==m&&(console.log(`[wos] \u26A1 Scene change detected (${u.durationMs}ms)! Updating on-screen actors:`,u.matches.map(g=>g.name)),i.setResults({title:i._title,titleKey:i._indexTitleKey,matches:u.matches,mode:u.mode,confidence:u.confidence,isDrmBlocked:!!u.isDrmBlocked,faceCount:u.faceCount||0,fullCast:i._fullCast,season:i._season,episode:i._episode,videoInfo:p,durationMs:u.durationMs||null}))}}catch(p){console.warn("[wos] Scene sync scan error:",p)}finally{l=!1}}},3e3)}})();
