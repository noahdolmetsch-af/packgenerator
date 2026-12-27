/**
 * «Wasser und Rast» of the tour page (Noah 27.12.2026 «A und c»): where you can fill the bottle, shelter, find a toilet or sit down along the tour,
 * with the km, and the longest stretch without water. From OpenStreetMap, only where someone entered it. One question per piece of the tour (like the
 * stops to eat), kept on the device for a month (table `meta`, key `vs.rast.<tour id>`, never exported).
 * Pure parts tested in tests/vorschlaege-rast.test.js.
 */
import { piecesOf, thinLine, fetchOverpass, overpassUrls, lineHash, cumKm, projectKm } from '../route/pois.js';

export const RAST_AROUND_M = 150;
export const RAST_MAX_PTS = 90;
export const RAST_FRESH_MS = 30 * 24 * 3600 * 1000;
export const RAST_MAX = 400;
export const rastKey = (id) => `vs.rast.${id}`;
/** The kinds in the order the card shows them. */
export const RAST_KINDS = ['water', 'shelter', 'toilet', 'picnic'];

const r5 = (v) => Math.round(v * 1e5) / 1e5;

/** What is asked: [selector, kind]. «drinking_water» is the tag that says the water may be drunk. */
const ASK = [
  ['["amenity"="drinking_water"]', 'water'],
  ['["natural"="spring"]["drinking_water"="yes"]', 'water'],
  ['["man_made"="water_tap"]["drinking_water"!="no"]', 'water'],
  ['["amenity"="fountain"]["drinking_water"="yes"]', 'water'],
  ['["amenity"="shelter"]', 'shelter'],
  ['["amenity"="toilets"]', 'toilet'],
  ['["tourism"="picnic_site"]', 'picnic'],
  ['["leisure"="picnic_table"]', 'picnic'],
];

/** The Overpass QL question for a piece of the line [[lat, lon], …], or '' without a usable line. */
export function rastQuery(line, { around = RAST_AROUND_M, max = RAST_MAX_PTS, timeout = 40 } = {}) {
  const pts = thinLine(line, max);
  if (pts.length < 2) return '';
  const coords = pts.map(([lat, lon]) => `${r5(lat)},${r5(lon)}`).join(',');
  const parts = ASK.map(([sel]) => `  nwr(around:${around},${coords})${sel};`);
  return `[out:json][timeout:${timeout}];\n(\n${parts.join('\n')}\n);\nout center tags ${RAST_MAX + 100};`;
}

/** The kind of an element by its tags, or null. A bus shelter is not a place to rest: «shelter_type=public_transport» and «bus=yes» stay out. */
export function rastKindOf(tags = {}) {
  if (tags.amenity === 'drinking_water' || (tags.natural === 'spring' && tags.drinking_water === 'yes') || (tags.man_made === 'water_tap' && tags.drinking_water !== 'no') || (tags.amenity === 'fountain' && tags.drinking_water === 'yes')) return 'water';
  if (tags.amenity === 'shelter') return tags.shelter_type === 'public_transport' || tags.bus === 'yes' || tags.public_transport ? null : 'shelter';
  if (tags.amenity === 'toilets') return 'toilet';
  if (tags.tourism === 'picnic_site' || tags.leisure === 'picnic_table') return 'picnic';
  return null;
}

/**
 * The Overpass answer(s) and the line → [{ id, kind, name, lat, lon, km, off }], sorted by km: the elements within RAST_AROUND_M of the line, the same
 * element once, twins of one kind within 30 m once (a picnic table next to its site).
 */
