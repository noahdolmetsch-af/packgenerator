/**
 * «Rast suchen» (Pausen-Planer, Noah 26.11.2026 «1a 2a»): on a tap, three places to stop in the next 20 km of the
 * route, the one with the shortest detour first, at different spots (Noah «4a» 20.12.2026). Places that are closed when you get there come last. Only
 * the places the app already has (loaded along the route, also offline). Pure: the ride gives the km, the
 * places, the pace and the profile; nothing is stored.
 *   → { rows: [{ ...poi, distKm, detourKm, eta, gain, open }], next: nearest place beyond the range | null }
 */
import { rideH, gainBetween } from './live-lib.js';
import { openAt } from '../race/outside.js';
import { starRank } from './sterne-live.js';

export const REST_KINDS = ['shop', 'food', 'fuel', 'water'];
export const REST_RANGE_KM = 20;
export const REST_N = 3;
/** The rows stand at least this far apart when there is a choice (Noah «4a» 20.12.2026): three places in one village are no choice. */
export const REST_SPREAD_KM = 2;
const ROUND = (v) => Math.round(v * 10) / 10;

export function restStops({ pois = [], km, now = Date.now(), pace = {}, profile = [], rangeKm = REST_RANGE_KM, n = REST_N }) {
  if (!Number.isFinite(km)) return { rows: [], next: null };
  // a place with a star counts even when it is a bed: «When I am too tired» is a place to rest (Noah «3a» 13.12.2026)
  const ahead = pois.filter((p) => (REST_KINDS.includes(p.kind) || p.star) && Number.isFinite(Number(p.km)) && p.km >= km - 0.1).map((p) => ({ ...p, distKm: ROUND(Math.max(0, p.km - km)), detourKm: ROUND(2 * Math.max(0, Number(p.offKm) || 0)) }));
  const row = (p) => {
    const gain = gainBetween(profile, km, p.km);
    const eta = Math.round(now + (rideH(p.distKm, gain, pace) + (p.detourKm / 2) / 15) * 36e5);
    const open = p.hours ? openAt(p.hours, new Date(eta)) : null;
    return { ...p, gain, eta, open };
  };
  const closed = (p) => p.open?.open === false;
  const inRange = ahead.filter((p) => p.distKm <= rangeKm).map(row);
  // a starred place comes first among the open ones (Noah «3a» 13.12.2026), then a stop the person planned on the tour page (orte/strecke.js, «4a» 06.12.2026)
  inRange.sort((a, b) => closed(a) - closed(b) || starRank(a.star) - starRank(b.star) || Number(!!b.planned) - Number(!!a.planned) || a.detourKm - b.detourKm || a.distKm - b.distKm);
  const beyond = ahead.filter((p) => p.distKm > rangeKm).sort((a, b) => a.distKm - b.distKm)[0];
  return { rows: spreadRows(inRange, n, closed), next: beyond ? row(beyond) : null };
}

/**
 * The first `n` of a sorted list, spread along the way (Noah «4a» 20.12.2026): an open place that lies within REST_SPREAD_KM of one taken
 * waits, so the choice is «here, a bit further, later» instead of three doors in one village. Places left fill up in order; the order stays.
 */
export function spreadRows(sorted = [], n = REST_N, closed = () => false) {
  const take = [];
  for (const p of sorted) {
    if (take.length >= n) break;
    if (!closed(p) && take.every((q) => Math.abs(q.km - p.km) >= REST_SPREAD_KM)) take.push(p);
  }
  for (const p of sorted) {
    if (take.length >= n) break;
    if (!take.includes(p)) take.push(p);
  }
  return sorted.filter((p) => take.includes(p));
}
