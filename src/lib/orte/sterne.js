/**
 * «Stern am Ort» (Noah 13.12.2026 «1a 2a 3a 4a 5a», Thread «Routenbuch für das Hope1000 erstellen»): a person marks a place with a star, and the starred places go
 * to the bike computer as waypoints. One star for every kind of place (food, water, bed, shop). The star keeps a COPY of the facts (name, kind, position, phone), so it
 * stays when the places of a route are loaded again, and the export needs nothing else.
 * Three kinds of star (the first idea): «Must» (I want to stop there), «Tired» (a bed when I am too tired) and «Maybe». On the device the name starts with a mark
 * ({@link TIER_MARK}) that stays readable on a small screen.
 * Kept in the settings row «ort-sterne» = { stars: { <key>: { id, name, kind, sub, lat, lon, phone, tier, note, at } } }; it travels with the backup like any setting.
 * Pure parts (tests/sterne.test.js); the keeping goes through the settings table (StarButton.svelte).
 */
import { gpxString, wptName, WPT_MAX } from '../gpxout.js';

export const STARS_KEY = 'ort-sterne';
export const NOTE_MAX = 140;
export const TIERS = ['must', 'tired', 'maybe'];
/** The first characters of a waypoint name on the device. */
export const TIER_MARK = { must: '!', tired: 'Z', maybe: '?' };

/** The key of a place: its id (the same place keeps the same id when the places are loaded again). */
export const keyOf = (place) => String(place?.id ?? '');

const num = (v) => (Number.isFinite(Number(v)) && v !== null && v !== '' ? Number(v) : null);

/** The kept stars of the stored value: an object by key, only well-formed entries (a place needs a position). */
export function starsOf(value) {
  const src = value && typeof value === 'object' && value.stars && typeof value.stars === 'object' ? value.stars : {};
  const out = {};
  for (const [key, s] of Object.entries(src)) {
    if (!s || typeof s !== 'object') continue;
    const lat = num(s.lat);
    const lon = num(s.lon);
    if (lat === null || lon === null) continue;
    out[key] = {
      id: String(s.id ?? key),
      name: typeof s.name === 'string' ? s.name : '',
      kind: typeof s.kind === 'string' ? s.kind : '',
      sub: typeof s.sub === 'string' ? s.sub : '',
      lat,
      lon,
      phone: typeof s.phone === 'string' ? s.phone : '',
      tier: TIERS.includes(s.tier) ? s.tier : 'must',
      note: typeof s.note === 'string' ? s.note.slice(0, NOTE_MAX) : '',
      at: typeof s.at === 'string' ? s.at : '',
    };
  }
  return out;
}

export const starOf = (value, place) => starsOf(value)[keyOf(place)] ?? null;
export const isStarred = (value, place) => Boolean(starOf(value, place));
/** All stars as a list (the live map reads them to show and to look for a stop). */
export const starredAll = (value) => Object.values(starsOf(value));
export const starCount = (value) => Object.keys(starsOf(value)).length;

/** A place of the shared list as a star: only the facts the device needs. */
function copyOf(place, tier, day) {
  return {
    id: keyOf(place),
    name: place.name ?? '',
    kind: place.kind ?? '',
    sub: place.sub ?? '',
    lat: place.lat,
    lon: place.lon,
    phone: place.phone ?? '',
    tier,
    note: '',
    at: day,
  };
}

/** The value after a tap on the star: a starred place loses it, another one gets it (`tier` «must» unless given). A place without a position gets none. */
export function toggleStar(value, place, { tier = 'must', day = '' } = {}) {
  const all = starsOf(value);
  const key = keyOf(place);
  if (!key) return { stars: all };
  if (all[key]) delete all[key];
  else if (num(place.lat) !== null && num(place.lon) !== null) all[key] = copyOf(place, TIERS.includes(tier) ? tier : 'must', day);
  return { stars: all };
}

/** The value after the kind or the note of a star changed (`patch` = { tier?, note? }); a place that has no star stays without. */
export function patchStar(value, place, patch) {
  const all = starsOf(value);
  const key = keyOf(place);
  const cur = all[key];
  if (!cur) return { stars: all };
  const next = { ...cur };
  if ('tier' in patch && TIERS.includes(patch.tier)) next.tier = patch.tier;
  if ('note' in patch) next.note = String(patch.note ?? '').slice(0, NOTE_MAX);
  all[key] = next;
  return { stars: all };
}

