(()=>{var S={PING:"wos:ping",GET_TITLE:"wos:get-title",SHOW_OVERLAY:"wos:show-overlay",HIDE_OVERLAY:"wos:hide-overlay",UPDATE_RESULTS:"wos:update-results",SEARCH_TITLE:"wos:search-title",SAVE_API_KEY:"wos:save-api-key",RESET_STATE:"wos:reset-state",GET_PERSON_DETAILS:"wos:get-person-details",CAST_INDEXED:"wos:cast-indexed",CAPTURE_VISIBLE_VIDEO:"wos:capture-visible-video",TITLE_DETECTED:"wos:title-detected",REQUEST_IDENTIFY:"wos:request-identify",IDENTIFY_SONG:"wos:identify-song",START_CAPTURE:"wos:start-capture",STOP_CAPTURE:"wos:stop-capture",COMPUTE_EMBEDDINGS:"wos:compute-embeddings",MATCH_FACES:"wos:match-faces",RECORD_AND_IDENTIFY_SONG:"wos:record-and-identify-song",CLEAR_CAST_CACHE:"wos:clear-cast-cache",INDEX_CAST:"wos:index-cast",INDEX_CAST_DONE:"wos:index-cast-done",RECOGNIZE_FACES:"wos:recognize-faces",RECOGNIZE_RESULT:"wos:recognize-result",FRAME_CAPTURED:"wos:frame-captured",CAPTURE_ERROR:"wos:capture-error",FACES_DETECTED:"wos:faces-detected",EMBEDDINGS_READY:"wos:embeddings-ready",MATCH_RESULTS:"wos:match-results"};var Y=`/* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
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
  --wos-text-primary:       #ffffff;
  --wos-text-secondary:     rgba(255, 255, 255, 0.55);
  --wos-text-muted:         rgba(255, 255, 255, 0.38);
  --wos-font:               'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, system-ui, sans-serif;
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
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--wos-text-muted);
  margin-bottom: 14px;
  padding-left: 8px;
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
  padding: 10px 10px;
  border-radius: 8px;
  background: transparent;
  border: none;
  cursor: pointer;
  font-family: var(--wos-font);
  color: var(--wos-text-primary);
  text-align: left;
  width: 100%;
  box-sizing: border-box;
  transition: background 120ms ease;
}

.wos-card:hover {
  background: var(--wos-surface-hover);
}

.wos-card:active {
  background: rgba(255, 255, 255, 0.08);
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
  gap: 20px;
  padding: 4px 6px;
}

.wos-detail-back-btn {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: none;
  color: var(--wos-text-muted);
  font-family: var(--wos-font);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  padding: 0;
  transition: color 150ms ease;
}

.wos-detail-back-btn:hover {
  color: var(--wos-text-primary);
}

.wos-detail-hero {
  display: flex;
  align-items: center;
  gap: 18px;
}

.wos-detail-photo {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid rgba(255, 255, 255, 0.18);
  flex-shrink: 0;
}

.wos-detail-photo-placeholder {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.85);
  font-weight: 600;
  font-size: 26px;
  flex-shrink: 0;
}

.wos-detail-hero-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.wos-detail-name {
  font-size: 20px;
  font-weight: 700;
  color: var(--wos-text-primary);
  margin: 0;
  line-height: 1.2;
}

.wos-detail-role {
  font-size: 14px;
  color: var(--wos-text-secondary);
  margin-top: 4px;
}

.wos-detail-submeta {
  font-size: 11.5px;
  color: var(--wos-text-muted);
  margin-top: 4px;
}

.wos-detail-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wos-detail-section-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--wos-text-muted);
}

.wos-detail-bio {
  font-size: 13px;
  line-height: 1.6;
  color: var(--wos-text-secondary);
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
  color: #818cf8;
  font-family: var(--wos-font);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  margin-top: 2px;
}

/* Filmography credits */
.wos-film-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.wos-film-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.wos-film-poster {
  width: 100%;
  aspect-ratio: 2/3;
  border-radius: 6px;
  object-fit: cover;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--wos-border-subtle);
}

.wos-film-poster-placeholder {
  width: 100%;
  aspect-ratio: 2/3;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.04);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.wos-film-title {
  font-size: 11.5px;
  font-weight: 500;
  color: var(--wos-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.wos-film-sub {
  font-size: 10.5px;
  color: var(--wos-text-muted);
}

/* External links */
.wos-detail-links {
  display: flex;
  gap: 14px;
  padding-top: 10px;
  border-top: 1px solid var(--wos-border-subtle);
}

.wos-detail-link {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--wos-text-secondary);
  text-decoration: none;
  transition: color 150ms ease;
}

.wos-detail-link:hover {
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
  padding: 10px 10px;
}

.wos-skeleton-photo {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
}

.wos-skeleton-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wos-skeleton-name {
  width: 120px;
  height: 14px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.06);
}

.wos-skeleton-char {
  width: 80px;
  height: 11px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.03);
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
`;function X(){try{let e=le();if(e)return e}catch(e){console.warn("[wos:now-playing] MediaSession error:",e)}let n=[ce,de,ue,he,me,pe,fe,ge];for(let e of n)try{let t=e();if(t&&t.title)return t}catch{}try{let e=we();if(e)return e}catch{}return null}function le(){if(!navigator.mediaSession)return null;let n=location.hostname;if(!["music.youtube.com","open.spotify.com","music.apple.com","soundcloud.com","music.amazon","tidal.com","deezer.com"].some(r=>n===r||n.endsWith(`.${r}`))&&document.querySelector("video"))return null;let t=navigator.mediaSession.metadata;if(!t||!t.title)return null;let i=null;t.artwork&&t.artwork.length>0&&(i=[...t.artwork].sort((a,d)=>{let c=parseInt(a.sizes?.split("x")[0])||0;return(parseInt(d.sizes?.split("x")[0])||0)-c})[0]?.src||null);let s=!0;navigator.mediaSession.playbackState==="paused"?s=!1:navigator.mediaSession.playbackState==="none"&&(s=[...document.querySelectorAll("audio, video")].some(a=>!a.paused&&a.currentTime>0));let o="media-session";return n.includes("music.youtube.com")?o="youtube-music":n.includes("youtube.com")?o="youtube":n.includes("spotify.com")?o="spotify":n.includes("music.apple.com")?o="apple-music":n.includes("soundcloud.com")?o="soundcloud":n.includes("music.amazon")?o="amazon-music":n.includes("tidal.com")?o="tidal":n.includes("deezer.com")&&(o="deezer"),{title:t.title.trim(),artist:(t.artist||"Unknown Artist").trim(),album:t.album?t.album.trim():null,artworkUrl:i,source:o,isPlaying:s}}function ce(){if(!location.hostname.includes("music.youtube.com"))return null;let n=document.querySelector("ytmusic-player-bar .title.ytmusic-player-bar, .content-info-wrapper .title"),e=document.querySelector("ytmusic-player-bar .byline.ytmusic-player-bar a, .content-info-wrapper .byline a, ytmusic-player-bar .subtitle .byline a"),t=document.querySelector("ytmusic-player-bar .image img, ytmusic-player-bar img.image"),i=n?.textContent?.trim();if(!i)return null;let s=document.querySelector("video");return{title:i,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"youtube-music",isPlaying:s?!s.paused:!0}}function de(){if(!location.hostname.includes("youtube.com")||location.hostname.includes("music.youtube.com"))return null;let n=document.querySelectorAll("#info-rows ytd-info-row-renderer, ytd-video-description-music-section-renderer ytd-info-row-renderer"),e=null,t=null;if(n.forEach(u=>{let m=(u.querySelector("#title")?.textContent?.trim()||u.querySelector(".ytd-info-row-renderer:first-child")?.textContent?.trim()||"").toLowerCase(),p=u.querySelector("#default-metadata yt-formatted-string")?.textContent?.trim()||u.querySelector("#default-metadata a")?.textContent?.trim()||"";(m==="song"||m.includes("song"))&&p&&(e=p),(m==="artist"||m.includes("artist"))&&p&&(t=p)}),e){let u=document.querySelector("video");return{title:e,artist:t||"Unknown Artist",album:null,artworkUrl:null,source:"youtube",isPlaying:u?!u.paused:!0}}if(!((document.querySelector('meta[itemprop="genre"]')?.content?.toLowerCase()||"")==="music"))return null;let r=document.querySelector("h1.ytd-watch-metadata yt-formatted-string, #title h1 yt-formatted-string, #info-contents h1")?.textContent?.trim(),a=document.querySelector("#owner #channel-name yt-formatted-string a, ytd-video-owner-renderer #channel-name a")?.textContent?.trim();if(!r)return null;let d=r,c=a||"Unknown Artist",l=r.match(/^(.+?)\s*[-–—]\s*(.+)$/);l&&(c=l[1].trim(),d=l[2].trim()),d=d.replace(/\s*\(?\s*(Official\s*)?(Music\s*)?Video\s*\)?\s*/gi,"").replace(/\s*\[?\s*(Official\s*)?(Audio|Lyric|Lyrics)\s*\]?\s*/gi,"").replace(/\s*\|\s*.+$/,"").trim();let h=document.querySelector("video");return{title:d||r,artist:c,album:null,artworkUrl:null,source:"youtube",isPlaying:h?!h.paused:!0}}function ue(){if(!location.hostname.includes("open.spotify.com"))return null;let n=document.querySelector('[data-testid="now-playing-widget"] [data-testid="context-item-link"], .Root__now-playing-bar [data-testid="context-item-info-title"]'),e=document.querySelector('[data-testid="now-playing-widget"] [data-testid="context-item-info-artist"], .Root__now-playing-bar span[data-testid="context-item-info-subtitles"] a'),t=document.querySelector('[data-testid="now-playing-widget"] img, .Root__now-playing-bar img.cover-art-image'),i=n?.textContent?.trim();return i?{title:i,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"spotify",isPlaying:!document.querySelector('[data-testid="control-button-playpause"] [data-testid="play-icon"]')}:null}function he(){if(!location.hostname.includes("music.apple.com"))return null;let n=document.querySelector(".web-chrome-playback-lcd__song-name-scroll-inner, .lcd-meta__primary"),e=document.querySelector(".web-chrome-playback-lcd__sub-copy-scroll-inner a, .lcd-meta__secondary a"),t=document.querySelector(".web-chrome-playback-lcd__artwork img, .player-artwork img"),i=n?.textContent?.trim();return i?{title:i,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"apple-music",isPlaying:!0}:null}function me(){if(!location.hostname.includes("soundcloud.com"))return null;let n=document.querySelector('.playbackSoundBadge__titleLink span[aria-hidden="true"], .playbackSoundBadge__title span'),e=document.querySelector(".playbackSoundBadge__lightLink"),t=document.querySelector(".playbackSoundBadge .sc-artwork span"),i=n?.textContent?.trim();if(!i)return null;let s=null;if(t){let r=t.style.backgroundImage?.match(/url\("?(.+?)"?\)/);r&&(s=r[1])}return{title:i,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:s,source:"soundcloud",isPlaying:!!document.querySelector(".playControl.playing")}}function pe(){if(!location.hostname.includes("music.amazon"))return null;let n=document.querySelector('[class*="playerControls"] [class*="trackTitle"], .nowPlayingDetail .trackTitle'),e=document.querySelector('[class*="playerControls"] [class*="artistLink"], .nowPlayingDetail .trackArtist a'),t=document.querySelector('[class*="playerControls"] img[class*="artwork"], .nowPlayingDetail img'),i=n?.textContent?.trim();return i?{title:i,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"amazon-music",isPlaying:!0}:null}function fe(){if(!location.hostname.includes("tidal.com"))return null;let n=document.querySelector('[data-test="footer-track-title"], .now-playing__name'),e=document.querySelector('[data-test="footer-track-artists"] a, .now-playing__artists a'),t=document.querySelector('[data-test="current-media-imagery"] img, .now-playing__artwork img'),i=n?.textContent?.trim();return i?{title:i,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:t?.src||null,source:"tidal",isPlaying:!0}:null}function ge(){if(!location.hostname.includes("deezer.com"))return null;let n=document.querySelector(".track-link .track-link-text, .player-track-title a"),e=document.querySelector(".track-link-container .track-link:last-child .track-link-text, .player-track-artist a"),t=n?.textContent?.trim();return t?{title:t,artist:e?.textContent?.trim()||"Unknown Artist",album:null,artworkUrl:null,source:"deezer",isPlaying:!0}:null}function we(){let e=Array.from(document.querySelectorAll("audio")).find(o=>!o.paused&&o.currentTime>0);if(!e)return null;let t=e.closest('[class*="player"], [id*="player"], [class*="track"], [class*="song"]'),i=null,s=null;if(t){let o=t.querySelector('[class*="title"], [class*="name"], h3, h4'),r=t.querySelector('[class*="artist"], [class*="author"], [class*="subtitle"]');i=o?.textContent?.trim(),s=r?.textContent?.trim()}return i?{title:i,artist:s||"Unknown Artist",album:null,artworkUrl:null,source:"generic",isPlaying:!0}:null}var H="wos_mc_";function G(){try{return location.origin||"extension"}catch{return"extension"}}function ye(n){return n?n.replace(/[\(\[](?:official\s*(?:video|audio|music\s*video|lyric\s*video|hd|4k)?|audio|lyrics?|visualizer|video|hd|4k)[\)\]]/gi,"").replace(/[\(\[](?:feat\.|ft\.|with)[^\)\]]+[\)\]]/gi,"").replace(/\s*\|\s*.*$/g,"").replace(/\s+/g," ").trim():""}function be(n){return n?n.replace(/[\(\[](?:feat\.|ft\.|with)[^\)\]]+[\)\]]/gi,"").replace(/\s*-\s*Topic$/i,"").replace(/\s+/g," ").trim():""}var q=class{constructor(){this._mem=new Map,this._persisted=new Map;try{chrome.storage.onChanged.addListener((e,t)=>{if(t!=="local")return;Object.entries(e).some(([s,o])=>s.startsWith(H)&&o.newValue===void 0)&&this.clearMemory()})}catch{}}_makeTimeKey(e,t){let i=Math.floor((t||0)/15),s=(e||"general").toLowerCase().replace(/[^a-z0-9]+/g,"-");return`${G()}|${s}:t${i}`}async getSongAtTime(e,t){if(typeof t!="number"||isNaN(t))return null;let i=this._makeTimeKey(e,t),s=Date.now();if(this._mem.has(i)){let r=this._mem.get(i);if(s<=r.expiresAt)return r.song;this._mem.delete(i)}let o=H+i;try{let a=(await chrome.storage.local.get(o))[o];return a?s>a.expiresAt?(chrome.storage.local.remove(o),null):(this._mem.set(i,a),this._persisted.set(i,a),a.song):null}catch{return null}}async cacheSongAtTime(e,t,i,s=12096e5){if(!i||!i.title)return;let o=Date.now(),r={...i,title:ye(i.title)||i.title,artist:be(i.artist)||i.artist},a={song:r,expiresAt:o+s},d=Math.max(0,Math.floor((t||0)/15)),c=`${G()}|${(e||"general").toLowerCase().replace(/[^a-z0-9]+/g,"-")}`,l=[d],h={},u=!1;for(let m of l){let p=`${c}:t${m}`,f=this._persisted.get(p)||this._mem.get(p);this._mem.set(p,a),(!f||f.expiresAt<=o||!xe(f.song,r))&&(h[H+p]=a,u=!0)}if(u)try{await chrome.storage.local.set(h);for(let m of Object.keys(h))this._persisted.set(m.slice(H.length),a)}catch(m){console.warn("[wos:music-cache] Storage set error:",m)}}clearMemory(){this._mem.clear(),this._persisted.clear()}};function xe(n,e){return n?.title===e?.title&&n?.artist===e?.artist&&(n?.album||null)===(e?.album||null)&&(n?.source||null)===(e?.source||null)}var L=new q;function U(n=document){let e=[];try{let t=n.querySelectorAll("video");for(let i of t)e.push(i)}catch{}try{let t=n.querySelectorAll("*");for(let i of t)i.shadowRoot&&e.push(...U(i.shadowRoot))}catch{}return e}function T(){let n=U(document);try{let s=Array.from(document.querySelectorAll("iframe"));for(let o of s)try{let r=o.contentDocument||o.contentWindow?.document;r&&n.push(...U(r))}catch{}}catch{}if(n.length===0)return null;let e=n.filter(s=>{try{let o=s.getBoundingClientRect();return o.width>=160&&o.height>=90}catch{return!1}});if(e.length===0)return n[0]||null;let t=e.find(s=>!s.paused&&s.currentTime>0);if(t)return t;let i=e.map(s=>{let o=s.getBoundingClientRect(),r=o.width*o.height,a=o.top<window.innerHeight&&o.bottom>0&&o.left<window.innerWidth&&o.right>0,d=!!(s.currentSrc||s.src||s.querySelector("source")),c=r+(a?1e6:0)+(d?5e5:0);return{video:s,score:c}});return i.sort((s,o)=>o.score-s.score),i[0]?.video||e[0]}function R(){let n=T();if(n)return n;let t=Array.from(document.querySelectorAll("iframe")).filter(s=>{try{let o=s.getBoundingClientRect();return o.width>=280&&o.height>=150&&o.top<window.innerHeight&&o.bottom>0}catch{return!1}});if(t.length>0)return t.sort((s,o)=>{let r=s.getBoundingClientRect(),a=o.getBoundingClientRect();return a.width*a.height-r.width*r.height}),t[0];let i=Array.from(document.querySelectorAll("#player, .player, #video-player, .video-player, .jwplayer, .video-js, #player-container, .player-holder"));for(let s of i){let o=s.getBoundingClientRect();if(o.width>=280&&o.height>=150)return s}return null}function F(n){if(!n?.getBoundingClientRect)return null;let e=n.getBoundingClientRect(),t={left:e.left,top:e.top,width:e.width,height:e.height,right:e.right,bottom:e.bottom};try{let i=n.ownerDocument?.defaultView?.frameElement;for(;i;){let s=i.getBoundingClientRect();t={left:t.left+s.left,top:t.top+s.top,width:t.width,height:t.height,right:t.right+s.left,bottom:t.bottom+s.top},i=i.ownerDocument?.defaultView?.frameElement}}catch{}return t}function I(){let n=T();if(!n||isNaN(n.duration))return null;let e=Number.isFinite(n.currentTime)?n.currentTime:0,t=n.duration,i=Number.isFinite(t)&&t>0;return{currentTime:e,duration:i?t:null,formattedTime:Q(e),formattedDuration:i?Q(t):"Live",progressPercent:i?Math.min(100,e/t*100):0,isPaused:n.paused,subtitleCue:K(),recentDialogue:ve(45)}}var D=[],W="";function Z(){D.length=0,W="",N={value:null,expiresAt:0}}function J(){if(!document.querySelector("video, iframe"))return;let n=K();if(!n||n===W)return;W=n;let e=T(),t=e&&e.currentTime||0,i=Date.now();D.push({videoTime:t,realTime:i,text:n}),D.length>50&&D.shift()}setInterval(J,750);function ve(n=45){J();let e=T(),t=e&&e.currentTime||0,i=Date.now(),o=D.filter(a=>t>0&&Math.abs(a.videoTime-t)<=n?!0:i-a.realTime<=n*1e3).map(a=>a.text),r=K();return r&&!o.includes(r)&&o.push(r),o.join(`
`)}var N={value:null,expiresAt:0};function K(){let n=Date.now();if(n<N.expiresAt)return N.value;let e=[".player-timedtext",".player-timedtext-text-container",".player-timedtext-text-container span",".rendererContainer",".atvwebplayersdk-captions-overlay",".timedTextOverlay","span.timedTextOverlay",".ytp-caption-segment",".caption-window",".shaka-text-container",".bmpui-ui-subtitle-label",'[data-testid="subtitles-container"]','[data-testid="player-caption"]',".caption-style",".subtitle-text",".timedTextContainer",'[class*="timed-text"]','[class*="timedtext"]','[class*="subtitle"]','[class*="caption"]'];for(let i of e)try{let s=document.querySelector(i);if(s&&s.innerText&&s.innerText.trim().length>0){let o=s.innerText.trim();return N={value:o,expiresAt:n+250},o}}catch{}let t=Array.from(document.querySelectorAll("video"));for(let i of t)try{if(i.textTracks)for(let s=0;s<i.textTracks.length;s++){let o=i.textTracks[s];if(o.activeCues&&o.activeCues.length>0){let r=o.activeCues[0];if(r&&r.text)return N={value:r.text,expiresAt:n+250},r.text}}}catch{}return N={value:null,expiresAt:n+250},null}function ee(){let n=window.location.pathname,e=document.title+" "+(document.body?.innerText?.slice(0,5e3)||""),t=n.match(/season[/-](\d+)[/-]episode[/-](\d+)/i)||n.match(/\/s(\d+)[/-]e(\d+)/i);if(t)return{season:parseInt(t[1],10),episode:parseInt(t[2],10)};let i=e.match(/(?:Season|S)\s*(\d+)[^\w\n]{1,5}(?:Episode|Ep|E)\s*(\d+)/i);if(i)return{season:parseInt(i[1],10),episode:parseInt(i[2],10)};let s=e.match(/(?:Episode|Ep)\s*(\d+)/i)||n.match(/episode[/-](\d+)/i);return s?{season:1,episode:parseInt(s[1],10)}:{season:null,episode:null}}function Q(n){if(!Number.isFinite(Number(n))||n<0)return"0:00";let e=Math.floor(n),t=Math.floor(e/3600),i=Math.floor(e%3600/60),s=e%60;return t>0?`${t}:${i.toString().padStart(2,"0")}:${s.toString().padStart(2,"0")}`:`${i}:${s.toString().padStart(2,"0")}`}var _e='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',Ce='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',O=class{constructor(){this.host=null,this.shadow=null,this.panel=null,this.content=null,this.closeBtn=null,this.searchToggleBtn=null,this.titleText=null,this.searchBar=null,this.searchInput=null,this._nowPlayingInterval=null,this._lastNowPlaying=null,this.onHide=null,this.onRescan=null,this._previouslyFocused=null,this.state="hidden",this.currentView="onscreen",this.previousListView="onscreen",this._matches=[],this._fullCast=[],this._title="",this._season=null,this._episode=null,this._selectedPerson=null,this._personDetails=null,this._videoTime=null,this._isDrmBlocked=!1,this._needsApiKey=!1,this._needsManualSearch=!1,this._indexTitleKey=null,this._popularSuggestions=[]}mount(){if(this.host)return;this.host=document.createElement("wos-overlay"),this.host.setAttribute("popover","manual"),this.host.style.cssText="all: initial; position: fixed; top: 0; left: 0; width: 0; height: 0; margin: 0; padding: 0; border: 0; z-index: 2147483647; pointer-events: none;",document.documentElement.appendChild(this.host),this.shadow=this.host.attachShadow({mode:"closed"}),this._fullscreenHandler=()=>this._syncFullscreenParent(),window.addEventListener("fullscreenchange",this._fullscreenHandler),this._syncFullscreenParent();let e=document.createElement("style");e.textContent=Y,this.shadow.appendChild(e),this.panel=this._buildPanel(),this.shadow.appendChild(this.panel)}_syncFullscreenParent(){if(!this.host)return;let e=document.fullscreenElement||document.documentElement;if(this.host.parentNode!==e)try{e.appendChild(this.host)}catch{this.host.parentNode!==document.documentElement&&document.documentElement.appendChild(this.host)}}unmount(){try{this.host?.hidePopover?.()}catch{}this._stopNowPlayingPolling(),this._fullscreenHandler&&(window.removeEventListener("fullscreenchange",this._fullscreenHandler),this._fullscreenHandler=null),this.host&&(this.host.remove(),this.host=null,this.shadow=null,this.panel=null)}isOpen(){return this.panel?.classList.contains("wos-visible")??!1}show(){this.panel||this.mount(),this.isOpen()||(this._previouslyFocused=document.activeElement),this.panel.inert=!1,this.panel.setAttribute("aria-hidden","false"),this.panel.classList.add("wos-visible");try{this.host.showPopover?.()}catch{}this.state="loading",this._renderLoading(),this._startNowPlayingPolling(),requestAnimationFrame(()=>this.closeBtn?.focus({preventScroll:!0}))}hide(){if(!this.panel)return;let e=this.isOpen();this.panel.classList.remove("wos-visible");try{this.host.hidePopover?.()}catch{}this.panel.setAttribute("aria-hidden","true"),this.panel.inert=!0,this.state="hidden",this._stopNowPlayingPolling(),this._selectedPerson=null,this._personDetails=null,e&&typeof this.onHide=="function"&&this.onHide(),e&&this._previouslyFocused?.isConnected&&this._previouslyFocused.focus({preventScroll:!0}),this._previouslyFocused=null}setLoading(e){this.state="loading",this.content?.setAttribute("aria-busy","true"),e&&this.titleText&&(this.titleText.textContent=e),this._renderLoading()}updateVideoTime(e){e&&(this._videoTime=e)}setResults(e,t,i){e&&typeof e=="object"&&!Array.isArray(e)?(this._matches=Array.isArray(e.matches)?e.matches:[],this._fullCast=Array.isArray(e.fullCast)?e.fullCast:[],this._title=e.title||e.detectedTitle||"",this._indexTitleKey=e.titleKey||this._normalizeTitleKey(this._title),this._season=e.season||null,this._episode=e.episode||null,this._needsManualSearch=e.needsManualSearch||!1,this._isNonMovieContent=e.isNonMovieContent||!1,this._needsApiKey=!!e.needsApiKey,this._isDrmBlocked=!!e.isDrmBlocked,this._popularSuggestions=e.popularSuggestions||[],e.videoInfo&&this.updateVideoTime(e.videoInfo)):(this._matches=Array.isArray(e)?e:[],this._fullCast=Array.isArray(t)?t:[],this._title=i||"",this._indexTitleKey=this._normalizeTitleKey(this._title),this._needsManualSearch=!1,this._needsApiKey=!1,this._popularSuggestions=[]),this._matches.length===0&&this._fullCast.length>0&&(this._matches=this._fullCast.slice(0,3).map(s=>({...s,isSceneLead:!0}))),this.titleText&&(this.titleText.textContent=this._title||(this._needsManualSearch?"Who's On Screen":"X-Ray"),this.titleText.title=this._title||""),this.state="results",this.currentView="onscreen",this.previousListView="onscreen",this._selectedPerson=null,this._personDetails=null,this.content?.setAttribute("aria-busy","false"),this._renderCurrentView()}setError(e){this.state="error",this.titleText&&(this.titleText.textContent="Who's On Screen"),this.content?.setAttribute("aria-busy","false"),this._renderError(e)}_buildPanel(){let e=document.createElement("div");e.className="wos-panel",e.tabIndex=-1,e.setAttribute("role","dialog"),e.setAttribute("aria-modal","false"),e.setAttribute("aria-label","Who's On Screen X-Ray"),e.setAttribute("aria-hidden","true"),e.inert=!0;let t=document.createElement("div");t.className="wos-header";let i=document.createElement("div");i.className="wos-header-title-wrap",this.titleText=document.createElement("span"),this.titleText.className="wos-title-text",this.titleText.textContent="Who's On Screen",this.searchToggleBtn=document.createElement("button"),this.searchToggleBtn.type="button",this.searchToggleBtn.className="wos-search-toggle",this.searchToggleBtn.setAttribute("aria-label","Search or change title"),this.searchToggleBtn.title="Change title",this.searchToggleBtn.innerHTML=Ce,this.searchToggleBtn.addEventListener("click",c=>{c.stopPropagation(),this._toggleSearchBar()}),i.append(this.titleText,this.searchToggleBtn),i.addEventListener("click",()=>this._toggleSearchBar());let s=document.createElement("button");s.type="button",s.className="wos-close-btn",s.setAttribute("aria-label","Close"),s.title="Close",s.innerHTML=_e,this.closeBtn=s,s.addEventListener("click",()=>{this.hide(),chrome.runtime.sendMessage({type:S.HIDE_OVERLAY})}),t.append(i,s),this.searchBar=document.createElement("div"),this.searchBar.className="wos-search-bar",this.searchBar.style.display="none",this.searchInput=document.createElement("input"),this.searchInput.className="wos-search-input",this.searchInput.type="search",this.searchInput.setAttribute("aria-label","Search movie or show title"),this.searchInput.placeholder="Search movie or show\u2026",this.searchInput.addEventListener("keydown",c=>{c.key==="Enter"&&this._handleSearchSubmit(),c.key==="Escape"&&this._toggleSearchBar(!1)});let o=document.createElement("button");o.type="button",o.className="wos-search-submit",o.textContent="Find",o.addEventListener("click",()=>this._handleSearchSubmit()),this.searchBar.append(this.searchInput,o),this.content=document.createElement("div"),this.content.className="wos-content",this.content.setAttribute("aria-live","polite"),this.content.setAttribute("aria-busy","false");let r=document.createElement("div");r.className="wos-footer";let d=(navigator.userAgentData?.platform||navigator.platform||"").toLowerCase().includes("mac");return r.innerHTML=`
      <span class="wos-footer-brand">WhosOnScreen</span>
      <span class="wos-footer-dot">\u2022</span>
      <span class="wos-footer-shortcut">${d?"\u2325W":"Alt+W"}</span>
    `,e.append(t,this.searchBar,this.content,r),e.addEventListener("keydown",c=>{if(c.key!=="Tab")return;let l=Array.from(e.querySelectorAll("button:not([disabled]), input, a[href]")).filter(m=>m.offsetParent!==null||m===this.shadow?.activeElement);if(l.length===0){c.preventDefault(),e.focus();return}let h=l[0],u=l[l.length-1];c.shiftKey&&this.shadow?.activeElement===h?(c.preventDefault(),u.focus()):!c.shiftKey&&this.shadow?.activeElement===u&&(c.preventDefault(),h.focus())}),e}_toggleSearchBar(e){if(!this.searchBar)return;let t=typeof e=="boolean"?e:this.searchBar.style.display==="none";this.searchBar.style.display=t?"flex":"none",t&&(this.searchInput.value=this._title||"",setTimeout(()=>{this.searchInput.focus(),this.searchInput.select()},50))}_switchView(e){this.currentView=e,e!=="detail"&&(this.previousListView=e),this._renderCurrentView()}_renderCurrentView(){if(this.content.innerHTML="",this.content?.setAttribute("aria-busy","false"),this.currentView==="detail"&&this._selectedPerson){this._renderActorDetail(this._selectedPerson);return}if(this._needsManualSearch||this._matches.length===0&&this._fullCast.length===0){this._renderManualSearchCard();let e=this._buildQuietMusicRow();e&&this.content.appendChild(e);return}if(this.currentView==="onscreen"){let e=this._matches&&this._matches.length>0?this._matches:[];if(e.length===0&&this._fullCast.length>0&&(e=this._fullCast.slice(0,3)),e.length===0){this._renderEmptyOnScreen();let r=this._buildQuietMusicRow();r&&this.content.appendChild(r);return}let t=document.createElement("div");t.className="wos-list-container";let i=document.createElement("div");i.className="wos-section-title",i.textContent="IN THIS SCENE",t.appendChild(i);let s=document.createElement("div");if(s.className="wos-cards-list",e.forEach((r,a)=>{s.appendChild(this._createCard(r,a))}),t.appendChild(s),this._fullCast.length>0){let r=document.createElement("div");r.className="wos-fullcast-row";let a=document.createElement("button");a.type="button",a.className="wos-fullcast-link",a.innerHTML=`<span>Full Cast (${this._fullCast.length})</span> <span class="wos-arrow">\u2192</span>`,a.addEventListener("click",()=>{this._switchView("fullcast")}),r.appendChild(a),t.appendChild(r)}this.content.appendChild(t);let o=this._buildQuietMusicRow();o&&this.content.appendChild(o);return}if(this.currentView==="fullcast"){if(this._fullCast.length===0){this._renderEmpty();return}let e=document.createElement("div");e.className="wos-list-container";let t=document.createElement("div");t.className="wos-back-row";let i=document.createElement("button");i.type="button",i.className="wos-back-link",i.innerHTML="<span>\u2190 In This Scene</span>",i.addEventListener("click",()=>{this._switchView("onscreen")}),t.appendChild(i),e.appendChild(t);let s=document.createElement("div");s.className="wos-section-title",s.textContent=`ALL CAST (${this._fullCast.length})`,e.appendChild(s);let o=document.createElement("div");o.className="wos-cards-list",this._fullCast.forEach((a,d)=>{o.appendChild(this._createCard(a,d))}),e.appendChild(o),this.content.appendChild(e);let r=this._buildQuietMusicRow();r&&this.content.appendChild(r)}}_createCard(e,t){let i=document.createElement("div");i.className="wos-card",i.setAttribute("role","button"),i.setAttribute("tabindex","0"),i.setAttribute("aria-label",`${e.name||"Actor"}${e.character?` as ${e.character}`:""}`),i.title=`View ${e.name||"actor"}'s profile`,i.addEventListener("click",()=>this._openActorDetail(e)),i.addEventListener("keydown",a=>{(a.key==="Enter"||a.key===" ")&&(a.preventDefault(),this._openActorDetail(e))});let s=document.createElement("div");if(s.className="wos-photo-wrap",e.profileUrl){let a=document.createElement("img");a.className="wos-photo",a.src=e.profileUrl,a.alt=e.name||"Actor",a.loading="lazy",a.onerror=()=>a.replaceWith(this._createPhotoPlaceholder(e.name)),s.appendChild(a)}else s.appendChild(this._createPhotoPlaceholder(e.name));i.appendChild(s);let o=document.createElement("div");o.className="wos-info";let r=document.createElement("div");if(r.className="wos-actor-name",r.textContent=e.name||"Unknown",o.appendChild(r),e.character){let a=document.createElement("div");a.className="wos-character-name",a.textContent=`as ${e.character}`,o.appendChild(a)}return i.appendChild(o),i.style.setProperty("--wos-i",t),i}_openActorDetail(e){this._selectedPerson=e,this.currentView="detail",this.content.innerHTML="",this._renderActorDetail(e),chrome.runtime.sendMessage({type:S.GET_PERSON_DETAILS,personId:e.id,personName:e.name},t=>{t?.ok&&t.details&&this._selectedPerson?.id===e.id&&(this._personDetails=t.details,this._renderActorDetail(e,t.details))})}_renderActorDetail(e,t=this._personDetails){this.content.innerHTML="";let i=document.createElement("div");i.className="wos-detail-view";let s=document.createElement("button");s.type="button",s.className="wos-detail-back-btn";let o=this.previousListView==="onscreen"?"In This Scene":"Full Cast";s.innerHTML=`
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
      <span>${o}</span>
    `,s.addEventListener("click",()=>{this._selectedPerson=null,this._personDetails=null,this._switchView(this.previousListView)}),i.appendChild(s);let r=document.createElement("div");r.className="wos-detail-hero";let a=t?.profileUrlLarge||t?.profileUrl||e.profileUrlLarge||e.profileUrl;if(a){let g=document.createElement("img");g.className="wos-detail-photo",g.src=a,g.alt=e.name,r.appendChild(g)}else{let g=document.createElement("div");g.className="wos-detail-photo-placeholder",g.textContent=(e.name||"?")[0].toUpperCase(),r.appendChild(g)}let d=document.createElement("div");d.className="wos-detail-hero-info";let c=document.createElement("h2");c.className="wos-detail-name",c.textContent=e.name;let l=document.createElement("div");if(l.className="wos-detail-role",l.textContent=e.character?`as ${e.character}`:"Cast Member",d.append(c,l),t?.age||t?.birthday){let g=document.createElement("div");g.className="wos-detail-submeta";let _=t?.birthday?t.birthday.slice(0,4):"";g.textContent=t?.age?`Age ${t.age}${_?` \u2022 Born ${_}`:""}`:`Born ${t.birthday}`,d.appendChild(g)}r.appendChild(d),i.appendChild(r);let h=t?.biography||e.knownFor||`Appearing as ${e.character||"cast member"} in ${this._title||"this title"}.`,u=document.createElement("div");u.className="wos-detail-section";let m=h.length>200;if(u.innerHTML=`
      <div class="wos-detail-section-title">Biography</div>
      <p class="wos-detail-bio ${m?"clamped":""}">${this._escapeHtml(h)}</p>
      ${m?'<button class="wos-bio-more-btn">more</button>':""}
    `,m){let g=u.querySelector(".wos-bio-more-btn"),_=u.querySelector(".wos-detail-bio");g.addEventListener("click",()=>{let E=_.classList.toggle("clamped");g.textContent=E?"more":"less"})}i.appendChild(u);let p=t?.credits||[];if(p.length===0&&e.knownFor&&(p=e.knownFor.split(",").map((g,_)=>({id:`kf-${_}`,title:g.trim(),role:"Notable Work",year:null,posterUrl:null})).filter(g=>!!g.title)),p.length>0){let g=document.createElement("div");g.className="wos-detail-section";let _=document.createElement("div");_.className="wos-detail-section-title",_.textContent="Known For",g.appendChild(_);let E=document.createElement("div");E.className="wos-film-grid",p.slice(0,6).forEach(k=>{let x=document.createElement("div");if(x.className="wos-film-card",k.posterUrl){let v=document.createElement("img");v.className="wos-film-poster",v.src=k.posterUrl,v.alt=k.title,v.loading="lazy",x.appendChild(v)}else{let v=document.createElement("div");v.className="wos-film-poster-placeholder",v.textContent="\u{1F3AC}",x.appendChild(v)}let C=document.createElement("div");C.className="wos-film-info",C.innerHTML=`
          <div class="wos-film-title" title="${this._escapeHtml(k.title)}">${this._escapeHtml(k.title)}</div>
          <div class="wos-film-sub">${k.year?k.year:""}</div>
        `,x.appendChild(C),E.appendChild(x)}),g.appendChild(E),i.appendChild(g)}let f=document.createElement("div");f.className="wos-detail-links";let y=encodeURIComponent(e.name||""),w=document.createElement("a");w.className="wos-detail-link",w.href=t?.imdbId?`https://www.imdb.com/name/${t.imdbId}`:`https://www.imdb.com/find/?q=${y}`,w.target="_blank",w.rel="noopener noreferrer",w.textContent="IMDb \u2197";let b=document.createElement("a");b.className="wos-detail-link",b.href=`https://www.themoviedb.org/person/${e.id||y}`,b.target="_blank",b.rel="noopener noreferrer",b.textContent="TMDB \u2197",f.append(w,b),i.appendChild(f),this.content.appendChild(i)}_buildQuietMusicRow(){let e=document.createElement("div");if(e.className="wos-quiet-music-row",this._lastNowPlaying&&this._lastNowPlaying.title){let i=this._lastNowPlaying;return e.innerHTML=`
        <span class="wos-music-icon">\u266B</span>
        <span class="wos-music-text" title="${this._escapeHtml(i.title)} \u2014 ${this._escapeHtml(i.artist||"")}">
          <strong>${this._escapeHtml(i.title)}</strong> ${i.artist?`\u2014 ${this._escapeHtml(i.artist)}`:""}
        </span>
      `,e}let t=document.createElement("button");return t.type="button",t.className="wos-quiet-music-btn",t.innerHTML=`
      <span class="wos-music-icon">\u266B</span>
      <span>What song is this?</span>
    `,t.addEventListener("click",()=>this._identifySong(t)),e.appendChild(t),e}_startNowPlayingPolling(){this._stopNowPlayingPolling(),this._pollNowPlaying(),this._nowPlayingInterval=setInterval(()=>this._pollNowPlaying(),3e3)}_stopNowPlayingPolling(){this._nowPlayingInterval&&(clearInterval(this._nowPlayingInterval),this._nowPlayingInterval=null)}async _pollNowPlaying(){if(!this.panel||!this.isOpen())return;let t=T()?.currentTime;if(this._title&&typeof t=="number"){let s=await L.getSongAtTime(this._title,t);if(s){(!this._lastNowPlaying||this._lastNowPlaying.title!==s.title)&&(this._lastNowPlaying=s,this._renderCurrentView());return}}let i=X();if(!i){this._lastNowPlaying&&(this._lastNowPlaying=null,this._renderCurrentView());return}this._title&&typeof t=="number"&&L.cacheSongAtTime(this._title,t,i),!(this._lastNowPlaying&&this._lastNowPlaying.title===i.title&&this._lastNowPlaying.artist===i.artist)&&(this._lastNowPlaying=i,this._renderCurrentView())}async onSeek(e){if(!(!this.panel||!this.isOpen())){if(this._title&&typeof e=="number"){let t=await L.getSongAtTime(this._title,e);if(t){this._lastNowPlaying=t,this._renderCurrentView();return}}this._pollNowPlaying()}}async _identifySong(e){if(!e._wosIdentifying){e._wosIdentifying=!0,e.disabled=!0,e.innerHTML='<span class="wos-music-icon">\u266B</span><span>Listening\u2026</span>';try{let t=await new Promise(i=>{chrome.runtime.sendMessage({type:S.IDENTIFY_SONG},s=>i(s))});if(t?.ok&&t.song){let i={title:t.song.title,artist:t.song.artist,album:t.song.album,isPlaying:!0};this._lastNowPlaying=i;let s=T();this._title&&typeof s?.currentTime=="number"&&L.cacheSongAtTime(this._title,s.currentTime,i),this._renderCurrentView()}else e.innerHTML='<span class="wos-music-icon">\u266B</span><span>No song found</span>',setTimeout(()=>{e._wosIdentifying=!1,e.disabled=!1,e.innerHTML='<span class="wos-music-icon">\u266B</span><span>What song is this?</span>'},3e3)}catch{e.innerHTML=`<span class="wos-music-icon">\u266B</span><span>Couldn't identify</span>`,setTimeout(()=>{e._wosIdentifying=!1,e.disabled=!1,e.innerHTML='<span class="wos-music-icon">\u266B</span><span>What song is this?</span>'},3e3)}}}_renderManualSearchCard(){this.content.innerHTML="";let e=document.createElement("div");e.className="wos-search-prompt-card",e.innerHTML=`
      <div class="wos-prompt-title">Identify Movie or Show</div>
      <p class="wos-prompt-sub">Search to load cast & detect on-screen actors:</p>
    `;let t=document.createElement("div");t.className="wos-prompt-input-row";let i=document.createElement("input");i.className="wos-search-input",i.type="search",i.placeholder="e.g. Oppenheimer, Panchayat, Inception\u2026",i.addEventListener("keydown",a=>{if(a.key==="Enter"){let d=i.value.trim();d&&this._handleSearchSubmit(d)}});let s=document.createElement("button");s.type="button",s.className="wos-search-submit",s.textContent="Find",s.addEventListener("click",()=>{let a=i.value.trim();a&&this._handleSearchSubmit(a)}),t.append(i,s),e.appendChild(t);let o=this._popularSuggestions&&this._popularSuggestions.length>0?this._popularSuggestions:["Oppenheimer","Inception","The Night Manager","Panchayat","Stranger Things","Sh\u014Dgun"],r=document.createElement("div");r.className="wos-pills-wrap",o.forEach(a=>{let d=document.createElement("button");d.type="button",d.className="wos-pill",d.textContent=a,d.addEventListener("click",()=>{i.value=a,this._handleSearchSubmit(a)}),r.appendChild(d)}),e.appendChild(r),this.content.appendChild(e),setTimeout(()=>i.focus(),60)}_handleSearchSubmit(e){let t=(typeof e=="string"?e:this.searchInput?.value||"").trim();t&&(this._needsManualSearch=!1,this._toggleSearchBar(!1),this.setLoading(t),chrome.runtime.sendMessage({type:S.SEARCH_TITLE,title:t},i=>{i?.ok&&i.data?(this.setResults({title:i.data.title,matches:i.data.matches,fullCast:i.data.fullCast,needsApiKey:i.data.needsApiKey}),requestAnimationFrame(()=>this.onRescan?.())):this.setError(this._friendlyError(i?.error||`No matches found for "${t}".`))}))}_renderLoading(){this.content.innerHTML="",this.content?.setAttribute("aria-busy","true");for(let e=0;e<3;e++){let t=document.createElement("div");t.className="wos-skeleton",t.innerHTML=`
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
    `;let i=document.createElement("button");i.type="button",i.className="wos-pill",i.style.marginTop="12px",i.textContent="Search another title",i.addEventListener("click",()=>this._renderManualSearchCard()),t.appendChild(i),this.content.appendChild(t)}_createPhotoPlaceholder(e){let t=document.createElement("div");return t.className="wos-photo-placeholder",t.textContent=(e||"?")[0].toUpperCase(),t}_normalizeTitleKey(e){return String(e||"").toLowerCase().replace(/[^a-z0-9]+/g,"-")}_friendlyError(e){let t=String(e||"");return/TMDB HTTP 401|unauthori[sz]ed|api key/i.test(t)?"TMDB API token needed. Open Settings to configure.":/HTTP 429|rate limit/i.test(t)?"Rate limit reached. Please wait a moment.":t||"Something went wrong."}_escapeHtml(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}};var ke='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M7 18c0-2.2 2.2-4 5-4s5 1.8 5 4"/><path d="M3 12h2M19 12h2M12 3v2M12 19v2"/></svg>',B=class{constructor(e){this.onToggle=e,this.host=null,this.shadow=null,this.btn=null,this.idleTimer=null,this.isVisible=!1,this.overlayOpen=!1,this._pointerRaf=0,this._fullscreenHandler=null,this._pointerActivityHandler=null,this._qualifyingTimer=null}mount(){if(this.host)return;this.host=document.createElement("wos-floating-trigger"),this.host.setAttribute("popover","manual"),this.host.style.cssText="all: initial; position: fixed; top: 24px; right: 24px; width: 0; height: 0; margin: 0; padding: 0; border: 0; z-index: 2147483640; pointer-events: auto;",document.documentElement.appendChild(this.host),this._fullscreenHandler=()=>this._syncFullscreenParent(),window.addEventListener("fullscreenchange",this._fullscreenHandler),this._syncFullscreenParent(),this.shadow=this.host.attachShadow({mode:"closed"});let e=document.createElement("style");e.textContent=`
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
      <span class="wos-float-icon">${ke}</span>
      <span class="wos-float-text">X-Ray</span>
    `,this.btn.addEventListener("click",t=>{t.stopPropagation(),this.onToggle&&this.onToggle()}),this.shadow.appendChild(this.btn),this._setupListeners()}_syncFullscreenParent(){if(!this.host)return;let e=document.fullscreenElement||document.documentElement;if(this.host.parentNode!==e)try{e.appendChild(this.host)}catch{this.host.parentNode!==document.documentElement&&document.documentElement.appendChild(this.host)}}unmount(){try{this.host?.hidePopover?.()}catch{}this._pointerRaf&&cancelAnimationFrame(this._pointerRaf),this.idleTimer&&clearTimeout(this.idleTimer),this._qualifyingTimer&&clearInterval(this._qualifyingTimer),this._pointerActivityHandler&&(window.removeEventListener("mousemove",this._pointerActivityHandler),window.removeEventListener("pointerdown",this._pointerActivityHandler),this._pointerActivityHandler=null),this._fullscreenHandler&&(window.removeEventListener("fullscreenchange",this._fullscreenHandler),this._fullscreenHandler=null),this.host?.remove(),this.host=null,this.shadow=null,this.btn=null}_setupListeners(){let e=()=>{this.overlayOpen||(this.show(),clearTimeout(this.idleTimer),this.idleTimer=setTimeout(()=>{this.hide()},2200))},t=()=>{this._pointerRaf||(this._pointerRaf=requestAnimationFrame(()=>{this._pointerRaf=0,e()}))};this._pointerActivityHandler=t,window.addEventListener("mousemove",t,{passive:!0}),window.addEventListener("pointerdown",t,{passive:!0}),this._qualifyingTimer=setInterval(()=>{this._getQualifyingVideo()?this.isVisible&&this.show():this.isVisible&&this.hide()},2e3)}_getQualifyingVideo(){let e=Array.from(document.querySelectorAll("video"));for(let i of e){let s=i.getBoundingClientRect();if(s.width<280||s.height<150||i.loop&&i.muted&&i.duration>0&&i.duration<15)continue;let o=window.getComputedStyle(i);if(!(o.display==="none"||o.visibility==="hidden"||parseFloat(o.opacity)<.2))return i}let t=T();if(t&&t!==e[0]){let i=t.getBoundingClientRect();if(i.width>=280&&i.height>=150)return t}return null}show(){if(this.overlayOpen||!this.btn)return;let e=this._getQualifyingVideo();if(!e){this.isVisible&&this.hide();return}let t=F(e)||e.getBoundingClientRect();if(!!!document.fullscreenElement&&t.top>=0&&t.left>=0){let s=Math.max(16,t.top+16),o=Math.max(20,t.left+20);this.host.style.top=`${s}px`,this.host.style.left=`${o}px`,this.host.style.right="auto"}else this.host.style.top="24px",this.host.style.left="28px",this.host.style.right="auto";this.isVisible=!0;try{this.host.showPopover?.()}catch{}this.btn.classList.add("wos-visible")}hide(){if(this.btn){this.isVisible=!1;try{this.host.hidePopover?.()}catch{}this.btn.classList.remove("wos-visible")}}setOverlayOpen(e){this.overlayOpen=e,e?this.hide():(this.show(),clearTimeout(this.idleTimer),this.idleTimer=setTimeout(()=>this.hide(),2500))}};var j=new Set(["the","and","with","young","child","boy","girl","man","woman","will","may","can","her","his","him","she","you","one","two","don","rob","ray","guy","bar","van","pat","bob","sam","ted","art","dan","lee","joe","son","cop","sir","red","not","but","for","all","any","out","off","who","how","why","what","when","where","yes","no","are","was","were","been","have","has","had","say","said","tell","told","see","saw","come","came","went","get","got","good","bad","new","old","day","night","now","then","over","under","into","from","than","more","some","them","these","doctor","officer","agent","detective","captain","sergeant","judge","mr","mrs","ms","dr","prof","jr","sr","uncredited","voice","student","students","teacher","professor","reporter","journalist","waiter","waitress","driver","bartender","guard","soldier","nurse","patient","officer","police","assistant","clerk","cashier","guest","host","announcer","pilot","passenger","customer","lawyer","priest","worker","bystander","extra","intern","thug","goon","bodyguard","crew","staff","fan","stranger","neighbor","father","mother","brother","sister","friend","someone","people","person"]),Se=/\b(student|waiter|waitress|guard|soldier|cop|officer|reporter|driver|passenger|clerk|bystander|customer|thug|extra|patron|intern|guest)\b/i;function Ee(n){return n.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}function Te(n,e=""){if(!n&&!e)return[];let t=(n||"").toLowerCase(),i=new Set,s=Se.test(t)||/#\d+/.test(t),r=t.replace(/\((uncredited|voice|archive footage|stunt double)\)/gi,"").trim().split(/[/\\()|]|\baka\b|\bas\b/gi).map(a=>a.trim()).filter(a=>a.length>=2);for(let a of r){let d=a.replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim();if(d.length>=3&&!j.has(d)&&(i.add(d),d.includes(" ji")&&i.add(d.replace(/\s+ji/g,"ji"))),!s){let c=d.split(/\s+/).filter(l=>l.length>=3);for(let l of c)!j.has(l)&&l.length>=3&&i.add(l)}}if(e){let a=e.toLowerCase().split(/\s+/).filter(d=>d.length>=3);for(let d of a)!j.has(d)&&d.length>=4&&i.add(d)}return Array.from(i)}function $(n,e=[]){if(!n||!e||e.length===0)return[];let t=n.trim(),i=t.toLowerCase(),s=new Set,o=t.matchAll(/(?:^|\n)\s*([A-Za-z0-9\s.]{2,24}):/g);for(let c of o)s.add(c[1].trim().toLowerCase());let r=t.matchAll(/(?:^|\n)\s*[-–]\s*([A-Za-z0-9\s.]{2,24})(?=\s*[:\-–])/g);for(let c of r)s.add(c[1].trim().toLowerCase());let a=t.matchAll(/[\[(]([A-Za-z0-9\s.]{2,24})[\])]/g);for(let c of a)s.add(c[1].trim().toLowerCase());let d=[];for(let c of e){let l=Te(c.character,c.name),h=0,u=!1,m="";for(let p of l){for(let y of s)if(y===p||y.includes(p)||p.includes(y)){h=Math.max(h,100),u=!0,m=p;break}if(u)break;if(new RegExp(`\\b${Ee(p)}\\b`,"i").test(i)){let w=p.includes(" ")?80:55;w>h&&(h=w,m=p)}}h>=60&&d.push({actor:c,score:h,isSpeaker:u,matchedTerm:m})}return d.sort((c,l)=>l.score-c.score),d}var z=class{constructor(){this._canvas=document.createElement("canvas"),this._ctx=this._canvas.getContext("2d",{willReadFrequently:!0}),this._profileSignatures=new Map,this._profileLoading=new Set,this._analysisInFlight=null,this._frameRequestCounter=0,this._onnxAvailable=!1,this._onnxChecked=!1}async analyzeFrame(e,t=[],i=null,s=null,o=""){if(this._analysisInFlight)return this._analysisInFlight;this._analysisInFlight=this._analyzeFrameInternal(e,t,i,s,o);try{return await this._analysisInFlight}finally{this._analysisInFlight=null}}async _analyzeFrameInternal(e,t,i,s,o){if(!e||!t||t.length===0)return{hasFaces:!1,faceCount:0,matches:[],isDrmBlocked:!1};try{let r=await this._analyzeFrameONNX(e,t,i,s,o);if(r)return r}catch(r){console.warn("[wos:face-engine] ONNX pipeline error, falling back to heuristic:",r.message)}return this._analyzeFrameHeuristic(e,t,i,s)}async _analyzeFrameONNX(e,t,i,s,o=""){let d=e.videoWidth||e.clientWidth||640,c=e.videoHeight||e.clientHeight||360,l=Math.min(1,480/d,360/c),h=Math.round(d*l),u=Math.round(c*l);this._canvas.width=h,this._canvas.height=u;let m=null,p="direct_canvas";try{this._ctx.drawImage(e,0,0,h,u);let f=this._ctx.getImageData(0,0,h,u);this._isFrameBlack(this._ctx,h,u)?console.warn("[wos:face-engine] Direct canvas frame is black, attempting fallback capture..."):m=f}catch(f){console.warn("[wos:face-engine] Direct canvas draw failed or tainted by CORS:",f.message)}if(!m)try{p="tab_capture_fallback";let f=F(e)||e.getBoundingClientRect(),y=window.devicePixelRatio||1;if(f.width>50&&f.height>50){let w=await chrome.runtime.sendMessage({type:S.CAPTURE_VISIBLE_VIDEO,rect:{x:f.left,y:f.top,width:f.width,height:f.height,dpr:y}});w?.ok&&w.dataUrl&&(m=await this._cropDataUrlToImageData(w.dataUrl,f,y,h,u))}}catch(f){console.warn("[wos:face-engine] Fallback tab capture failed:",f.message)}if(!m)return console.warn("[wos:face-engine] Unable to capture usable video frame, falling back to dialogue/leads"),this._fallbackHeuristic(t,i,s);console.log(`[wos:face-engine] Frame captured via ${p} (${h}\xD7${u}). Sending to ONNX detector...`);try{this._ctx.putImageData(m,0,0);let f=this._canvas.toDataURL("image/jpeg",.86);if(!f||f.length>2e6)throw new Error("Captured frame is too large to send");let y=this.host?.style.visibility,w=document.querySelector("wos-floating-trigger"),b=w?.style.visibility;this.host&&(this.host.style.visibility="hidden"),w&&(w.style.visibility="hidden");let g;try{g=await chrome.runtime.sendMessage({type:S.RECOGNIZE_FACES,frameData:f,frameFormat:"jpeg-data-url",requestId:`${Date.now()}-${++this._frameRequestCounter}`,width:h,height:u,titleKey:String(o||"").toLowerCase().replace(/[^a-z0-9]+/g,"-")})}finally{this.host&&(this.host.style.visibility=y||""),w&&(w.style.visibility=b||"")}if(!g?.ok)return console.warn("[wos:face-engine] ONNX recognition response error:",g?.error),this._fallbackHeuristic(t,i,s);if(console.log(`[wos:face-engine] ONNX recognition complete: ${g.matches?.length||0} match(es) from ${g.faceCount||0} face(s) (indexed cast count: ${g.indexedCastCount||0})`),g.allCandidates&&g.allCandidates.length>0)for(let x of g.allCandidates){let C=x.topCandidates.map(v=>`${v.name}: ${v.similarity.toFixed(3)}`).join(", ");console.log(`[wos:face-engine] Face #${x.faceIndex+1} top similarities: [${C}]`)}if(!g.matches||g.matches.length===0)return console.log("[wos:face-engine] No faces met the similarity threshold against cast index."),this._fallbackHeuristic(t,i,s);let _=$(s||i,t),E=new Map(_.map(x=>[x.actor.id,x])),k=[];for(let x of g.matches){let C=t.find(P=>P.id===x.actorId);if(!C)continue;let v=E.get(C.id),M,A;x.confidence==="high"?(M=v?.isSpeaker?"Speaking":"On Screen",A=v?.isSpeaker?"speaking_match":"face_match"):x.confidence==="likely"?(M=v?.isSpeaker?"Speaking":"Likely",A=v?"dialogue_match":"face_match"):(M=v?.isSpeaker?"Speaking":"Possible",A=v?"dialogue_match":"face_match"),k.push({...C,character:C.character||x.character||"",isSceneLead:!0,matchType:A,matchLabel:M,confidence:x.confidence,similarity:x.similarity,faceBox:x.faceBox||null,faceIndex:k.length+1})}if(k.length>0){let x=g.timing||{};console.log(`[wos:face-engine] ONNX matched ${k.length} actor(s) on screen: `+k.map(M=>`${M.name} (${M.matchLabel}, sim: ${(M.similarity||0).toFixed(2)})`).join(", ")+` [${x.total||"?"}ms]`);let C=k[0].confidence;return{hasFaces:!0,mode:"face_detected",confidence:C==="high"?"high":C==="likely"?"mid":"low",faceCount:g.faceCount||k.length,matches:k,isDrmBlocked:!1,onnx:!0}}}catch(f){console.warn("[wos:face-engine] ONNX message failed:",f.message)}return null}async _cropDataUrlToImageData(e,t,i,s,o){return new Promise(r=>{let a=new Image;a.onload=()=>{try{let d=document.createElement("canvas");d.width=s,d.height=o;let c=d.getContext("2d"),l=Math.max(0,Math.round(t.left*i)),h=Math.max(0,Math.round(t.top*i)),u=Math.min(a.width,Math.round((t.left+t.width)*i)),m=Math.min(a.height,Math.round((t.top+t.height)*i)),p=Math.max(0,u-l),f=Math.max(0,m-h);if(p<=10||f<=10){r(null);return}c.drawImage(a,l,h,p,f,0,0,s,o),r(c.getImageData(0,0,s,o))}catch(d){console.warn("[wos:face-engine] Failed to crop screenshot dataUrl:",d),r(null)}},a.onerror=()=>r(null),a.src=e})}async _analyzeFrameHeuristic(e,t,i,s){let a=e.videoWidth||640,d=e.videoHeight||360,c=Math.min(1,480/a,360/d),l=Math.round(a*c),h=Math.round(d*c);this._canvas.width=l,this._canvas.height=h;let u=[];try{if(this._ctx.drawImage(e,0,0,l,h),!this._isFrameBlack(this._ctx,l,h)&&(u=await this._detectFaces(this._canvas,this._ctx,l,h),u=u.filter(g=>this._passesQualityFilter(g)),u.length>0&&!e.paused)){await new Promise(g=>setTimeout(g,180));try{this._ctx.drawImage(e,0,0,l,h);let g=await this._detectFaces(this._canvas,this._ctx,l,h),_=g?g.filter(E=>this._passesQualityFilter(E)):[];u=this._mergeTemporalFaces(u,_)}catch{}}}catch(b){return console.warn("[wos:face-engine] canvas capture restricted by CORS/DRM, using scene audio/metadata:",b.message),this._fallbackHeuristic(t,i,s)}if(!u||u.length===0)return this._fallbackHeuristic(t,i,s);u.sort((b,g)=>(g.temporalConfidence||.85)*g.area-(b.temporalConfidence||.85)*b.area);let m=[],p=new Set,f=$(s||i,t),y=new Map(f.map(b=>[b.actor.id,b])),w=u.slice(0,4);for(let b=0;b<w.length;b++){let g=w[b],_=null,E=-1,k=t.slice(0,24);for(let x=0;x<k.length;x++){let C=k[x];if(p.has(C.id))continue;let v=this._getActorSignature(C);if(!v)continue;let A=this._calculateVisualSimilarity(g.signature,v)*.55,P=y.get(C.id);P&&(A+=P.isSpeaker?.45:.28),A+=.03/(x+1),A>E&&(E=A,_=C)}if(_){p.add(_.id);let x=y.get(_.id),C=x?.isSpeaker?"Speaking":"Likely";m.push({..._,isSceneLead:!0,matchType:x?.isSpeaker?"speaking_match":"heuristic_match",matchLabel:C,confidence:E>.82?"mid":"low",faceProminence:g.area/(l*h),faceIndex:b+1})}}return m.length>0?{hasFaces:!0,mode:"heuristic",confidence:m.some(b=>b.matchLabel==="Speaking")?"mid":"low",faceCount:w.length,matches:m,isDrmBlocked:!1}:this._fallbackHeuristic(t,i,s)}async _detectFaces(e,t,i,s){if("FaceDetector"in window)try{let r=await new window.FaceDetector({fastMode:!0,maxDetectedFaces:6}).detect(e);if(r&&r.length>0)return r.map(a=>{let d=a.boundingBox,c=this._sampleFaceSignature(t,d.x,d.y,d.width,d.height);return{x:d.x,y:d.y,width:d.width,height:d.height,area:d.width*d.height,signature:c}})}catch{}return this._scanSkinChromaFaces(t,i,s)}_scanSkinChromaFaces(e,t,i){let r=e.getImageData(0,0,t,i).data,a=[],d=Math.max(30,Math.round(Math.min(t,i)*.1));for(let c=8;c<i-d;c+=16)for(let l=8;l<t-d;l+=16){let h=0,u=0;for(let p=0;p<d;p+=8)for(let f=0;f<d;f+=8){let y=((c+p)*t+(l+f))*4,w=r[y],b=r[y+1],g=r[y+2];this._isSkinPixel(w,b,g)&&h++,u++}if(h/(u||1)>.42){let p=Math.round(d*1.25),f=Math.round(p*1.35);if(!a.some(w=>Math.abs(w.x-l)<p*.65&&Math.abs(w.y-c)<f*.65)){let w=this._sampleFaceSignature(e,l,c,p,f);a.push({x:l,y:c,width:p,height:f,area:p*f,signature:w})}}}return a.slice(0,5)}_passesQualityFilter(e){if(!e||e.width<30||e.height<34)return!1;let t=e.height/(e.width||1);if(t<.95||t>1.8)return!1;if(e.signature){let i=e.signature,s=.299*i.r+.587*i.g+.114*i.b;if(s<8||s>248)return!1}return!0}_mergeTemporalFaces(e,t){let i=[];for(let s of e){let o=s.width>=48&&s.height>=48||s.area>=2300,r=s.width>=36&&s.height>=40||s.area>=1500,a=(t||[]).find(d=>Math.abs(s.x-d.x)<s.width*.55&&Math.abs(s.y-d.y)<s.height*.55);a?i.push({...s,area:Math.max(s.area,a.area),temporalConfidence:1}):o?i.push({...s,temporalConfidence:.94,singleFrameOverride:!0}):r?i.push({...s,temporalConfidence:.88,singleFrameOverride:!0}):i.push({...s,temporalConfidence:.65})}return i}_isSkinPixel(e,t,i){return e>60&&t>40&&i>20&&e>t&&e>i&&Math.abs(e-t)>12&&e-i>12}_sampleRegion(e,t,i,s,o){try{let r=Math.max(0,Math.min(e.canvas.width-2,Math.round(t))),a=Math.max(0,Math.min(e.canvas.height-2,Math.round(i))),d=Math.max(2,Math.min(e.canvas.width-r,Math.round(s))),c=Math.max(2,Math.min(e.canvas.height-a,Math.round(o))),l=e.getImageData(r,a,d,c),h=0,u=0,m=0,f=l.data.length/4>80?16:4,y=0;for(let w=0;w<l.data.length;w+=f)h+=l.data[w],u+=l.data[w+1],m+=l.data[w+2],y++;return{r:h/(y||1),g:u/(y||1),b:m/(y||1)}}catch{return{r:120,g:100,b:90}}}_sampleFaceSignature(e,t,i,s,o){let r=Math.max(0,Math.min(e.canvas.width-4,Math.round(t))),a=Math.max(0,Math.min(e.canvas.height-4,Math.round(i))),d=Math.max(4,Math.min(e.canvas.width-r,Math.round(s))),c=Math.max(4,Math.min(e.canvas.height-a,Math.round(o))),l=Math.max(2,Math.round(c*.25)),h=this._sampleRegion(e,r+d*.2,a,d*.6,l),u=a+Math.round(c*.3),m=Math.max(3,Math.round(c*.45)),p=this._sampleRegion(e,r+d*.25,u,d*.5,m),f=.299*p.r+.587*p.g+.114*p.b,y=c/(d||1);return{r:p.r,g:p.g,b:p.b,hair:h,skin:p,luma:f,aspect:y}}_getActorSignature(e){if(!e)return null;if(this._profileSignatures.has(e.id))return this._profileSignatures.get(e.id);let t={hair:{r:50,g:45,b:40},skin:{r:180,g:140,b:120},aspect:1.35};if(e.profileUrl&&!this._profileLoading.has(e.id)){this._profileLoading.add(e.id);let i=new Image;return i.crossOrigin="anonymous",i.onload=()=>{try{let s=document.createElement("canvas");s.width=48,s.height=64;let o=s.getContext("2d",{willReadFrequently:!0});o.drawImage(i,0,0,48,64);let r=this._sampleRegion(o,12,2,24,14),a=this._sampleRegion(o,12,20,24,26);this._profileSignatures.set(e.id,{hair:r,skin:a,aspect:64/48})}catch{}finally{this._profileLoading.delete(e.id)}},i.onerror=()=>this._profileLoading.delete(e.id),i.src=e.profileUrl,null}return e.profileUrl?t:null}_calculateVisualSimilarity(e,t){if(!e||!t)return .5;let i=Math.hypot((e.hair?.r||50)-(t.hair?.r||50),(e.hair?.g||45)-(t.hair?.g||45),(e.hair?.b||40)-(t.hair?.b||40))/441.67,s=Math.hypot((e.skin?.r||180)-(t.skin?.r||180),(e.skin?.g||140)-(t.skin?.g||140),(e.skin?.b||120)-(t.skin?.b||120))/441.67,o=Math.min(1,Math.abs((e.aspect||1.3)-(t.aspect||1.3))),r=1-(i*.45+s*.45+o*.1);return Math.max(.1,Math.min(1,r))}_isFrameBlack(e,t,i){try{let o=0;for(let r=0;r<36;r++){let a=Math.floor(t*(.15+r%6*.14)),d=Math.floor(i*(.15+Math.floor(r/6)*.14)),c=e.getImageData(a,d,1,1).data;c[0]<12&&c[1]<12&&c[2]<12&&o++}return o/36>.92}catch{return!1}}_fallbackHeuristic(e,t,i=null){let s=$(i||t,e);if(s.length>0){let o=s.slice(0,3).map(r=>({...r.actor,isSceneLead:!0,matchType:"dialogue_match",matchLabel:r.isSpeaker?"Speaking":"In Scene",confidence:r.isSpeaker?"high":"mid"}));return{hasFaces:!1,mode:"dialogue_match",confidence:o.some(r=>r.matchLabel==="Speaking")?"high":"mid",faceCount:o.length,matches:o,isDrmBlocked:!0}}return{hasFaces:!1,mode:"top_billed",confidence:"low",faceCount:0,matches:e.slice(0,3).map(o=>({...o,isSceneLead:!0,matchType:"top_billed",matchLabel:"Top Billed",confidence:"low"})),isDrmBlocked:!1}}};var te={name:"netflix",matches(n){return n==="netflix.com"||n.endsWith(".netflix.com")},detect(){let n=window.location.href,e=window.location.pathname;if(!e.startsWith("/watch/"))return null;let t=e.match(/^\/watch\/(\d+)/),i=t?t[1]:null,s=null,o=null,r=document.title;if(r&&r!=="Netflix"&&(s=r.replace(/\s*\|\s*Netflix\s*$/i,"").trim()),!s){let a=['[data-uia="video-title"]',".video-title",".ellipsize-text",".title-card-container .title-card"];for(let d of a){let c=document.querySelector(d);if(c?.textContent?.trim()){s=c.textContent.trim();break}}}if(!s){let a=Me();a?.name&&(s=a.name,o=a["@type"]==="TVSeries"?"tv":"movie")}return s?{title:s,type:o||null,year:null,platform:"netflix",platformId:i}:null}};function Me(){let n=document.querySelectorAll('script[type="application/ld+json"]');for(let e of n)try{let t=JSON.parse(e.textContent);if(t?.name)return t}catch{}return null}var ie={name:"prime",matches(n){return n==="primevideo.com"||n.endsWith(".primevideo.com")||(n==="amazon.com"||n.endsWith(".amazon.com"))&&window.location.pathname.startsWith("/gp/video")},detect(){let n=window.location.pathname,e=null,t=n.match(/(?:detail|dp)\/([A-Z0-9]{10})/i);t&&(e=t[1]);let i=null,s=null,o=null,r=document.title;if(r&&(i=r.replace(/^Watch\s+/i,"").replace(/\s*[-–|]\s*(Prime Video|Amazon\.com).*$/i,"").trim()),!i){let a=['[data-automation-id="title"]',".av-detail-section h1",'h1[data-testid="title"]',".dv-node-dp-title"];for(let d of a){let c=document.querySelector(d);if(c?.textContent?.trim()){i=c.textContent.trim();break}}}if(!i){let a=Ae();a?.name&&(i=a.name,s=a["@type"]==="TVSeries"?"tv":"movie",a.datePublished&&(o=new Date(a.datePublished).getFullYear()))}if(!i){let a=document.querySelector('meta[property="og:title"]');a?.content&&(i=a.content.replace(/\s*[-–|]\s*(Prime Video|Amazon).*$/i,"").trim())}return i?{title:i,type:s||null,year:o||null,platform:"prime",platformId:e}:null}};function Ae(){let n=document.querySelectorAll('script[type="application/ld+json"]');for(let e of n)try{let t=JSON.parse(e.textContent);if(t?.name)return t}catch{}return null}var ne={name:"hotstar",matches(n){return n==="jiohotstar.com"||n.endsWith(".jiohotstar.com")||n==="hotstar.com"||n.endsWith(".hotstar.com")||n==="jiocinema.com"||n.endsWith(".jiocinema.com")},detect(){let n=window.location.pathname,e=null,t=null,i=null;n.includes("/movies/")||n.includes("/movie/")?t="movie":(n.includes("/shows/")||n.includes("/tv/")||n.includes("/tv-shows/")||n.includes("/series/"))&&(t="tv");let s=['[data-testid="player-title"]','[data-testid="content-title"]','[data-testid="title"]',".shaka-player-title",".player-title",".player-metadata-title",".title-name",".content-title",'h1[class*="title" i]','div[class*="player" i] div[class*="title" i]'];for(let o of s){let a=document.querySelector(o)?.textContent?.trim();if(a&&a.length>1&&!a.toLowerCase().includes("jiohotstar")&&(e=V(a),e))break}if(!e){let o=Ne();if(o?.name){if(e=V(o.name),o["@type"]){let r=o["@type"].toLowerCase();r.includes("movie")||r.includes("film")?t="movie":(r.includes("tv")||r.includes("series")||r.includes("episode"))&&(t="tv")}o.datePublished&&(i=new Date(o.datePublished).getFullYear())}}if(!e){let o=document.querySelector('meta[property="og:title"]')?.content||document.querySelector('meta[name="twitter:title"]')?.content;o&&(e=V(o))}if(!e&&document.title&&(e=V(document.title)),!e||e.length<2){let o=n.match(/(?:\/(?:in|us|ca|gb|my|th|id))?\/(?:movies|movie|shows|tv|tv-shows|watch)\/([a-zA-Z0-9-]+?)(?:\/\d+|$)/i);if(o&&o[1]){let r=o[1].replace(/-\d+$/,"");e=Ie(r)}}return!e||e.length<2?null:{title:e,type:t,year:i,platform:"hotstar",platformId:null}}};function V(n){if(!n||typeof n!="string")return null;let e=n.trim();return e=e.replace(/^(Watch|Stream|Play)\s+/i,""),e=e.replace(/\s*(?:[-–|•:]\s*)?(?:Watch\s+(?:on|in\s+HD\s+on)\s+)?(?:Disney\+?\s*Hotstar|JioHotstar|Hotstar|JioCinema|Disney).*$/i,""),e=e.replace(/\s*(?:in\s+HD|Full\s+HD|Full\s+Movie|All\s+Episodes?|Online(?:\s+Free)?|Free\s+Streaming).*$/i,""),e=e.replace(/\s*(?:Season\s+\d+|Episode\s+\d+|S\d+\s*E\d+).*$/i,""),e=e.replace(/\s*[-–|•:]\s*$/,"").trim(),e.length>=2?e:null}function Ie(n){return n?n.split("-").filter(Boolean).map(e=>e.charAt(0).toUpperCase()+e.slice(1).toLowerCase()).join(" ").trim():null}function Ne(){let n=document.querySelectorAll('script[type="application/ld+json"]');for(let e of n)try{let t=JSON.parse(e.textContent);if(t?.name)return t;if(t?.["@graph"]){let i=t["@graph"].find(s=>s?.name&&(s["@type"]?.includes("Movie")||s["@type"]?.includes("TV")));if(i)return i}}catch{}return null}var Le=["rotten tomatoes","movieclips","warner bros","sony pictures","universal pictures","paramount","a24","marvel","dc","lionsgate","walt disney","searchlight","mgm","20th century","netflix","prime video","hbo","filmspot","kinocheck"],De=["trailer","teaser","movie clip","scene clip","official clip","full movie","sneak peek","featurette","buy or rent","free with ads"],se={name:"youtube",matches(n){return(n==="youtube.com"||n.endsWith(".youtube.com"))&&n!=="music.youtube.com"&&!n.endsWith(".music.youtube.com")},detect(){let n=window.location.pathname;if(!n.startsWith("/watch")&&!n.startsWith("/embed/"))return null;let e=null,t=document.querySelector("h1.ytd-watch-metadata yt-formatted-string")||document.querySelector("h1.title yt-formatted-string")||document.querySelector(".ytp-title-link");if(t?.textContent?.trim()?e=t.textContent.trim():e=(document.title||"").replace(/\s*-\s*YouTube\s*$/i,"").trim(),!e||e.length<2)return null;let s=((document.querySelector("ytd-channel-name yt-formatted-string")||document.querySelector("#channel-name yt-formatted-string")||document.querySelector(".ytd-video-owner-renderer #channel-name"))?.textContent||"").trim().toLowerCase(),o=Array.from(document.querySelectorAll("ytd-badge-supported-renderer, .ytd-badge-supported-renderer")).map(p=>p.textContent||"").join(" ").toLowerCase(),r=o.includes("buy or rent")||o.includes("free with ads")||o.includes("youtube movies"),a=Le.some(p=>s.includes(p)),d=e.toLowerCase(),c=De.some(p=>d.includes(p)),l=r||a||c,h=null,u=e.match(/[\(\[]\s*((?:19|20)\d{2})\s*[\)\]]/);u&&(h=parseInt(u[1],10));let m=e;return m=m.replace(/\s*\|\s*(?:Rotten Tomatoes|Movieclips|FilmSpot|Sony Pictures|Warner Bros|Universal|Paramount|Netflix|HBO).*$/i,""),m=m.replace(/\s*[\(\[]?\s*(?:Official\s+)?(?:Final\s+|Main\s+|Teaser\s+|Extended\s+)?(?:Trailer|Teaser|Sneak\s+Peek|Featurette|Promo|Clip|Scene|Movie\s+Clip|Preview|B-Roll)(?:\s*#?\d+)?\s*[\)\]]?/gi,"").replace(/\s*[\(\[]?\s*(?:4K|HD|1080p|720p|Ultra\s*HD|Remastered|IMAX|Dolby)\s*[\)\]]?/gi,"").replace(/\s*[\(\[]?\s*(?:Full\s+Movie|Complete\s+Film|Hindi\s+Dubbed|Dual\s+Audio)\s*[\)\]]?/gi,"").replace(/\s*[\(\[]\s*(?:19|20)\d{2}\s*[\)\]]/g,"").replace(/\s*-\s*Movie\s*(?:HD|4K)?/gi,"").replace(/^[\s"'\-:–—]+|[\s"'\-:–—]+$/g,"").trim(),m.length<2&&(m=e),console.log(`[wos:youtube] Raw: "${e}" \u2192 Cleaned: "${m}" (isMovieContent: ${l})`),{title:m,type:"movie",year:h,platform:"youtube",isNonMovieContent:!l}}};var oe={name:"generic",matches(){return!0},detect(){let n=null,e=null,t=null,i=null,s=null,o=document.querySelectorAll('script[type="application/ld+json"]');for(let c of o)try{let l=JSON.parse(c.textContent),h=Array.isArray(l)?l[0]:l["@graph"]?l["@graph"][0]:l;if(h?.name&&(h["@type"]?.includes?.("Movie")||h["@type"]?.includes?.("TV")||h["@type"]?.includes?.("Video"))){n=h.name,e=h["@type"]?.includes?.("TV")?"tv":"movie",h.datePublished&&(t=new Date(h.datePublished).getFullYear());break}}catch{}if(!n){let c=document.querySelector('meta[property="og:title"], meta[name="twitter:title"], meta[name="title"], meta[itemprop="name"]');c?.content&&c.content.trim().length>1&&(n=c.content.trim())}if(!e){let c=document.querySelector('meta[property="og:type"]')?.content?.toLowerCase()||"";c.includes("movie")||c.includes("film")?e="movie":(c.includes("tv")||c.includes("series")||c.includes("episode"))&&(e="tv")}if(!n){let c=T();if(c){let l=c.closest('.player, #player, .video-player, #video-player, .jwplayer, .video-js, main, article, section, [role="main"]');if(l){let h=l.querySelector("h1, h2, .title, .video-title, .entry-title");h&&h.textContent.trim().length>2&&(n=h.textContent.trim())}}}if(!n){let c=document.querySelector("h1.entry-title, h1.movie-title, .post-title h1, h1.title, h1");c&&c.textContent.trim().length>2&&(n=c.textContent.trim())}if(n||(n=document.title?document.title.trim():null),!n)return null;let r=n;if(r=r.replace(/\.(mp4|mkv|avi|mov|wmv|flv|webm|m4v)\b/gi,""),!t){let c=r.match(/[\(\[\b\s]((?:19|20)\d{2})[\)\]\b\s]/);c&&(t=parseInt(c[1],10))}let a=r.match(/(?:S(?:eason\s*)?(\d+)[.\s_-]*E(?:pisode\s*)?(\d+)|Season\s*(\d+).*?Episode\s*(\d+))/i);a&&(e="tv",i=parseInt(a[1]||a[3],10),s=parseInt(a[2]||a[4],10));try{let c=window.location.hostname.replace(/^www\./i,""),l=c.split(".")[0];l&&l.length>2&&(r=r.replace(new RegExp(`\\s*[-\u2013|:]?\\s*(?:on\\s+)?(?:${c}|${l})\\b.*$`,"i")).replace(new RegExp(`\\s+on\\s+${l}\\b.*$`,"i")))}catch{}r=r.replace(/^(?:Watch\s+|Watch\s+Online\s+|Stream\s+|Streaming\s+|Download\s+)+/i,""),r=r.replace(/\s*[-–|:]\s*(?:on\s+)?(?:Cinejoy|123movies|Gomovies|Fmovies|Soap2day|Bflix|Lookmovie|Sflix|Filmyzilla|Moviesda|Vegamovies|Katmoviehd|Todaypk).*$/i,"").replace(/\s+on\s+[A-Za-z0-9\-\.]+(?:\.(?:pk|to|is|ru|cx|com|net|org|cc|gd))?\s*$/i,""),r=r.replace(/\s*[-–|:]\s*(Watch|Stream|Play|Online|Free|Full|HD).*$/i,"").replace(/\s*[-–|]\s*(Disney\+?|Hulu|HBO|Peacock|YouTube|Crunchyroll).*$/i,"").replace(/\s*[\(\[]?\s*(?:Full\s+Movie|Full\s+Episode|Watch\s+Online|Free\s+Online|Online\s+Free|Free\s+HD|Hindi\s+Dubbed|Dual\s+Audio|English\s+Subbed|HD\s*Rip|Web-?DL|WebRip|BluRay|BRRip|BDRip|DVDRip|1080p|720p|480p|4K|2160p|UHD|HDR|HDRip|CAMRip|HQ|x264|x265|HEVC|AAC)\s*[\)\]]?/gi,"").replace(/[\(\[]\s*(?:19|20)\d{2}\s*[\)\]]/g,"").replace(/(?:S\d+E\d+|Season\s*\d+|Episode\s*\d+).*$/i,"").replace(/^[\s"'\-:–—]+|[\s"'\-:–—]+$/g,"").trim(),(!r||r.length<2)&&(r=n),console.log(`[wos:generic] Raw: "${n}" \u2192 Cleaned: "${r}" (year: ${t||"none"}, type: ${e||"unknown"})`);let d=/(^|\.)((music\.youtube\.com)|(open\.spotify\.com)|(music\.apple\.com)|(soundcloud\.com)|(tidal\.com)|(deezer\.com))$/i.test(window.location.hostname);return{title:r,type:e,year:t,season:i,episode:s,platform:"generic",platformId:null,isNonMovieContent:d}}};var Re=[te,ie,ne,se,oe];function re(){let n=window.location.hostname;for(let e of Re)if(e.matches(n))try{let t=e.detect();if(t?.title)return console.log(`[wos] title detected via ${e.name}:`,t),t}catch(t){console.warn(`[wos] ${e.name} detector error:`,t)}return null}if(!window.__wosInjected){let s=function(){n.show(),i.setOverlayOpen(!0),chrome.runtime.sendMessage({type:S.REQUEST_IDENTIFY})},o=function(){n.hide(),i.setOverlayOpen(!1),chrome.runtime.sendMessage({type:S.HIDE_OVERLAY})},a=function(){let l=Date.now();l-r<250||(r=l,n.isOpen()?o():s())};window.__wosInjected=!0;let n=new O;n.mount();let e=new z,t=null,i=new B(()=>a());i.mount(),n.onHide=()=>i.setOverlayOpen(!1),n.onRescan=async()=>{if(!(!n._fullCast||n._fullCast.length===0)){n.setLoading(n._title||"Scanning shot\u2026");try{let l=R(),h=I(),u=[],m=null;l&&(m=await e.analyzeFrame(l,n._fullCast,h?.subtitleCue,h?.recentDialogue,n._indexTitleKey||n._title),m&&m.matches&&m.matches.length>0&&(u=m.matches)),u.length===0&&(u=n._fullCast.slice(0,3).map(p=>({...p,isSceneLead:!0,matchType:"top_billed",matchLabel:"Top Billed",confidence:"low"}))),n.setResults({title:n._title,titleKey:n._indexTitleKey,matches:u,mode:m?.mode||"top_billed",confidence:m?.confidence||"low",isDrmBlocked:!!m?.isDrmBlocked,faceCount:m?.faceCount||0,fullCast:n._fullCast,season:n._season,episode:n._episode,videoInfo:h})}catch(l){console.warn("[wos] re-scan error:",l),n.setResults({title:n._title,matches:n._fullCast.slice(0,3).map(h=>({...h,isSceneLead:!0,matchType:"top_billed",matchLabel:"Top Billed",confidence:"low"})),mode:"top_billed",confidence:"low",fullCast:n._fullCast})}}};let r=0;setInterval(()=>{if(n.isOpen()){let l=I();l&&n.updateVideoTime(l)}},1e3);let d=null;document.addEventListener("seeked",l=>{l.target&&l.target.tagName==="VIDEO"&&(clearTimeout(d),d=setTimeout(()=>{n.isOpen()&&n.onSeek(l.target.currentTime)},500))},!0),document.addEventListener("pause",async l=>{if(l.target&&l.target.tagName==="VIDEO")try{let{wosAutoPause:h=!1}=await chrome.storage.local.get("wosAutoPause");if(h&&!n.isOpen()){let u=l.target;(!u.duration||u.duration>25)&&a()}}catch{}},!0),window.addEventListener("keydown",l=>{if(l.key==="Escape"&&n.isOpen()&&n.shadow?.activeElement){l.preventDefault(),o();return}let h=l.code==="KeyW"||l.key&&l.key.toLowerCase()==="w",u=l.altKey&&h&&!l.ctrlKey&&!l.metaKey,m=l.metaKey&&l.shiftKey&&h;(u||m)&&(l.preventDefault(),l.stopPropagation(),a())},!0),chrome.runtime.onMessage.addListener((l,h,u)=>{switch(l.type){case S.PING:u({ok:!0});break;case S.GET_TITLE:{let m=re()||{},p=m.title||null;p&&p!==t&&(Z(),t=p);let f=ee(),y=I();u({title:m.title||null,type:m.type||null,year:m.year||null,platform:m.platform||null,isNonMovieContent:!!m.isNonMovieContent,season:f.season||null,episode:f.episode||null,videoInfo:y});break}case S.SHOW_OVERLAY:n.show(),i.setOverlayOpen(!0),u({ok:!0});break;case S.HIDE_OVERLAY:n.hide(),i.setOverlayOpen(!1),u({ok:!0});break;case S.UPDATE_RESULTS:return l.error?(n.setError(n._friendlyError?.(l.error)||l.error),u({ok:!0})):(async()=>{let m=R(),p=l.fullCast||[],f=I(),y=f?.recentDialogue||l.videoInfo?.recentDialogue,w=f?.subtitleCue||l.videoInfo?.subtitleCue;if(m&&p.length>0&&!l.needsManualSearch)try{let b=await e.analyzeFrame(m,p,w,y,l.titleKey||n._indexTitleKey||l.title||n._title);b&&b.matches&&b.matches.length>0&&(l.matches=b.matches,l.mode=b.mode,l.confidence=b.confidence,l.isDrmBlocked=!!b.isDrmBlocked,l.faceCount=b.faceCount||0)}catch(b){console.warn("[wos] face detection error, fallback to leads:",b)}(!l.matches||l.matches.length===0)&&p.length>0&&(l.matches=p.slice(0,3).map(b=>({...b,isSceneLead:!0,matchType:"top_billed",matchLabel:"Top Billed",confidence:"low"})),l.mode="top_billed",l.confidence="low"),n.setResults(l),u({ok:!0})})(),!0;case S.CAST_INDEXED:{let m=n._indexTitleKey||String(n._title||"").toLowerCase().replace(/[^a-z0-9]+/g,"-");if(l.titleKey&&m&&l.titleKey!==m){u({ok:!0,ignored:!0});break}console.log(`[wos] Cast indexing complete (${l.indexed} actors). Re-scanning active frame...`),n.isOpen()&&n._fullCast&&n._fullCast.length>0&&(async()=>{let p=R();if(!p)return;let f=I(),y=await e.analyzeFrame(p,n._fullCast,f?.subtitleCue,f?.recentDialogue,n._indexTitleKey||n._title);y?.matches&&y.matches.length>0&&y.mode==="face_detected"&&(console.log("[wos] Updating overlay with newly indexed face matches:",y.matches.map(w=>w.name)),n.setResults({title:n._title,titleKey:n._indexTitleKey,matches:y.matches,mode:y.mode,confidence:y.confidence,fullCast:n._fullCast,season:n._season,episode:n._episode,videoInfo:f}))})(),u({ok:!0});break}default:break}return!0});let c=!1;setInterval(async()=>{if(!n.isOpen()||n.currentView!=="onscreen"||c)return;let l=R();if(!(!l||l.tagName==="VIDEO"&&l.paused||!n._fullCast||n._fullCast.length===0)){c=!0;try{let h=I(),u=await e.analyzeFrame(l,n._fullCast,h?.subtitleCue,h?.recentDialogue,n._indexTitleKey||n._title);if(u?.matches&&u.matches.length>0&&u.mode==="face_detected"){let m=(n._matches||[]).map(f=>f.id).sort().join(","),p=u.matches.map(f=>f.id).sort().join(",");m!==p&&(console.log("[wos] Scene change detected! Updating on-screen actors:",u.matches.map(f=>f.name)),n.setResults({title:n._title,titleKey:n._indexTitleKey,matches:u.matches,mode:u.mode,confidence:u.confidence,isDrmBlocked:!!u.isDrmBlocked,faceCount:u.faceCount||0,fullCast:n._fullCast,season:n._season,episode:n._episode,videoInfo:h}))}}catch(h){console.warn("[wos] Scene sync scan error:",h)}finally{c=!1}}},4e3)}})();
