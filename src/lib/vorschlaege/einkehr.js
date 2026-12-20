/**
 * «Einkehr unterwegs» of the tour suggestions (Noah 06.12.2026 «mein neues lieblingsfeature»): where you can stop for a bite along a tour,
 * and a short variant that turns round at such a stop. Free and without a key:
 *   - the SAC huts of Neuland (data/huts.js, in the app, work offline), and
 *   - restaurants, cafés, beer gardens and mountain huts from OpenStreetMap through the free Overpass API (the servers of pois.js),
 *     asked once when a tour is opened and kept on this device (db.meta `einkehr.<tour id>`, not in backups, not synced) for 30 days.
 * Names and opening hours come from the sources as they are and never go through t(). Opening hours are what OpenStreetMap says, never a promise.
 * Pure parts (tested in tests/einkehr.test.js): the query, the parsing, the merge with the huts, the gaps, the variants.
 */
import { distKm } from '../route.js';
import { thinLine, projectKm, piecesOf, fetchOverpass, overpassUrls, MAX_PTS, TIMEOUT_MS, SECTION_KM, cumKm } from '../route/pois.js';

export { piecesOf, SECTION_KM };
import { hoursOf } from './regeln.js';

export const CACHE_PREFIX = 'einkehr.';
export const FRESH_DAYS = 30;
export const ROUND_M = 500; // a restaurant counts when it lies this close to the line (a village place a little off the way is still a stop)
export const FAR_M = 1000; // «Further places»: a place for a bite up to this far beside the line, asked only when a person taps the button
export const HUT_M = 800; // the huts of the list have rounded places (a few hundred metres off)
// «Einkehr entlang der ganzen Strecke» (Noah 20.12.2026: «vor allem Orte am Anfang der Strecke»): the limits hold for every stretch of
// BUCKET_KM, never for the tour as a whole; before, the first 60 places by km were kept, and a start in a town (Interlaken: 57 in the first
// 10 km) left nothing for the rest of the way
export const BUCKET_KM = 5;
export const PER_BUCKET = { sit: 8, shop: 4, fountain: 6 };
export const FOUNTAIN_M = 250; // a fountain is only a stop when it is almost on the way
export const OUT_MAX = 1500; // places one piece may answer (a town centre has a few hundred)
export const VERSION = 4; // 2: shops and fountains; 3: asked in pieces and kept over the whole tour; 4: the village of a place (an older kept answer is shown but asked again)
export const GAP_KM = 15; // a stretch without a stop that is worth a word

// the kinds a person chooses (Noah «2a» 06.12.2026): restaurant, café, hut, shop or bakery, fountain
export const KINDS = ['restaurant', 'cafe', 'hut', 'shop', 'fountain'];
export const BITE = ['restaurant', 'cafe', 'hut', 'shop']; // a place to eat something: the gaps and the note count these
export const SIT = ['restaurant', 'cafe', 'hut']; // a place to sit down: the short variant turns round at one of these
const SHOP_RE = '^(bakery|supermarket|convenience|deli|butcher|farm|kiosk|general|greengrocer|cheese)$';
const OSM_KIND = { restaurant: 'restaurant', biergarten: 'restaurant', pub: 'restaurant', cafe: 'cafe' };

const r5 = (v) => Math.round(v * 1e5) / 1e5;
const r1 = (v) => Math.round(v * 10) / 10;

/** The Overpass query for the line, or '' without a usable line: restaurants, cafés, beer gardens, pubs and alpine huts near it. */
export function buildFoodQuery(line, { around = ROUND_M, max = MAX_PTS, timeout = Math.round(TIMEOUT_MS / 1000) } = {}) {
  const pts = thinLine(line, max);
  if (pts.length < 2) return '';
  const coords = pts.map(([lat, lon]) => `${r5(lat)},${r5(lon)}`).join(',');
  const huts = Math.max(around, HUT_M / 2);
  const tap = Math.min(around, FOUNTAIN_M);
  return `[out:json][timeout:${timeout}];\n(\n  nwr(around:${around},${coords})["amenity"~"^(restaurant|cafe|biergarten|pub)$"]["name"];\n  nwr(around:${huts},${coords})["tourism"="alpine_hut"]["name"];\n  nwr(around:${around},${coords})["shop"~"${SHOP_RE}"]["name"];\n  node(around:${tap},${coords})["amenity"="drinking_water"];\n  node(around:${tap},${coords})["amenity"="fountain"]["drinking_water"="yes"];\n  node(around:${tap},${coords})["man_made"="water_tap"]["drinking_water"!="no"];\n);\nout center tags ${OUT_MAX};`;
}

