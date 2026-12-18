/**
 * «Tempo nach Steilheit» (Noah 18.12.2026, idea 6, «Ja, kleine Ablage»): how much slower you are on steep routes, learned from your own ski tours.
 * Per past tour with a route line the app keeps ONE small row in the settings record 'ski.steilTempo': { id, day, hm, min, share } (share = the part
 * of the route steeper than 30°, from the swisstopo height model of terrain.js). From the last tours a straight line is laid through
 * (share → minutes per 100 m climbed), only when there are enough tours and their routes differ in steepness. Two numbers, no more:
 * with little data fewer free numbers are more reliable (lesson of the pace by gradient for the bike). An estimate, never a rating.
 */
import { db } from '../db.js';
import { loadTerrain, slopeClasses } from './terrain.js';
import { PACE_MIN_HM, PACE_MIN_MIN, PACE_TOURS, round5 } from './genauer.js';

export const KEY = 'ski.steilTempo';
export const NEED = 4; // tours with a known steepness
export const MIN_SPREAD = 0.08; // the steepest and the flattest route must differ by at least 8 % of their length
export const MAX_RATIO = 2; // the steepness never more than triples the time per 100 m (b <= 2a)
export const LEARN_AT_ONCE = 2; // tours learned per opening (each costs a few requests)

/** The part of the route steeper than 30° (0–1), or null without terrain. */
export function shareOver(terr) {
  if (!terr?.length) return null;
  const c = slopeClasses(terr);
  return c.total > 0 ? (c.c30 + c.c35 + c.c40 + c.c45) / c.total : null;
}

/** A ski tour that tells something: a route line, at least 300 m climbed and at least an hour moving. */
export function usable(trip) {
  const hm = Number(trip?.ski?.hm) || 0;
  const min = Number(trip?.ski?.activeMin) || 0;
  return Array.isArray(trip?.route?.line) && trip.route.line.length > 1 && hm >= PACE_MIN_HM && min >= PACE_MIN_MIN;
}

/** The row of one tour for the record. */
export const rowOf = (trip, share) => ({ id: trip.id, day: String(trip.startDate ?? ''), hm: Number(trip.ski.hm), min: Number(trip.ski.activeMin), share: Math.round(share * 1000) / 1000 });

/**
 * The line through the last tours: minutes moving (up and down) per 100 m climbed = a + b · share. → { a, b, n } or null (too few tours,
 * routes alike, or no slower on the steep ones). Rows are { day, hm, min, share }.
 */
export function fitOf(rows = []) {
  const pts = rows
    .filter((x) => Number.isFinite(x?.share) && x.hm >= PACE_MIN_HM && x.min >= PACE_MIN_MIN)
    .sort((p, q) => String(q.day).localeCompare(String(p.day)))
    .slice(0, PACE_TOURS)
    .map((x) => ({ s: x.share, p: (x.min / x.hm) * 100 }));
  if (pts.length < NEED) return null;
  const lo = Math.min(...pts.map((x) => x.s));
  const hi = Math.max(...pts.map((x) => x.s));
  if (hi - lo < MIN_SPREAD) return null;
  const n = pts.length;
  const ms = pts.reduce((a, x) => a + x.s, 0) / n;
  const mp = pts.reduce((a, x) => a + x.p, 0) / n;
  const sxx = pts.reduce((a, x) => a + (x.s - ms) ** 2, 0);
  const sxy = pts.reduce((a, x) => a + (x.s - ms) * (x.p - mp), 0);
  if (sxx <= 0) return null;
  let b = sxy / sxx;
  if (b <= 0) return null;
  let a = mp - b * ms;
  if (a <= 0) return null;
  if (b > MAX_RATIO * a) b = MAX_RATIO * a;
  a = mp - b * ms;
  if (a <= 0) return null;
  return { a: Math.round(a * 10) / 10, b: Math.round(b * 10) / 10, n };
}

/** The time moving, up and down, of a route (climb hm, share steeper than 30°) with the line, rounded to 5 minutes. */
export const minWith = (hm, share, fit) => (fit && hm > 0 && Number.isFinite(share) ? round5((hm / 100) * (fit.a + fit.b * share)) : null);

/** The rows kept so far ([] without a record). */
export async function readRows() {
  const v = (await db.settings.get(KEY).catch(() => null))?.value;
  return Array.isArray(v) ? v : [];
}

/**
 * Learn the tours that are not in the record yet (at most LEARN_AT_ONCE per call, the newest first); with no connection nothing is written.
 * → the rows after learning.
 */
export async function learn(trips = []) {
  let rows = await readRows();
  const known = new Set(rows.map((x) => x.id));
  const todo = trips
    .filter((t) => usable(t) && !known.has(t.id))
    .sort((p, q) => String(q.startDate ?? '').localeCompare(String(p.startDate ?? '')))
    .slice(0, LEARN_AT_ONCE);
  if (!todo.length) return rows;
  const fresh = [];
  for (const trip of todo) {
    const share = shareOver(await loadTerrain(trip.route.line));
    if (share != null) fresh.push(rowOf(trip, share));
  }
  if (!fresh.length) return rows;
  await db.transaction('rw', db.settings, async () => {
    const now = (await db.settings.get(KEY))?.value;
    const have = Array.isArray(now) ? now : [];
    const ids = new Set(have.map((x) => x.id));
    rows = [...have, ...fresh.filter((x) => !ids.has(x.id))];
    await db.settings.put({ key: KEY, value: rows });
  });
  return rows;
}
