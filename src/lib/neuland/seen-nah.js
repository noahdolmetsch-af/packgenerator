/**
 * «Unbekannte Seen in der Nähe» and the «Seen-Runde» (Noah «4b» 23.12.2026, Thread «Seen-Challenge und Sammeln in der App»): the lakes you have
 * not reached yet, nearest to your home place first, and one round from home past two or three of them, like «Runde für mich». Pure functions
 * (the router is asked in SpotRoundSheet.svelte, one request per tap); the lakes come from the collection «lakes» of Neuland with its `visited`
 * (so the rule of what is reached stays in neuland.js and seen.js). Tested in tests/seen-nah.test.js.
 */
import { km } from './geo.js';
import { bearing, sectorOf } from '../ueberraschung.js';

/** Where a lake is: the point, or the middle of the box of its shape. */
export function lakeAt(it) {
  if (Number.isFinite(it?.lat) && Number.isFinite(it?.lon)) return { lat: it.lat, lon: it.lon };
  const b = it?.bbox;
  if (Array.isArray(b) && b.length === 4 && b.every(Number.isFinite)) return { lat: (b[1] + b[3]) / 2, lon: (b[0] + b[2]) / 2 };
  return null;
}

/** The list «Unknown lakes nearby» reaches this far from home (km). */
export const NAH_MAX_KM = 60;
/** A round passes at most this many lakes, each within ROUND_HOP_KM of the one before, from home at most ROUND_MAX_KM away. */
export const ROUND_LAKES = 3;
export const ROUND_HOP_KM = 14;
export const ROUND_MAX_KM = 40;

/**
 * The lakes not reached yet within `maxKm` of home, nearest first: [{ id, name, region, alt, lat, lon, km }]. items/visited as in seenGoal
 * (the collection «lakes», so the small ponds are in only when Neuland shows them). → [] without a home place.
 */
export function unknownLakes(items = [], visited = new Map(), home, maxKm = NAH_MAX_KM) {
  const lat = Number(home?.lat);
  const lon = Number(home?.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return [];
  const out = [];
  for (const it of items) {
    if (visited.has(it.id)) continue;
    const at = lakeAt(it);
    if (!at) continue;
    const d = km([lat, lon], [at.lat, at.lon]);
    if (d > maxKm) continue;
    out.push({ id: it.id, name: it.name, region: it.region ?? it.kt ?? '', alt: it.alt ?? 0, lat: at.lat, lon: at.lon, km: Math.round(d * 10) / 10 });
  }
  return out.sort((a, b) => a.km - b.km || String(a.name).localeCompare(String(b.name)));
}

/**
 * The lakes of a round: the nearest unknown lake within ROUND_MAX_KM, then up to two more, each the nearest unknown one within ROUND_HOP_KM of
 * the one before (so the round does not zigzag). → [lake, …] (1 to 3 of unknownLakes()), or [] when none is near enough.
 */
export function roundLakes(unknown = []) {
  const near = unknown.filter((l) => l.km <= ROUND_MAX_KM);
  if (!near.length) return [];
  const picked = [near[0]];
  while (picked.length < ROUND_LAKES) {
    const last = picked[picked.length - 1];
    let best = null;
    for (const l of near) {
      if (picked.includes(l)) continue;
      const d = km([last.lat, last.lon], [l.lat, l.lon]);
      if (d <= ROUND_HOP_KM && d > 0.3 && (!best || d < best.d)) best = { l, d };
    }
    if (!best) break;
    picked.push(best.l);
  }
  return picked;
}

/**
 * The via points of the round past `lakes` (from roundLakes): home → the lakes in order → home; side -1 goes the other way round. Same shape as
 * runde.js spotRoundPlan, so planSpotRound asks the router: { via, sector, km (the straight way), side } or null.
 */
export function lakeRoundPlan(home, lakes = [], side = 1) {
  const fin = (v) => Number.isFinite(Number(v));
  if (!home || !fin(home.lat) || !fin(home.lon) || !lakes.length || lakes.some((l) => !fin(l.lat) || !fin(l.lon))) return null;
  const H = { lat: Number(home.lat), lon: Number(home.lon) };
  const order = (side < 0 ? [...lakes].reverse() : lakes).map((l) => ({ lat: Number(l.lat), lon: Number(l.lon) }));
  const pts = [H, ...order, H];
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += km([pts[i - 1].lat, pts[i - 1].lon], [pts[i].lat, pts[i].lon]);
  if (!(total > 0.6)) return null;
  const mid = { lat: order.reduce((s, p) => s + p.lat, 0) / order.length, lon: order.reduce((s, p) => s + p.lon, 0) / order.length };
  return { via: order, sector: sectorOf(bearing(H, mid)), km: Math.round(total * 10) / 10, side: side < 0 ? -1 : 1 };
}