/** Star many places at once (e.g. all comfort hotels of a race); places that have a star keep it as it is. */
export function addStars(value, places = [], { tier = 'must', day = '' } = {}) {
  const all = starsOf(value);
  for (const p of places) {
    const key = keyOf(p);
    if (!key || all[key] || num(p.lat) === null || num(p.lon) === null) continue;
    all[key] = copyOf(p, TIERS.includes(tier) ? tier : 'must', day);
  }
  return { stars: all };
}

/** Take the stars of the given keys away (the cleaning up after a ride). */
export function removeStars(value, keys = []) {
  const all = starsOf(value);
  for (const k of keys) delete all[String(k)];
  return { stars: all };
}

/** The starred places among a list of places of the shared list, by id. */
export const starredAmong = (value, places = []) => {
  const all = starsOf(value);
  return places.filter((p) => all[keyOf(p)]);
};

// ---- gaps: a star is suggested for the last stop before a long stretch without one ----

/**
 * Where a star helps: for food and water, the last stop before a stretch of at least `minKm` without another one. `groups` = { food: [stops], water: [stops] }, every stop
 * { km, lead } as stopsOf of the Routenbuch gives them; `totalKm` the length. Returns [{ group, place, gapKm }] by km; places that already have a star are left out.
 */
export function gapSuggestions(groups = {}, totalKm = 0, value = null, minKm = 40) {
  const all = starsOf(value);
  const out = [];
  for (const group of ['food', 'water']) {
    const stops = [...(groups[group] ?? [])].sort((a, b) => a.km - b.km);
    for (let i = 0; i < stops.length; i++) {
      const next = i + 1 < stops.length ? stops[i + 1].km : totalKm;
      const gapKm = Math.round(next - stops[i].km);
      if (gapKm >= minKm && !all[keyOf(stops[i].lead)]) out.push({ group, place: stops[i].lead, gapKm });
    }
  }
  return out.sort((a, b) => a.place.km - b.place.km);
}

// ---- export ----

const STOP_KIND = { water: 'water', sleep: 'sleep', shop: 'shop', fuel: 'fuel', food: 'food', camp: 'camp', shelter: 'shelter', station: 'station', bike: 'bike' };
/** Our place kinds → the kinds of gpxout (cafes, huts and restaurants all read as food). */
const kindOfStar = (s) => {
  if (s.kind === 'sleep' && s.sub === 'camp_site') return 'camp';
  if (s.kind === 'sleep' && s.sub === 'alpine_hut') return 'shelter';
  return STOP_KIND[s.kind] ?? 'food';
};

/** The waypoint: the mark of the kind of star first, then the name; the text under it holds the kind of star, the phone and the note. */
export function waypointOf(star, labels = {}) {
  const mark = TIER_MARK[star.tier] ?? '';
  const bits = [labels[star.tier] ?? star.tier, star.phone, star.note].filter((x) => x && String(x).trim());
  return { lat: star.lat, lon: star.lon, name: `${mark} ${star.name || labels[star.kind] || star.kind || '?'}`.trim(), kind: kindOfStar(star), note: bits.join(' · ') };
}

/**
 * What goes to the device: the starred places, the kind «must» first, then «tired», then «maybe»; at most WPT_MAX. `tiers` limits the kinds.
 * Returns { stops, count, cut, withPhone, withNote } so the person can see the list before sending.
 */
export function exportOf(value, { tiers = TIERS, labels = {} } = {}) {
  const all = Object.values(starsOf(value)).filter((s) => tiers.includes(s.tier));
  all.sort((a, b) => TIERS.indexOf(a.tier) - TIERS.indexOf(b.tier) || a.name.localeCompare(b.name));
  const used = new Set();
  const stops = all.slice(0, WPT_MAX).map((s) => {
    const w = waypointOf(s, labels);
    // two places with the same shortened name read the same on a small screen: the second one gets a number
    let name = wptName(w.name);
    let n = 2;
    while (used.has(name)) name = `${wptName(w.name).slice(0, 27)} ${n++}`;
    used.add(name);
    return { ...w, name };
  });
  return {
    stops,
    count: all.length,
    cut: Math.max(0, all.length - WPT_MAX),
    withPhone: all.filter((s) => s.phone.trim()).length,
    withNote: all.filter((s) => s.note.trim()).length,
    byTier: Object.fromEntries(TIERS.map((k) => [k, all.filter((s) => s.tier === k).length])),
  };
}

/** The GPX text of the starred places (waypoints only, no track). */
export const starsGpx = (value, opts = {}) => gpxString({ name: opts.name ?? 'Stars', stops: exportOf(value, opts).stops });

/** Gaps before the ride: the starred places that have no phone (beds) or no note, for the check before sending. */
export const bedsWithoutPhone = (value) => Object.values(starsOf(value)).filter((s) => s.kind === 'sleep' && !s.phone.trim());
