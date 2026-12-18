// Keep provider-specific branding out of catalog queries.
const placeholder = /^(?:(?:disney\+?\s*)?(?:jio)?hotstar|jiocinema|netflix|amazon prime video|prime video|disney\+?|youtube|home|play|pause|watch(?: now)?|player|video(?: player)?|movie|untitled|full ?screen|loading[.…]*|subtitles?|skip intro|next episode|advertisement)$/i;

export function parseTitle(value) {
  if (typeof value !== 'string' || value.length > 300) return null;
  let title = value.normalize('NFKC').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
  if (!title || /https?:\/\/|@|[<>]/.test(title) || (/^[\d: /.-]+$/.test(title) && !/^\d{4}$/.test(title))) return null;
  if (/\.(?:mkv|mp4|m4v|webm|avi|mov)$/i.test(title)) {
    title = title.replace(/\.[^.]+$/, '').replace(/[._]+/g, ' ');
  }
  title = title.replace(/^(?:Prime Video|Netflix|Disney\+?|JioHotstar)\s*[:|–-]\s*/i, '')
    .replace(/^(?:watch|stream|playing|now playing)\s*[:–-]?\s+/i, '')
    .replace(/\s+(?:[-–—|•:]\s*)?(?:watch\s+)?(?:on\s+)?(?:Disney\+?(?:\s+Hotstar)?|JioHotstar|Hotstar|JioCinema|Prime Video|Netflix|YouTube)(?:\s.*)?$/i, '')
    .replace(/\s+(?:full movie|full episodes?|all episodes?|online(?: free)?|in hd|(?:480|720|1080|2160)p|web[- ]?dl|bluray)\b.*$/i, '')
    .trim();
  const episode = title.match(/\bS(?:eason)?\s*(\d+)\s*[.:|•–_-]?\s*E(?:p(?:isode)?)?\s*(\d+)\b/i);
  const year = title.match(/.+(?:\s|\(|\[)((?:19|20)\d{2})[)\]]?(?:\s|$)/);
  if (episode) title = title.slice(0, episode.index);
  title = title.replace(/\s+[\[(]?(?:19|20)\d{2}[\])]?\s*$/, '')
    .replace(/\s*(?:[-:|–•]\s*)?season\s+\d+.*$/i, '').replace(/[\s|•:–—-]+$/, '');
  if (title.length < 2 || title.length > 150 || placeholder.test(title)) return null;
  const avengers = /^marvel'?s?\s*:?\s*the avengers$/i.test(title);
  return {
    title: avengers ? 'The Avengers' : title,
    year: avengers ? 2012 : Number(year?.[1]) || null,
    type: avengers ? 'movie' : episode ? 'tv' : null,
    season: Number(episode?.[1]) || null,
    episode: Number(episode?.[2]) || null,
  };
}

export function titleSignature(info) {
  return [info.title?.toLowerCase(), info.year, info.season, info.episode].join('|');
}
