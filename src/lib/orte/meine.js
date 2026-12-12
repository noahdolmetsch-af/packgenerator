/**
 * «Meine Einkehr-Orte» (Noah 07.12.2026 «2.2», 11.12.2026 «Ja, beide bauen»): what a person thought of a place for a stop, kept once
 * and shown wherever the place comes up again (the tour page, «Wo willst du einkehren?»). A thumb (up = good, down = not again) and one line of note.
 * Kept in the settings row «meine-einkehr» = { places: { <place id>: { name, kind, thumb, note, at } } }; it travels with the backup like any setting.
 * Pure parts (tests/meine-einkehr.test.js); the keeping goes through the settings table.
 */
export const MINE_KEY = 'meine-einkehr';
export const NOTE_MAX = 140;

/** The kept ratings of the stored value: an object by place id, only well-formed entries. */
export function meineOf(value) {
  const src = value && typeof value === 'object' && value.places && typeof value.places === 'object' ? value.places : {};
  const out = {};
  for (const [id, r] of Object.entries(src)) {
    if (!r || typeof r !== 'object') continue;
    const thumb = r.thumb === 'up' || r.thumb === 'down' ? r.thumb : null;
    const note = typeof r.note === 'string' ? r.note.slice(0, NOTE_MAX) : '';
    if (!thumb && !note.trim()) continue;
    out[id] = { name: typeof r.name === 'string' ? r.name : '', kind: typeof r.kind === 'string' ? r.kind : '', thumb, note, at: typeof r.at === 'string' ? r.at : '' };
  }
  return out;
}

/**
 * The value after a person rated a place: `patch` = { thumb?, note? }. The same thumb again takes it back; a place without thumb and note is dropped.
 * `place` = { id, name, kind }; `day` = the day of the rating (YYYY-MM-DD).
 */
export function rate(value, place, patch, day = '') {
  const all = meineOf(value);
  const id = String(place.id);
  const cur = all[id] ?? { name: place.name ?? '', kind: place.kind ?? '', thumb: null, note: '', at: '' };
  const next = { ...cur, name: place.name || cur.name, kind: place.kind || cur.kind, at: day || cur.at };
  if ('thumb' in patch) next.thumb = patch.thumb === cur.thumb ? null : patch.thumb;
  if ('note' in patch) next.note = String(patch.note ?? '').slice(0, NOTE_MAX);
  if (!next.thumb && !next.note.trim()) delete all[id];
  else all[id] = next;
  return { places: all };
}

/** The line a person reads under a place: «Your thumb» is shown by the caller; here the plain facts. */
export const ratingOf = (value, id) => meineOf(value)[String(id)] ?? null;

/** The rated places among a list of stops, by id. */
export const ratedAmong = (value, stops = []) => {
  const all = meineOf(value);
  return stops.filter((s) => all[String(s.id)]);
};
