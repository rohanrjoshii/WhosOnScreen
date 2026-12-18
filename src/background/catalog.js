// Keyless fallback. Send only a normalized title or a catalog identifier.
async function request(path) {
  const res = await fetch('https://api.imdbapi.dev' + path, {
    credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(4500),
  });
  if (!res.ok) throw new Error('Cast service returned ' + res.status);
  return res.json();
}

function image(person, width) {
  const url = person?.primaryImage?.url;
  if (!/^https:\/\/m\.media-amazon\.com\/images\/M\//i.test(url)) return null;
  return url.replace(/(?:\._V1_[^.]*)?\.jpg$/i, '._V1_UX' + width + '_.jpg');
}

function normalize(text) {
  return String(text || '').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

export async function lookupCast(title, year, type) {
  const data = await request('/search/titles?query=' + encodeURIComponent(title) + '&limit=10');
  const key = normalize(title);
  const match = (data.titles || []).filter(item =>
    /^tt\d+$/.test(item.id) && !/episode|short|video_game/i.test(item.type) &&
    [item.primaryTitle, item.originalTitle].some(t => t && normalize(t) === key));
  const score = item => (year && item.startYear === year ? 10 : 0) +
    (type && (type === 'tv') === /tv.*series/i.test(item.type) ? 2 : 0);
  const result = match.sort((a, b) => score(b) - score(a))[0];
  if (!result) return null;
  const { credits = [] } = await request('/titles/' + result.id + '/credits?pageSize=50');
  const cast = [];
  const ids = new Set();
  for (const { name, characters, category } of credits) {
    if (!/^nm\d+$/.test(name?.id) || !name.displayName || ids.has(name.id)) continue;
    if (!/^(?:actor|actress|cast)$/i.test(category) && !characters?.length) continue;
    ids.add(name.id);
    // Keep the existing numeric embedding cache compatible without collisions
    // with positive TMDB identifiers.
    cast.push({
      id: -Number(name.id.slice(2)), imdbId: name.id, name: name.displayName,
      character: characters?.join(' / ') || '',
      profileUrl: image(name, 240), profileUrlLarge: image(name, 480),
    });
    if (cast.length >= 35) break;
  }
  return cast.length ? {
    id: result.id, title: result.primaryTitle || title, type: /tv.*series/i.test(result.type) ? 'tv' : 'movie', cast,
  } : null;
}

export async function lookupPerson(personId) {
  const id = 'nm' + String(-personId).padStart(7, '0');
  const data = await request('/names/' + id);
  const date = d => d?.year && d.month && d.day ?
    [d.year, String(d.month).padStart(2, '0'), String(d.day).padStart(2, '0')].join('-') : null;
  return {
    id: personId, imdbId: id, name: data.displayName, biography: data.biography || '',
    birthday: date(data.birthDate), deathday: date(data.deathDate), placeOfBirth: data.birthLocation,
    profileUrl: image(data, 240), profileUrlLarge: image(data, 480),
  };
}
