/**
 * «Runde für mich» fürs Mountainbike (Noah «1 2 4 5» 16.12.2026): the target «A peak». The named peaks around home come from
 * OpenStreetMap through the free Overpass servers (one question for the whole area, kept on this device for 60 days in db.meta
 * `runde.gipfel.<place>`, not in backups). A loop to a peak goes home → a point beside the way out → the peak → a point on the other
 * side → home, so out and back are two different ways. The peaks that fit the wanted length (by the crow-flight length times the
 * learned road factor) are tried, the higher ones first, and every direction only twice, so the three rounds differ.
 * Pure functions plus loadPeaks (takes a fetcher for tests). Tested in tests/runde-gipfel.test.js.
 */
import { fetchOverpass, overpassUrls } from '../route/pois.js';
import { bearing, destination, sectorOf } from '../ueberraschung.js';
import { distKm } from '../route.js';
import { loopCrowKm, FACTOR_START, FACTOR_MIN, FACTOR_MAX } from './kandidaten.js';

export const FRESH_DAYS = 60;
export const TIMEOUT_MS = 30000;
/** The points beside the way: [angle from the direction of the peak in degrees, share of the distance]. */
export const SIDE = [-25, 25];
export const SIDE_SHARE = 0.5;
/** A peak counts when its loop is within this share of the wanted length. */
export const FIT = 0.35;
/** Peaks lower than this are hills; below MIN_ELE_SOFT only when there are too few higher ones. */
export const MIN_ELE = 500;
export const MIN_ELE_SOFT = 300;
export const PER_SECTOR = 2;
/** Two peaks closer than this are one target (km). */
export const APART_KM = 3;
export const KEY = (home, radiusKm) => `runde.gipfel.${(Math.round(home.lat * 20) / 20).toFixed(2)},${(Math.round(home.lon * 20) / 20).toFixed(2)}.${radiusKm}`;

const fin = (v) => Number.isFinite(Number(v));

/** The search radius (km) for a wanted length: the farthest peak whose loop could still be that long, rounded up to 10 km. */
export function radiusOf(km) {
  const unit = loopOf({ lat: 0, lon: 0 }, { lat: 0.1, lon: 0 }) / distKm({ lat: 0, lon: 0 }, { lat: 0.1, lon: 0 });
  return Math.min(80, Math.max(20, Math.ceil(km / unit / FACTOR_MIN / 10) * 10));
}

/** The Overpass question for the named peaks within radiusKm of home. */
export function peakQuery(home, radiusKm, { timeout = Math.round(TIMEOUT_MS / 1000) } = {}) {
  if (!fin(home?.lat) || !fin(home?.lon)) return null;
  return `[out:json][timeout:${timeout}];node(around:${Math.round(radiusKm * 1000)},${Number(home.lat).toFixed(5)},${Number(home.lon).toFixed(5)})["natural"="peak"]["name"];out;`;
}

/** The height of an OSM «ele» tag in m (also «1 234», «1234 m», «1234,5»), or null. */
export function eleOf(v) {
  if (v == null) return null;
  const n = parseFloat(String(v).replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) && n > -100 && n < 9000 ? Math.round(n) : null;
}

