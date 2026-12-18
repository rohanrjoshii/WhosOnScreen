/**
 * WhosOnScreen – Title Detector: Amazon Prime Video
 *
 * Extracts the current title from Prime Video pages.
 * URL patterns:
 *   - primevideo.com/detail/{ASIN}/...
 *   - primevideo.com/dp/{ASIN}
 *   - amazon.com/gp/video/detail/{ASIN}/...
 */

export const primeDetector = {
  name: 'prime',

  matches(hostname) {
    if (hostname === 'primevideo.com' || hostname.endsWith('.primevideo.com')) {
      return true;
    }
    const isAmazonRetail = /(^|\.)amazon\.(?:com|in|co\.uk|de|fr|it|es|co\.jp|ca|com\.au|nl|sg|se|pl|com\.br|com\.mx)$/i.test(
      hostname
    );
    return isAmazonRetail && (
      window.location.pathname.startsWith('/gp/video') ||
      Boolean(document.querySelector('.atvwebplayersdk-title-text, [data-automation-id="title"]'))
    );
  },

  detect() {
    const pathname = window.location.pathname;

    // Extract ASIN from URL
    let asin = null;
    const asinMatch = pathname.match(/(?:detail|dp)\/([A-Z0-9]{10})/i);
    if (asinMatch) {
      asin = asinMatch[1];
    }

    let rawTitle = null;
    let type = null;
    let year = null;

    // Method 1: Active player / DOM title selectors (freshest during playback & SPA navigation)
    const selectors = [
      '.atvwebplayersdk-title-text',
      '[data-automation-id="title"]',
      '.av-detail-section h1',
      'h1[data-testid="title"]',
      '.dv-node-dp-title',
    ];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el?.textContent?.trim()) {
        rawTitle = el.textContent.trim();
        break;
      }
    }

    // Method 2: Page title — usually "Watch Title | Prime Video" or "Prime Video: Title"
    if (!rawTitle && document.title) {
      rawTitle = document.title;
    }

    // Method 3: JSON-LD
    if (!rawTitle) {
      const jsonLd = extractJsonLd();
      if (jsonLd?.name) {
        rawTitle = jsonLd.name;
        type = jsonLd['@type'] === 'TVSeries' ? 'tv' : 'movie';
        if (jsonLd.datePublished) {
          year = new Date(jsonLd.datePublished).getFullYear();
        }
      }
    }

    // Method 4: Meta tags
    if (!rawTitle) {
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle?.content) {
        rawTitle = ogTitle.content;
      }
    }

    if (!rawTitle) return null;

    const seMatch = rawTitle.match(/\bS(?:eason)?\s*(\d{1,2})[\s.\-_:x]*E(?:pisode|p)?\s*(\d{1,3})\b/i);
    const seasonMatch = rawTitle.match(/\bSeason\s*(\d{1,2})\b/i);
    const episodeMatch = rawTitle.match(/\b(?:Episode|Ep\.?)\s*(\d{1,3})\b/i);
    const season = seMatch ? parseInt(seMatch[1], 10) : seasonMatch ? parseInt(seasonMatch[1], 10) : null;
    const episode = seMatch ? parseInt(seMatch[2], 10) : episodeMatch ? parseInt(episodeMatch[1], 10) : null;
    if (season || episode || /\bSeason\b/i.test(rawTitle)) {
      type = 'tv';
    }

    const title = rawTitle
      .replace(/^Watch\s+/i, '')
      .replace(/^Prime Video\s*:\s*/i, '')
      .replace(/\s*[-–|]\s*(?:Prime Video|Amazon(?:\.[a-z.]+)?).*$/i, '')
      .replace(/\s*[-–|:]\s*(?:Season\s*\d+|S\d+\s*E\d+|Episode\s*\d+).*$/i, '')
      .replace(/\s*\bSeason\s*\d+\b.*$/i, '')
      .replace(/[\(\[]\s*((?:19|20)\d{2})\s*[\)\]]/, (_, y) => {
        if (!year) year = parseInt(y, 10);
        return '';
      })
      .trim();

    if (!title || /^Prime Video$/i.test(title)) return null;

    return {
      title,
      type: type || null,
      year: year || null,
      season,
      episode,
      platform: 'prime',
      platformId: asin,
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
