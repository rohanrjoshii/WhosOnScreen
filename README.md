# WhosOnScreen 🎬

> **See the cast as you watch, with local face matching on readable video.**

[![Chrome MV3](https://img.shields.io/badge/Chrome-Manifest%20V3-blue?style=flat-square&logo=googlechrome)](https://developer.chrome.com/docs/extensions/mv3/intro/)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald?style=flat-square)](LICENSE)
[![Version](https://img.shields.io/badge/Version-0.3.1-purple?style=flat-square)](manifest.json)
[![Chrome 120+](https://img.shields.io/badge/Chrome-120%2B-orange?style=flat-square)](https://www.google.com/chrome/)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](https://github.com/rohanrjoshii/WhosOnScreen/pulls)

**WhosOnScreen** is a lightweight Chrome (MV3) extension that brings **X-Ray-style actor identification** to **Netflix, JioHotstar, Prime Video, YouTube, and other HTML5 players**.

Start a movie or series. When WhosOnScreen can resolve the title, the cast opens automatically without taking keyboard focus. Press `Alt+W` / `⌥W` or click **Cast** to toggle the panel. The compact **Scene** panel shows the source of each result. Switch to **Full cast** to search by actor or character, then select a profile to see biographies, credits, and IMDb or TMDB links.

---

## Table of contents

- [Demo](#-demo)
- [Features](#-features)
- [How it works](#-how-it-works)
- [Project structure](#-project-structure)
- [Getting started](#-getting-started)
- [Settings](#-settings)
- [Privacy](#-privacy)
- [Scripts](#-scripts)
- [What's new in v0.3.1](#-whats-new-in-v031)
- [Limitations](#-limitations--drm-notes)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎥 Demo

Try a player showing **Marvel’s The Avengers**. The title resolves to **The Avengers (2012)**. The panel can show the main cast while face matching starts. An untouched panel minimizes after 8.5 seconds of playback. Pause or click the compact strip to expand it. Open **Full cast**, filter by character, select a profile and press `Esc` to return to the filtered list. Face matching requires a readable video frame and usable cast headshots.

---

## ✨ Features

- The floating **Cast** button appears on video players at least 280 × 150 pixels and fades after inactivity.
- **Scene** shows face matches, possible matches, dialogue clues or top-billed cast. “Top billed” describes billing order and gives no evidence that an actor is visible.
- Use the refresh button to rescan a frame. Open the sliders button for settings, including optional opening when you pause.
- The panel supports keyboard navigation and reduced motion. With focus inside the panel, `Esc` dismisses title search, steps back from a profile or full cast, then closes the panel.
- When lead headshots are ready, matching can start while the remaining cast is indexed. Concurrent title lookups share a request. Pause and seek events supersede stale scans.

### 🧠 On-device face pipeline
- **SCRFD-500M** detection (boxes + 5-point landmarks) → **ArcFace** 112×112 alignment → **512-d embeddings**
- Runs in an isolated **offscreen document** on the **WASM** backend (no GPU required)
- Cast index is keyed by **title + TMDB media/episode**, cached in **IndexedDB (14-day TTL)**
- Frames travel as bounded **384×216 JPEG data URLs** (JSON-safe for MV3 messaging)
- Duplicate broadcasts are de-duplicated; stale title indexes are rejected

### 🎵 Music in the scene

“What song is this?” requests a short tab audio sample and sends an audio fingerprint to AcoustID. The extension can also display music metadata supplied by the player. Results are cached per origin, title and timestamp.

---

## 🧭 How it works

```mermaid
flowchart LR
    V[Video frame<br/>≤ 384×216 JPEG] --> D[SCRFD-500M<br/>detect + landmarks]
    D --> A[ArcFace align<br/>112×112 + embed 512-d]
    A --> M{Match cast index<br/>title + episode key}
    M -- high --> H[Face matches]
    M -- weak --> L[Possible match<br/>verify + rescan]
    D -- no frame / DRM --> S[Dialogue captions<br/>Speaking / In Scene]
    S -- none --> T[Top Billed<br/>honest fallback]
```

1. **Content script** detects the title (Netflix / Prime / Hotstar / YouTube / generic), watches the active player, and samples captions.
2. **Service worker** looks up the cast via TMDB or the keyless catalog, triggers offscreen cast indexing, and keeps per-tab pipeline state.
3. **Offscreen document** runs ONNX detection + embeddings and matches against the indexed cast.
4. **Overlay** renders the tier, status note, cast cards, music section, and detail views.

---

## 🗂 Project structure

```
manifest.json               # MV3 manifest (Chrome 120+, WASM CSP)
src/
  background/               # service worker, TMDB client, 2-tier cache
  content/                  # overlay UI, face engine, trackers, title detectors
    title-detectors/        # netflix / prime / hotstar / youtube / generic
  offscreen/                # SCRFD + ArcFace + cast index + audio ID
  options/                  # settings page (TMDB / AudD / auto-pause)
  shared/                   # messages, dialogue matcher, music cache
scripts/
  build.js                  # esbuild → dist/ (fails loudly if models missing)
  download-models.sh        # pinned + SHA-256-verified model fetch
  check.js / test.js        # syntax check + pure-logic smoke tests
dist/                       # built extension (load this in Chrome)
icons/  models/             # models/ is local-only, never committed
```

---

## 📥 Getting started

```bash
git clone https://github.com/rohanrjoshii/WhosOnScreen.git
cd WhosOnScreen
npm install
npm run download-models   # pinned revisions + SHA-256 check (~15 MB, local only)
npm run build             # outputs production bundle to dist/
```

Optional sanity checks:

```bash
npm run check   # syntax-check all source files
npm test        # matcher, caching, frame capture and panel tests
```

Load in Chrome:

1. Open `chrome://extensions` → enable **Developer mode**
2. **Load unpacked** → select the `dist/` folder
3. Refresh existing player tabs and start a movie. Use `Alt+W` / `⌥W` to open the panel manually.

> `dist/` JS/HTML is committed for easy loading; large binaries (`*.wasm`, `*.mjs`, `models/`) are intentionally git-ignored and regenerated by `npm run build`.

---

## ⚙️ Settings

Use the sliders button in the panel header or open **Details → Extension options** at `chrome://extensions`.

| Setting | Purpose |
| :--- | :--- |
| **TMDB API token** | Full catalog search + bios/filmography (v4 Read Access Token recommended; legacy key also works) |
| **Show cast on playback** | Automatically look up titles and show cast on supported pages (enabled by default) |
| **Open on pause** | Open the panel when you pause a long video |
| **Clear cached data** | Purges metadata + music + face-embedding caches |

---

## 🔒 Privacy

- Video frames and face embeddings stay on your device. The extension fetches cast portraits from image providers.
- With automatic lookup enabled, identified titles are sent to TMDB if configured. If that lookup is unavailable or empty, the extension can send the title and catalog identifiers to `api.imdbapi.dev`. Disable **Show cast on playback** and **Open on pause** to use manual activation only.
- **Opt-in audio**: tab audio is captured only after you press “What song is this?”, and a fingerprint is sent to AcoustID.
- **No analytics**: no tracking, no remote logging.
- **Keys stay local**: tokens live in `chrome.storage.local` and can be wiped from Settings.

---

## 🧰 Scripts

| Command | What it does |
| :--- | :--- |
| `npm run build` | Production build → `dist/` (requires models + ORT assets) |
| `npm run dev` | Watch mode rebuild |
| `npm run download-models` | Fetch pinned ONNX models with checksum verification |
| `npm run check` | Node syntax check |
| `npm test` | Matcher, cache, player, frame and overlay regression tests |

---

## 🆕 What's new in v0.3.1

- Automatic playback and title-change detection, including player labels, structured data and supported embeds
- Cast lookup without a TMDB token, plus a compact scene view with separate labels for confirmed, possible and top-billed results
- Hardened ONNX path: JSON-safe JPEG transport, WASM CSP, Chrome 120+ baseline
- IndexedDB cast cache + title/media/episode index keys + stale-index guards
- Duplicate-inference suppression across content ↔ worker ↔ offscreen
- Real Settings page (TMDB / open on pause / clear cache)
- Accessibility: focus trap, ARIA live status, keyboard cards, reduced-motion
- Music fixes: MediaSession gating, timeouts, no echo loopback
- Build diet: ships only the WASM runtime it uses (~73 MB → ~29 MB unpacked)
- Docs + `check`/`test` scripts for contributors

---

## ⚠️ Limitations & DRM notes

- **Widevine/DRM**: encrypted players can block canvas pixel reads → the UI says so and falls back to dialogue/top-billed leads.
- **Angles/lighting**: extreme profile, silhouette, and heavy occlusion may not register as frontal faces.
- Titles come from player and page metadata. Hidden titles, opaque embeds and missing catalog entries can require manual search. This extension does not identify unlabeled footage from pixels alone.
- Catalog coverage, network access and headshot availability affect results. Limited built-in cast lists can still work offline. A cast list alone cannot identify who appears in a shot.
- **Models**: review upstream model licenses before redistribution.

---

## 🤝 Contributing

PRs welcome! Quick loop:

```bash
npm install
npm run download-models
npm run check && npm test
npm run build
```

Please keep PRs focused, update `README` when behavior changes, and avoid committing `models/`, `*.wasm`, or `node_modules/`.

---

## 📄 License

Distributed under the MIT License. See [LICENSE](LICENSE) for more information.