/** Overpass answer → [{ id, name, ele (m or null), lat, lon }], each place once. */
export function parsePeaks(json) {
  const seen = new Set();
  const out = [];
  for (const el of Array.isArray(json?.elements) ? json.elements : []) {
    const name = String(el?.tags?.name ?? '').trim();
    if (el?.type !== 'node' || !name || !fin(el.lat) || !fin(el.lon)) continue;
    const key = `${name}|${Math.round(el.lat * 100)}|${Math.round(el.lon * 100)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ id: String(el.id ?? key), name, ele: eleOf(el.tags?.ele), lat: Number(el.lat), lon: Number(el.lon) });
  }
  return out;
}

/** The via points of a loop to a peak: [beside the way out, the peak, beside the way back]. */
export function viaToPeak(home, peak) {
  const dir = bearing(home, peak);
  const d = distKm(home, peak);
  return [destination(home, dir + SIDE[0], d * SIDE_SHARE), { lat: peak.lat, lon: peak.lon }, destination(home, dir + SIDE[1], d * SIDE_SHARE)];
}

/** The crow-flight length of the loop to a peak (km). */
export const loopOf = (home, peak) => loopCrowKm(home, viaToPeak(home, peak));

/** The plan of a loop to a peak, like planOf of kandidaten.js: { id, sector, shape: 'peak', via, plannedKm, peak: { name, ele } }. */
export function planOfPeak(home, peak, km) {
  if (!fin(home?.lat) || !fin(home?.lon) || !peak) return null;
  return { id: `peak-${peak.id}`, sector: sectorOf(bearing(home, peak)), shape: 'peak', via: viaToPeak(home, peak), plannedKm: km, peak: { name: peak.name, ele: peak.ele } };
}

/**
 * The peaks to try, best first: [{ sector, shape: 'peak', peak }], at most `tries`. A peak fits when its loop (crow-flight length times
 * `factor`) is within FIT of the wanted km; higher first (unknown height last), at most PER_SECTOR of a direction, no two peaks within
 * APART_KM. skip: ids shown before (they come last). rnd (0…1) turns the order of equal heights.
 */
export function peakSlots(home, peaks = [], km, { factor = FACTOR_START, tries = 6, skip = [], rnd = 0 } = {}) {
  const f = Math.min(FACTOR_MAX, Math.max(FACTOR_MIN, factor));
  const fits = (p) => {
    const road = loopOf(home, p) * f;
    return Math.abs(road - km) / km <= FIT && distKm(home, p) >= 3;
  };
  const all = peaks.filter(fits);
  let pool = all.filter((p) => (p.ele ?? 0) >= MIN_ELE);
  if (pool.length < tries) pool = all.filter((p) => (p.ele ?? 0) >= MIN_ELE_SOFT);
  const tie = (p) => ((Number(p.id.replace(/\D/g, '')) || 0) * 9301 + Math.round(rnd * 1000)) % 97;
  const order = (list) => [...list].sort((a, b) => (b.ele ?? -1) - (a.ele ?? -1) || tie(a) - tie(b));
  const fresh = order(pool.filter((p) => !skip.includes(`peak-${p.id}`)));
  const old = order(pool.filter((p) => skip.includes(`peak-${p.id}`)));
  const out = [];
  const perSector = new Map();
  for (const p of [...fresh, ...old]) {
    if (out.length >= tries) break;
    const sector = sectorOf(bearing(home, p));
    if ((perSector.get(sector) ?? 0) >= PER_SECTOR) continue;
    if (out.some((o) => distKm(o.peak, p) < APART_KM)) continue;
    perSector.set(sector, (perSector.get(sector) ?? 0) + 1);
    out.push({ sector, shape: 'peak', peak: p });
  }
  return out;
}

/**
 * The named peaks around home for a wanted length. → { peaks: [...], at } or { peaks: null } when no Overpass server answered.
 * Kept on this device. opts: { fetcher, now, force, urls }
 */
export async function loadPeaks(db, home, km, { fetcher, now = Date.now(), force = false, urls } = {}) {
  const radius = radiusOf(km);
  const key = KEY(home, radius);
  const kept = (await db?.meta?.get(key))?.value;
  if (kept && !force && now - kept.at < FRESH_DAYS * 864e5) return kept;
  const q = peakQuery(home, radius);
  if (!q) return { peaks: null, at: now };
  try {
    const json = await fetchOverpass(q, { ...(fetcher ? { fetcher } : {}), urls: urls ?? overpassUrls([home]), timeout: TIMEOUT_MS });
    const next = { peaks: parsePeaks(json), at: now };
    await db?.meta?.put({ key, value: next });
    return next;
  } catch {
    return { peaks: null, at: now };
  }
}
