/**
 * «Was hat gefehlt?» (Noah 12.12.2026 «7»): after a race you write down what was missing, with the point of the race
 * planning it belongs to (bottles, lights, hygiene …). The next race shows it again: in the planning at that point
 * and on the packing list. The entries live in the race itself (`stored.lacked`, [{ id, point, text }]), nothing else.
 * «What was too much?» (Noah 13.12.2026 «a») works the same way with `stored.excess`.
 * Pure: no database, no clock.
 */
import { POINTS } from './planung-lib.js';
import { raceTrips } from './race.js';

/** The point a note belongs to: a point of the planning, or '' for «Something else». */
export const LACK_POINTS = POINTS.map((p) => ({ key: p.key, title: p.title }));
const KEYS = new Set(POINTS.map((p) => p.key));

/**
 * The entries of one race, made safe: [{ id, point, text }] (an unknown point becomes '').
 * `field` is the list in the race: 'lacked' («What was missing?») or 'excess' («What was too much?», Noah 13.12.2026 «a»).
 */
export const lackedOf = (stored, field = 'lacked') =>
  (Array.isArray(stored?.[field]) ? stored[field] : [])
    .filter((r) => r?.id && String(r.text ?? '').trim())
    .map((r) => ({ id: r.id, point: KEYS.has(r.point) ? r.point : '', text: String(r.text).trim() }));

/**
 * What was missing in your earlier races, the newest race first: [{ tripId, title, startDate, id, point, text }].
 * `trip` is the race you look at (it is left out), `races` the stored races, `today` the local day.
 */
export function lackedPast({ trip, trips = [], races = {}, today = '', field = 'lacked' }) {
  const out = [];
  for (const tr of raceTrips(trips, races, today).past) {
    if (tr.id === trip?.id) continue;
    for (const r of lackedOf(races[tr.id], field)) out.push({ tripId: tr.id, title: tr.title, startDate: tr.startDate, ...r });
  }
  return out;
}

/** «What was too much?»: the same lists, read from the field `excess`. */
export const excessOf = (stored) => lackedOf(stored, 'excess');
export const excessPast = (args) => lackedPast({ ...args, field: 'excess' });

/** The same, grouped by point (the point '' is «Something else»). */
export function lackedByPoint(rows) {
  const by = {};
  for (const r of rows) (by[r.point] ??= []).push(r);
  return by;
}

/** The note texts of a list of entries, once each, in order: ['Spare light', 'Rain trousers']. */
export const lackedTexts = (rows) => [...new Map(rows.map((r) => [r.text.toLowerCase(), r.text])).values()];