export function parseRast(json, line, totalKm = null) {
  const pts = (line ?? []).filter((p) => Array.isArray(p));
  const cum = cumKm(pts);
  const seen = new Set();
  const out = [];
  for (const el of json?.elements ?? []) {
    const lat = Number(el?.lat ?? el?.center?.lat);
    const lon = Number(el?.lon ?? el?.center?.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || !['node', 'way', 'relation'].includes(el?.type)) continue;
    const kind = rastKindOf(el.tags);
    if (!kind) continue;
    const id = `${el.type}/${el.id}`;
    if (seen.has(id)) continue;
    seen.add(id);
    const { km, off } = projectKm(pts, lat, lon, totalKm, cum);
    if (off > RAST_AROUND_M * 1.5) continue;
    out.push({ id, kind, name: String(el.tags?.name ?? '').trim(), lat: r5(lat), lon: r5(lon), km, off });
  }
  out.sort((a, b) => a.km - b.km || a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id));
  const kept = [];
  for (const p of out) {
    if (!kept.some((q) => q.kind === p.kind && Math.abs(q.km - p.km) < 0.05 && Math.abs(q.lat - p.lat) < 0.0004 && Math.abs(q.lon - p.lon) < 0.0006)) kept.push(p);
  }
  return kept.slice(0, RAST_MAX);
}

/** Counts per kind: { water, shelter, toilet, picnic }. */
export function countRast(items = []) {
  const c = { water: 0, shelter: 0, toilet: 0, picnic: 0 };
  for (const p of items) if (p.kind in c) c[p.kind]++;
  return c;
}

/**
 * The longest stretch of the tour without a place to fill the bottle: { fromKm, toKm, km } (the start and the end of the tour count as the edges).
 * null when the tour has no length.
 */
export function waterGap(items = [], totalKm = 0) {
  if (!(totalKm > 0)) return null;
  const marks = [0, ...items.filter((p) => p.kind === 'water').map((p) => Math.min(totalKm, Math.max(0, p.km))), totalKm].sort((a, b) => a - b);
  let top = null;
  for (let i = 1; i < marks.length; i++) {
    const km = marks[i] - marks[i - 1];
    if (!top || km > top.km) top = { fromKm: Math.round(marks[i - 1] * 10) / 10, toKm: Math.round(marks[i] * 10) / 10, km: Math.round(km * 10) / 10 };
  }
  return top;
}

/** The stored answer of a tour: { hash, at, items, partial? } or null. */
export async function readRast(db, id) {
  const v = (await db.meta.get(rastKey(id)))?.value;
  return v && typeof v.hash === 'string' && Array.isArray(v.items) ? v : null;
}

/**
 * The one call of the card: the stored answer when it fits the line and is younger than a month (unless force), else a new question per piece (stored).
 * → { items, error, partial }: items null with error true when OpenStreetMap did not answer (a stored older answer is still given).
 * opts: fetcher (tests), now (ms), force, urls.
 */
export async function loadRast(db, tour, opts = {}) {
  const line = tour?.line;
  const hash = lineHash(line, tour?.km);
  const now = opts.now ?? Date.now();
  const cache = await readRast(db, tour.id);
  const fits = cache?.hash === hash;
  if (fits && !cache.partial && now - cache.at < RAST_FRESH_MS && !opts.force) return { items: cache.items, error: false, partial: 0 };
  const pieces = piecesOf(line).filter((p) => rastQuery(p));
  if (!pieces.length) return { items: null, error: false, partial: 0 };
  const elements = [];
  const seen = new Set();
  let failed = 0;
  for (const piece of pieces) {
    try {
      const where = thinLine(piece, 2).map(([lat, lon]) => ({ lat, lon }));
      const json = await fetchOverpass(rastQuery(piece), { ...(opts.fetcher ? { fetcher: opts.fetcher } : {}), urls: opts.urls ?? overpassUrls(where), timeout: 45000 });
      for (const el of json?.elements ?? []) {
        const id = `${el?.type}/${el?.id}`;
        if (!seen.has(id)) (seen.add(id), elements.push(el));
      }
    } catch {
      failed++;
    }
  }
  if (failed === pieces.length) return { items: fits ? cache.items : null, error: true, partial: 0 };
  const items = parseRast({ elements }, line, tour.km);
  await db.meta.put({ key: rastKey(tour.id), value: { hash, at: now, items, ...(failed ? { partial: failed } : {}) } });
  return { items, error: false, partial: failed };
}
