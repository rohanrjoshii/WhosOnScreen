/**
 * WhosOnScreen – Title Detector: Netflix
 *
 * Extracts the current title from Netflix pages.
 * Netflix URLs follow the pattern: netflix.com/watch/{videoId}
 * The page title is typically: "Title | Netflix"
 */

export const netflixDetector = {
  name: 'netflix',

  matches(hostname) {
    return hostname === 'netflix.com' || hostname.endsWith('.netflix.com');
  },

  detect() {
    const url = window.location.href;
    const pathname = window.location.pathname;

    // Only detect on /watch/ pages (actual playback)
    if (!pathname.startsWith('/watch/')) {
      return null;
    }

    // Extract Netflix video ID from URL
    const videoIdMatch = pathname.match(/^\/watch\/(\d+)/);
    const videoId = videoIdMatch ? videoIdMatch[1] : null;

    // Try to get the title from the page
    let title = null;
    let type = null;

    // Method 1: Active Netflix video player title element (check before document.title during /watch playback)
    let season = null;
    let episode = null;
    const selectors = [
      '[data-uia="video-title"]',
      '.video-title',
      '.ellipsize-text',
      '.title-card-container .title-card',
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (!el?.textContent?.trim()) continue;
      // Netflix often renders <h4>Show</h4><span>S1:E1</span><span>Episode</span>
      const primaryHeading = el.querySelector?.('h4, h1, .title')?.textContent?.trim();
      const firstSpan = !primaryHeading ? el.querySelector?.('span')?.textContent?.trim() : null;
      const fullText = el.textContent.trim();
      const seMatch = fullText.match(/S(\d{1,2})\s*[:\-–.]?\s*E(\d{1,3})/i);
      if (seMatch) {
        season = parseInt(seMatch[1], 10);
        episode = parseInt(seMatch[2], 10);
        type = 'tv';
      }
      title = (primaryHeading || firstSpan || fullText)
        .replace(/S\d{1,2}\s*[:\-–.]?\s*E\d{1,3}.*$/i, '')
        .trim();
      if (title) break;
    }

    // Method 2: Page <title> tag — usually "Title | Netflix" or "Watch Title | Netflix"
    if (!title) {
      const pageTitle = document.title;
      if (pageTitle && !/^(?:Home\s*-\s*)?Netflix$/i.test(pageTitle.trim())) {
        title = pageTitle
          .replace(/^Watch\s+/i, '')
          .replace(/\s*\|\s*Netflix\s*$/i, '')
          .trim();
      }
    }

    // Method 3: Look for JSON-LD structured data
    if (!title) {
      const jsonLd = extractJsonLd();
      if (jsonLd?.name) {
        title = jsonLd.name;
        type = jsonLd['@type'] === 'TVSeries' ? 'tv' : 'movie';
      }
    }

    if (!title) return null;

    if (!season && /\b(?:Season|Part)\s+\d+\b/i.test(title)) {
      const sm = title.match(/\b(?:Season|Part)\s+(\d+)\b/i);
      if (sm) season = parseInt(sm[1], 10);
      type = 'tv';
    }
    title = title
      .replace(/\s*[:\-–|]\s*(?:Season|Part|Volume)\s+\d+.*$/i, '')
      .trim();

    return {
      title,
      type: type || null,
      year: null,
      season,
      episode,
      platform: 'netflix',
      platformId: videoId,
    };
  },
};

function extractJsonLd() {
  const scripts = document.querySelectorAll('script[type="application/ld+json"]');
  for (const script of scripts) {
    try {
      const data = JSON.parse(script.textContent);
      if (data?.name) return data;
    } catch {
      // Invalid JSON — skip
    }
  }
  return null;
}