/** The kind of an OSM element by its tags: 'hut' | 'restaurant' | 'cafe' | 'shop' | 'fountain' | null. */
export function kindOfTags(tags = {}) {
  if (tags.tourism === 'alpine_hut') return 'hut';
  if (OSM_KIND[tags.amenity]) return OSM_KIND[tags.amenity];
  if (new RegExp(SHOP_RE).test(tags.shop ?? '')) return 'shop';
  if (tags.amenity === 'drinking_water' || (tags.amenity === 'fountain' && tags.drinking_water === 'yes') || (tags.man_made === 'water_tap' && tags.drinking_water !== 'no')) return 'fountain';
  return null;
}

/**
 * The Overpass answer → [{ id, kind, name, lat, lon, km, off, open, phone, web, alt }] sorted by km. km: along the tour, off: metres beside it.
 * Deduped: the same element, or the same name within 150 m (a place drawn as a point and as a building).
 */
export function parseFood(json, line, totalKm, { reach = ROUND_M } = {}) {
  const els = Array.isArray(json?.elements) ? json.elements : [];
  const seen = new Set();
  const out = [];
  for (const el of els) {
    const lat = Number(el?.lat ?? el?.center?.lat);
    const lon = Number(el?.lon ?? el?.center?.lon);
    const tags = el?.tags ?? {};
    const kind = kindOfTags(tags);
    const name = String(tags.name ?? (kind === 'shop' ? tags.brand : '') ?? '').trim();
    if (!kind || (!name && kind !== 'fountain') || !Number.isFinite(lat) || !Number.isFinite(lon) || !['node', 'way', 'relation'].includes(el?.type)) continue;
    const id = `${el.type}/${el.id}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const { km, off } = projectKm(line, lat, lon, totalKm);
    if (off > (kind === 'hut' ? HUT_M : kind === 'fountain' ? FOUNTAIN_M + 50 : reach + 50)) continue;
    const alt = Number(tags.ele);
    const town = String(tags['addr:city'] ?? tags['addr:place'] ?? tags['addr:village'] ?? tags['addr:hamlet'] ?? '').trim();
    out.push({ id, src: 'osm', kind, name, lat: r5(lat), lon: r5(lon), km, off, open: String(tags.opening_hours ?? '').trim(), phone: String(tags.phone ?? tags['contact:phone'] ?? '').trim(), web: String(tags.website ?? tags['contact:website'] ?? '').trim(), alt: Number.isFinite(alt) ? Math.round(alt) : null, ...(town ? { town } : {}) });
  }
  out.sort((a, b) => a.km - b.km || a.id.localeCompare(b.id));
  const kept = [];
  for (const p of out) {
    const twin = p.kind === 'fountain' ? (q) => q.kind === 'fountain' && distKm(q, p) < 0.04 : (q) => q.name === p.name && distKm(q, p) < 0.15;
    if (!kept.some(twin)) kept.push(p);
  }
  return spreadCap(kept);
}

const groupOf = (p) => (p.kind === 'shop' || p.kind === 'fountain' ? p.kind : 'sit');
/**
 * The limits per stretch of BUCKET_KM (PER_BUCKET): each group has its own, so many fountains never push the restaurants out, and a town
 * at the start never pushes out the places further on. In a full stretch the better places stay: a hut, then one with hours, then the nearest to the line.
 */
export function spreadCap(list = []) {
  const best = (a, b) => (b.kind === 'hut') - (a.kind === 'hut') || Boolean(b.open) - Boolean(a.open) || (a.off ?? 0) - (b.off ?? 0) || a.km - b.km;
  const by = new Map();
  for (const p of list) {
    const k = `${groupOf(p)}|${Math.floor(Math.max(0, p.km) / BUCKET_KM)}`;
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(p);
  }
  const keep = new Set();
  for (const [k, ps] of by) for (const p of [...ps].sort(best).slice(0, PER_BUCKET[k.split('|')[0]])) keep.add(p);
  return list.filter((p) => keep.has(p));
}

/**
 * The OSM answer for a whole line, asked piece by piece (piecesOf), one after the other: { elements, failed } with every element once.
 * A piece that fails is counted, the others still give their places; when every piece fails, the error of the last one is thrown.
 */
export async function askPieces(line, { around = ROUND_M, fetcher, urls } = {}) {
  const pieces = piecesOf(line);
  const seen = new Set();
  const elements = [];
  let failed = 0;
  let last = null;
  // where a piece that failed lies (km along the line, from its first to its last point): no place known there is not «nothing there»
  const pts = (line ?? []).filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
  const cum = cumKm(pts);
  const kmAt = (p) => cum[pts.indexOf(p)] ?? 0;
  const holes = [];
  for (const piece of pieces) {
    const query = buildFoodQuery(piece, { around });
    if (!query) continue;
    try {
      const json = await fetchOverpass(query, { ...(fetcher ? { fetcher } : {}), urls: urls ?? overpassUrls(thinLine(piece).map(([lat, lon]) => ({ lat, lon }))) });
      for (const el of json.elements ?? []) {
        const id = `${el?.type}/${el?.id}`;
        if (!seen.has(id)) (seen.add(id), elements.push(el));
      }
    } catch (err) {
      failed++;
      last = err;
      holes.push([kmAt(piece[0]), kmAt(piece.at(-1))]);
    }
  }
  if (pieces.length && failed === pieces.length) throw last;
  return { elements, failed, holes, lineKm: cum.at(-1) ?? 0 };
}

const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9äöüéèà]+/g, '');

/**
 * The SAC huts of Neuland near the line: [[name, lat, lon, height, canton]] → the same shape as parseFood, with sac: true.
 * Their places are rounded, so they count up to HUT_M beside the line.
 */
export function hutsNear(line, huts = [], totalKm = null) {
  const out = [];
  for (const h of huts) {
    const [name, lat, lon, alt, canton] = h;
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;
    const { km, off } = projectKm(line, lat, lon, totalKm);
    if (off > HUT_M) continue;
    out.push({ id: `h-${slug(name)}`, src: 'sac', kind: 'hut', sac: true, name, lat, lon, km, off, open: '', phone: '', web: '', alt: Number.isFinite(alt) ? alt : null, canton: canton ?? '' });
  }
  return out.sort((a, b) => a.km - b.km);
}

/**
 * The list of the tour: the huts of the list and the places of OpenStreetMap in one, by km. An OSM hut within 600 m of a SAC hut (or with the
 * same name) is the same hut: it keeps the OSM place, hours and phone, and gets the sign «SAC».
 */
export function mergeStops(osm = [], huts = []) {
  const rest = [...osm];
  const out = [];
  for (const h of huts) {
    const at = rest.findIndex((o) => o.kind === 'hut' && (slug(o.name) === slug(h.name) || distKm(o, h) < 0.6));
    if (at >= 0) {
      const o = rest.splice(at, 1)[0];
      out.push({ ...o, sac: true, alt: o.alt ?? h.alt, canton: h.canton });
    } else out.push(h);
  }
  return [...out, ...rest].sort((a, b) => a.km - b.km || a.id.localeCompare(b.id));
}

/** Stretches without a stop, including the way from the start and to the end: [{ fromKm, toKm, km }] of at least minKm, longest first. fromKm: where the stretch of the day begins (0 for the whole tour). */
export function gapsOf(stops = [], totalKm = 0, minKm = GAP_KM, fromKm = 0) {
  const marks = [fromKm, ...stops.map((s) => s.km).filter((k) => k > fromKm && k < totalKm), totalKm].sort((a, b) => a - b);
  const out = [];
  for (let i = 1; i < marks.length; i++) {
    const km = r1(marks[i] - marks[i - 1]);
    if (km >= minKm) out.push({ fromKm: r1(marks[i - 1]), toKm: r1(marks[i]), km });
  }
  return out.sort((a, b) => b.km - a.km);
}

// ---- a tour of several days (Noah «1-5a» 12.12.2026, Idee 3): the stages end at `tour.cuts` (km), where you sleep; every day starts again
/** The riding days of a tour: [{ day, from, to }] (km); [] for a day tour (no cuts). */
export function dayRanges(tour) {
  const cuts = Array.isArray(tour?.cuts) ? tour.cuts.filter((c) => c > 0 && c < tour.km).sort((a, b) => a - b) : [];
  if (!cuts.length) return [];
  const marks = [0, ...cuts, tour.km];
  return marks.slice(1).map((to, i) => ({ day: i + 1, from: marks[i], to }));
}
/** The day (1-based) a place at km belongs to; a place exactly where a stage ends belongs to the day that ends there. */
export const dayOfKm = (tour, km) => 1 + dayRanges(tour).filter((r) => r.to < km).length;
/** Hours of riding from the start of the day to km (the day of km). */
export function reachInDay(tour, km, pace = null) {
  const r = dayRanges(tour).find((x) => x.day === dayOfKm(tour, km));
  return Math.max(0, reachHours(tour, km, pace) - (r && r.from > 0 ? reachHours(tour, r.from, pace) : 0));
}
/** The stretches without a stop of every day: [{ day, fromKm, toKm, km }], longest first. */
export function gapsByDay(tour, stops = [], minKm = GAP_KM) {
  return dayRanges(tour)
    .flatMap((r) => gapsOf(stops.filter((s) => s.km > r.from && s.km <= r.to), r.to, minKm, r.from).map((g) => ({ ...g, day: r.day })))
    .sort((a, b) => b.km - a.km);
}

// ---- the profile of a tour: the heights are spread evenly over its length (steil.js kmsOf)
/** The climb and the descent (m) from the start to `km` of a tour. */
export function climbTo(tour, km) {
  const ele = tour?.ele ?? [];
  if (ele.length < 2 || !(tour.km > 0)) return { up: 0, down: 0 };
  const last = Math.max(1, Math.min(ele.length - 1, Math.round((km / tour.km) * (ele.length - 1))));
  let up = 0;
  let down = 0;
  for (let i = 1; i <= last; i++) {
    const d = ele[i] - ele[i - 1];
    if (d > 0) up += d;
    else down -= d;
  }
  return { up: Math.round(up), down: Math.round(down) };
}

/** The line of a tour from its start to `km`: [[lat, lon]] (the last point is the first one at or after km). */
export function lineTo(tour, km) {
  const line = tour?.line ?? [];
  if (line.length < 2) return line;
  const cum = [0];
  for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + distKm({ lat: line[i - 1][0], lon: line[i - 1][1] }, { lat: line[i][0], lon: line[i][1] }));
  const scale = tour.km > 0 && cum.at(-1) > 0 ? tour.km / cum.at(-1) : 1;
  const at = cum.findIndex((c) => c * scale >= km);
  return line.slice(0, at < 0 ? line.length : at + 1);
}

/** The ele samples of a tour from its start to `km` (for the GPX of a variant). */
const eleTo = (tour, km) => {
  const ele = tour?.ele ?? [];
  if (!ele.length || !(tour.km > 0)) return [];
  return ele.slice(0, Math.max(2, Math.round((km / tour.km) * (ele.length - 1)) + 1));
};

/** The hours at a km of the tour: the way from the start there, at your pace (pace as hoursOf takes it). */
export const reachHours = (tour, km, pace = null) => hoursOf({ km, up: climbTo(tour, km).up }, pace);

/**
 * The variants of a tour with stops (Noah 06.12.2026 «eine kurze und eine lange Variante mit Einkehr»):
 *   long = the whole tour as it is; short = to a stop and back the same way, so you are at the start again (no train, no car shuttle).
 * The short one takes the farthest stop that still makes it clearly shorter than the tour (at most SHORT_MAX of its length there and back, from 15 % of it).
 * → [{ key: 'short' | 'long', km, up, hours, stop?, line?, ele?, stops }]. Only a tour of 12 km or more can have the short one.
 */
export const SHORT_MAX = 0.85;
export function variantsOf(tour, stops = [], pace = null, { starIds = [] } = {}) {
  if (!tour?.km) return [];
  const long = { key: 'long', km: tour.km, up: tour.up ?? 0, hours: hoursOf(tour, pace), stops: stops.length };
  if (tour.km < 12) return [long];
  const there = (s) => r1(s.km * 2 + (s.off ?? 0) / 500); // there and back, with the way beside the line
  const fit = stops.filter((s) => s.km >= tour.km * 0.15 && there(s) <= tour.km * SHORT_MAX);
  if (!fit.length) return [long];
  // the person's stars first: the short variant turns round at the farthest starred stop that fits, else at the farthest one (Noah «Stern 1-5» 13.12.2026)
  const starred = fit.filter((s) => starIds.includes(String(s.id)));
  const stop = (starred.length ? starred : fit).reduce((a, b) => (b.km > a.km ? b : a));
  const c = climbTo(tour, stop.km);
  const km = there(stop);
  const up = c.up + c.down;
  const out = lineTo(tour, stop.km);
  const ele = eleTo(tour, stop.km);
  const short = {
    key: 'short',
    km,
    up,
    hours: hoursOf({ km, up }, pace),
    stop,
    line: [...out, ...[...out].reverse().slice(1)],
    ele: [...ele, ...[...ele].reverse().slice(1)],
    stops: stops.filter((s) => s.km <= stop.km).length,
  };
  return [short, long];
}

// ---- asking and keeping
export const cacheKey = (tourId) => `${CACHE_PREFIX}${tourId}`;
const isFresh = (rec, now) => !!rec?.fetchedAt && rec.v === VERSION && !rec.partial && now - Date.parse(rec.fetchedAt) < FRESH_DAYS * 864e5;

/** The km [a, b] of the pieces that failed, scaled from the line to the tour's km (one decimal). */
export const holesOnTour = (holes = [], lineKm = 0, tourKm = 0) => {
  const f = lineKm > 0 && tourKm > 0 ? tourKm / lineKm : 1;
  return holes.map(([a, b]) => [Math.round(a * f * 10) / 10, Math.round(b * f * 10) / 10]);
};
/** True when a stretch {fromKm, toKm} touches a part of the tour whose places could not be loaded: a gap there is not known (20.12.2026). */
export const inHoles = (g, holes = []) => holes.some(([a, b]) => g.fromKm < b && g.toKm > a);

/**
 * The places of OpenStreetMap along a tour: { items, fetchedAt, stale?, error? }. The kept answer when it is fresh (unless force), else a new
 * question to the free servers (kept). On an error the kept answer (stale) or { items: null, error }. Nothing is asked without a line.
 */
export async function loadFood(db, tour, { fetcher, force = false, now = Date.now(), urls } = {}) {
  const key = cacheKey(tour.id);
  const rec = (await db.meta.get(key))?.value;
  const kept = rec && Array.isArray(rec.items) ? rec : null;
  if (kept && !force && isFresh(kept, now)) return kept;
  if (!buildFoodQuery(tour.line)) return { items: [], fetchedAt: null };
  try {
    const { elements, failed, holes, lineKm } = await askPieces(tour.line, { fetcher, urls });
    // a piece that failed: what came is shown and kept, and the next opening asks again (partial is never fresh); `holes` are its km on the tour
    const next = { v: VERSION, items: parseFood({ elements }, tour.line, tour.km), fetchedAt: new Date(now).toISOString(), ...(failed ? { partial: failed, holes: holesOnTour(holes, lineKm, tour.km) } : {}) };
    await db.meta.put({ key, value: next });
    return next;
  } catch (err) {
    return kept ? { ...kept, stale: true, error: err?.why ?? 'failed' } : { items: null, fetchedAt: null, error: err?.why ?? 'failed' };
  }
}

// ---- «Further places» (Noah 13.12.2026): places for a bite beside the way, up to FAR_M, kept apart from the places on the way
export const farKey = (tourId) => `${CACHE_PREFIX}far.${tourId}`;
/** The ride to a place beside the way and back, in minutes (12 km/h with the stop), at least 5. */
export const detourMin = (offM) => Math.max(5, Math.round((Number(offM) || 0) / 100));
/** The places of the far answer that are not on the way yet: no fountain, no hut, not beside the way within the usual reach, not already in `known`. */
export function farOnly(items = [], known = []) {
  const ids = new Set(known.map((s) => s.id));
  return items.filter((s) => BITE.includes(s.kind) && s.kind !== 'hut' && s.off > ROUND_M + 50 && !ids.has(s.id) && !known.some((k) => k.name && k.name === s.name && distKm(k, s) < 0.15));
}
/**
 * The places up to FAR_M beside the tour: { items, fetchedAt, stale?, error? }. Asked on a tap, kept like the places of the way (30 days).
 * Nothing is asked without a line; on an error the kept answer (stale) or { items: null, error }.
 */
export async function loadFar(db, tour, { fetcher, force = false, now = Date.now(), urls } = {}) {
  const key = farKey(tour.id);
  const rec = (await db.meta.get(key))?.value;
  const kept = rec && Array.isArray(rec.items) ? rec : null;
  if (kept && !force && isFresh(kept, now)) return kept;
  if (!buildFoodQuery(tour.line, { around: FAR_M })) return { items: [], fetchedAt: null };
  try {
    const { elements, failed } = await askPieces(tour.line, { around: FAR_M, fetcher, urls });
    const next = { v: VERSION, items: parseFood({ elements }, tour.line, tour.km, { reach: FAR_M }), fetchedAt: new Date(now).toISOString(), ...(failed ? { partial: failed } : {}) };
    await db.meta.put({ key, value: next });
    return next;
  } catch (err) {
    return kept ? { ...kept, stale: true, error: err?.why ?? 'failed' } : { items: null, fetchedAt: null, error: err?.why ?? 'failed' };
  }
}

/** Huts and huts closed in winter: from November to April a restaurant up high and a hut are often shut. */
export const winterMonth = (month) => month >= 11 || month <= 4;

// ---- the short variant as a tour of its own (Noah 06.12.2026 «1-4»: «Als Tour planen» also for the short variant)
/**
 * The short variant as a tour that planTour and tripFromTour can take: the way to the stop and back on the same line. It keeps the id of the tour it comes from
 * (variant: 'short' tells them apart), is a round trip of one day and says where it turns round (via, reachKm). The long variant is the tour itself.
 */
export function variantTour(tour, v) {
  if (v?.key !== 'short' || !v.stop) return tour;
  return { ...tour, variant: 'short', via: v.stop.name, reachKm: v.stop.km, title: `${tour.title} · ${v.stop.name}`, km: v.km, up: v.up, down: v.up, lenM: Math.round(v.km * 1000), kind: 'loop', days: 1, cuts: undefined, line: v.line, ele: v.ele };
}

const before = (a, b) => {
  const i = a.findIndex((v, k) => v !== b[k]);
  return i >= 0 && a[i] < b[i];
};
/**
 * «Wo willst du einkehren?» (Noah «1a» 07.12.2026): the stops the planning window ticks beforehand: the ones that close the longest stretches
 * without a stop, at most `max`, only places for a bite that are not closed when you get there and lie on the way (km 0 to reach).
 * Greedy: each round takes the place after which the longest stretch is shortest (then the stretches are most even); it stops when no stretch of GAP_KM or more is left (but takes at
 * least one when there is any). `must`: the id of a place that is taken first (the stop a short variant turns round at). A place to sit down comes before a shop when they are equal. → the ids, by km.
 */
export function suggestPicks(stops = [], reach = 0, max = 3, { must = null, musts = [] } = {}) {
  const pool = stops.filter((s) => BITE.includes(s.kind) && s.state !== 'closed' && Number.isFinite(s.km) && s.km > 0 && s.km <= reach + 0.05);
  const picked = must && pool.find((s) => s.id === must) ? [pool.find((s) => s.id === must)] : []; // the stop a short variant turns round at is always one
  // the starred places (open when you get there, within reach) are ticked beforehand: the person said «I want to stop there» (Noah «Stern 1-5» 13.12.2026)
  for (const s of pool) if (musts.includes(String(s.id)) && !picked.includes(s)) picked.push(s);
  const longest = (marks) => marks.slice(1).reduce((m, k, i) => Math.max(m, k - marks[i]), 0);
  while (picked.length < max && pool.length > picked.length) {
    const marks = [0, ...picked.map((s) => s.km), reach].sort((a, b) => a - b);
    if (picked.length && longest(marks) < GAP_KM) break;
    let best = null;
    for (const c of pool) {
      if (picked.includes(c)) continue;
      const next = [...marks, c.km].sort((a, b) => a - b);
      const squares = next.slice(1).reduce((sum, k, i) => sum + (k - next[i]) ** 2, 0); // two equal long stretches: the one that splits more wins
      const rank = [longest(next), Math.round(squares), SIT.includes(c.kind) ? 0 : 1, c.off ?? 0, c.km];
      if (!best || before(rank, best.rank)) best = { c, rank };
    }
    if (!best) break;
    picked.push(best.c);
  }
  return picked.sort((a, b) => a.km - b.km).map((s) => s.id);
}

/**
 * The lines for the note of a trip made from a tour (Noah 06.12.2026): the stops on the way and, when a stretch of GAP_NOTE_KM or more has none, the word to take food and water.
 * stops: the list of the page (km along the tour); reach: how far the trip goes (km; the short variant turns round at the stop); t, num: the translator.
 */
export const GAP_NOTE_KM = 25;
export function einkehrNote(stops = [], reach, { t, num }) {
  const on = stops.filter((s) => s.km <= reach + 0.05 && (!s.kind || BITE.includes(s.kind))).slice(0, 8); // a fountain is no stop for a bite
  const lines = [];
  if (on.length) lines.push(t('Stops on the way: {list}.', { list: on.map((s) => `${s.name} (${t('km {a}', { a: num(s.km) })})`).join(', ') }));
  const gap = gapsOf(on, reach, GAP_NOTE_KM)[0];
  if (!on.length) {
    if (reach >= GAP_NOTE_KM) lines.push(t('No stop known on this tour: take food and water with you.'));
  } else if (gap) lines.push(t('No stop for {km} km (km {a}–{b}): take food and water with you.', { km: num(gap.km), a: num(gap.fromKm), b: num(gap.toKm) }));
  return lines.join('\n');
}


// ---- the star on a place of the tour (Noah «Stern 1-5» 13.12.2026; the keeping is orte/sterne.js) ----

const STAR_KIND = { restaurant: 'food', cafe: 'food', hut: 'food', shop: 'shop', fountain: 'water' };
/** A place of the tour as the shared star keeps it: { id, name, kind, sub, lat, lon, phone } (a SAC hut is a place to eat, its sub says so). */
export const starPlace = (s) => ({ id: String(s.id), name: s.name || '', kind: STAR_KIND[s.kind] ?? 'food', sub: s.kind === 'hut' ? 'alpine_hut' : s.kind === 'cafe' ? 'cafe' : '', lat: s.lat, lon: s.lon, phone: s.phone || '' });

/** The starred places among the places of the page, by km. */
export const starredStops = (stops = [], isStar = () => false) => stops.filter((s) => isStar(s)).sort((a, b) => a.km - b.km);

/** The starred places that are closed when you get there (the warning line): [{ name, km }]. A place with unknown hours is not a warning. */
export const closedStars = (stops = [], isStar = () => false) => starredStops(stops, isStar).filter((s) => s.state === 'closed');

// ---- the short list over the whole way (Noah 20.12.2026 «an anderen sinnvollen Stellen entlang der Strecke») ----
const STATE_RANK = { open: 0, unknown: 1, closed: 2 };
/**
 * The places the closed list shows: at most n, spread over the stretch from `from` to `to` (km). The stretch is cut into n equal parts and
 * each part gives its best place (a star first, then a thumb up, open when you get there, good for coffee or lunch, a place to sit before a shop, the nearest to the line);
 * parts without a place leave their turn to the places farthest from the ones taken. → the places, by km. With n or fewer places: all of them.
 */
export function spreadPick(list = [], n = 6, from = 0, to = null, { isStar = () => false, liked = () => false, fits = () => false } = {}) {
  if (list.length <= n) return [...list];
  const end = Number.isFinite(to) && to > from ? to : Math.max(...list.map((s) => s.km));
  const size = Math.max(1e-6, (end - from) / n);
  const rank = (s) => [isStar(s) ? 0 : 1, liked(s) ? 0 : 1, STATE_RANK[s.state] ?? 1, fits(s) ? 0 : 1, SIT.includes(s.kind) ? 0 : 1, s.off ?? 0, s.km];
  const byRank = (a, b) => {
    const x = rank(a);
    const y = rank(b);
    const i = x.findIndex((v, k) => v !== y[k]);
    return i < 0 ? 0 : x[i] - y[i];
  };
  const picked = [];
  for (let i = 0; i < n; i++) {
    const a = from + i * size;
    const b = i === n - 1 ? Infinity : a + size;
    const own = list.filter((s) => s.km >= (i === 0 ? -Infinity : a) && s.km < b);
    if (own.length) picked.push([...own].sort(byRank)[0]);
  }
  // the turns that are left go to the places farthest from the ones taken (so they do not all fall into the town at the start), the better first when equal
  const rest = [...list].sort(byRank).filter((s) => !picked.includes(s));
  while (picked.length < n && rest.length) {
    const gap = (s) => Math.min(...picked.map((p) => Math.abs(p.km - s.km)), Infinity);
    let at = 0;
    for (let i = 1; i < rest.length; i++) if (gap(rest[i]) > gap(rest[at]) + 1e-9) at = i;
    picked.push(rest.splice(at, 1)[0]);
  }
  return picked.sort((a, b) => a.km - b.km);
}


// ---- step 2 (Noah «1-5a» 20.12.2026): villages, coffee and lunch, the strip, the warning before a long stretch ----

/** A village (Noah «1a»): places that follow each other on the way at most CLUSTER_GAP_KM apart, at least CLUSTER_MIN of them, over at most CLUSTER_SPAN_KM. */
export const CLUSTER_GAP_KM = 0.8;
export const CLUSTER_MIN = 3;
export const CLUSTER_SPAN_KM = 2.5;
/**
 * The list in units: a place alone, or a village of several places close together. → [{ key, places, km, from, to, town }] by km.
 * town: the name most places of the village carry in their address (OpenStreetMap), else ''.
 */
export function clustersOf(list = [], { gap = CLUSTER_GAP_KM, min = CLUSTER_MIN, span = CLUSTER_SPAN_KM } = {}) {
  const sorted = [...list].sort((a, b) => a.km - b.km);
  const runs = [];
  for (const s of sorted) {
    const run = runs.at(-1);
    if (run && s.km - run.at(-1).km <= gap && s.km - run[0].km <= span) run.push(s);
    else runs.push([s]);
  }
  const out = [];
  for (const run of runs) {
    if (run.length >= min) out.push(unitOf(run));
    else for (const s of run) out.push(unitOf([s]));
  }
  return out;
}
function unitOf(places) {
  const n = {};
  for (const p of places) if (p.town) n[p.town] = (n[p.town] ?? 0) + 1;
  const town = Object.entries(n).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? '';
  return { key: places.length > 1 ? `v:${places[0].id}` : String(places[0].id), places, km: places[0].km, from: places[0].km, to: places.at(-1).km, town };
}

/**
 * Coffee or lunch (Noah «2a»): a place to sit down where you arrive between LUNCH_FROM and LUNCH_TO is good for lunch; one you reach after
 * COFFEE_FROM to COFFEE_TO hours of riding (of that day) is good for a coffee (a café, a hut, a restaurant or a bakery). → 'lunch' | 'coffee' | null.
 * arriveMin: the minute of the day you get there; hours: the riding hours from the start of the day. A place closed when you come fits nothing.
 */
export const LUNCH_FROM = 11 * 60 + 30;
export const LUNCH_TO = 13 * 60 + 30;
export const COFFEE_FROM = 1.5;
export const COFFEE_TO = 2.5;
export function fitOf(s, arriveMin, hours) {
  if (!s || s.state === 'closed' || s.kind === 'fountain') return null;
  if (SIT.includes(s.kind) && arriveMin >= LUNCH_FROM && arriveMin <= LUNCH_TO) return 'lunch';
  if (hours >= COFFEE_FROM && hours <= COFFEE_TO) return 'coffee';
  return null;
}

/**
 * The strip (Noah «3a»): the tour in equal parts, each with its places. → [{ i, a, b, places }]. Between 4 and 10 parts of about 8 km.
 * from/to: the km of the stretch (the whole tour).
 */
export function stripOf(list = [], from = 0, to = 0) {
  const len = Math.max(0, to - from);
  if (!(len > 0)) return [];
  const n = Math.max(4, Math.min(10, Math.round(len / 8)));
  const size = len / n;
  return Array.from({ length: n }, (_, i) => {
    const a = r1(from + i * size);
    const b = r1(i === n - 1 ? to : from + (i + 1) * size);
    return { i, a, b, places: list.filter((s) => s.km >= (i === 0 ? -Infinity : from + i * size) && (i === n - 1 ? true : s.km < from + (i + 1) * size)) };
  });
}

/**
 * The warning rows (Noah «5a»): every stretch of at least `min` km without an open place for a bite, with the last place before it.
 * usable: the places for a bite that are not closed when you come; from/to: the km of the stretch (a day). → [{ fromKm, toKm, km, last }] by km.
 */
export function gapRowsOf(usable = [], from = 0, to = 0, min = GAP_KM) {
  return gapsOf(usable.filter((s) => s.km > from && s.km <= to), to, min, from)
    .map((g) => ({ ...g, last: g.fromKm > from ? [...usable].filter((s) => s.km <= g.fromKm + 0.05).sort((a, b) => b.km - a.km)[0] ?? null : null }))
    .sort((a, b) => a.fromKm - b.fromKm);
}
