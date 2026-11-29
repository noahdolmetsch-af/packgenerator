/**
 * «Neue Gemeinden» (Noah 27.11.2026 «1a 2b 3a 4a 5a», Paket 2): the tours of the suggestions, ranked by how many municipalities you have not been in yet.
 * Pure functions, tested in tests/jagd-touren.test.js. The counting itself is freshOnLine() of jagd.js (the same list as Neuland, so nothing is counted twice).
 *   - countTours():  for every tour the municipalities on its line (made once; only the «new» part changes when you have been somewhere);
 *   - rankTours():   the tours with at least one new municipality, for the chosen time window, most new first, then most new per hour;
 *   - windowOf():    «half day» (the whole day with the journey fits HALF_DAY_H), «day» (one day) or «weekend» (the tour has two or three stages).
 */
import { freshOnLine, gridFor } from './jagd.js';
import { hoursOf } from '../vorschlaege/regeln.js';
import { anreiseOf, dayHours, HALF_DAY_H } from '../vorschlaege/anreise.js';

export const WINDOWS = ['half', 'day', 'weekend'];
/** How many tours the list shows at first, and how many more a tap adds. */
export const FIRST = 12;
export const MORE = 12;

/** The time window of a tour: 'weekend' (2 to 3 stages), 'half' (ride + journey fits a half day), else 'day'. */
export function windowOf(tour, rideHours, trip) {
  if ((tour?.days ?? 1) >= 2) return 'weekend';
  return dayHours(rideHours, trip) <= HALF_DAY_H + 1e-9 ? 'half' : 'day';
}

/** Per tour the municipalities on its line: Map(tour id → [item]). Made once for the list of tours (about 40 ms for 470 tours). */
export function countTours(tours = [], items = [], grid = gridFor(items)) {
  const out = new Map();
  for (const t of tours) out.set(t.id, freshOnLine(t.line ?? [], items, grid, new Map()).all);
  return out;
}

/**
 * The ranked list: [{ tour, all, fresh, hours, trip, window }].
 * opts: { visited: Map, window: null | 'half' | 'day' | 'weekend', pace, home, mode: 'pt' | 'car', hidden: [ids] }.
 */
export function rankTours(tours = [], counts = new Map(), { visited = new Map(), window = null, pace = null, home = null, mode = 'pt', hidden = [] } = {}) {
  const skip = new Set(hidden);
  const out = [];
  for (const tour of tours) {
    if (skip.has(tour.id)) continue;
    const all = counts.get(tour.id) ?? [];
    const fresh = all.filter((m) => !visited.has(m.id));
    if (!fresh.length) continue;
    const hours = hoursOf(tour, pace);
    const trip = anreiseOf(tour, home, mode);
    const w = windowOf(tour, hours, trip);
    if (window && w !== window) continue;
    out.push({ tour, all, fresh, hours, trip, window: w });
  }
  return out.sort((a, b) => b.fresh.length - a.fresh.length || b.fresh.length / b.hours - a.fresh.length / a.hours || String(a.tour.id).localeCompare(String(b.tour.id)));
}

/** How many tours there are per time window (for the numbers on the chips): { half, day, weekend }. */
export function countWindows(tours = [], counts = new Map(), opts = {}) {
  const out = { half: 0, day: 0, weekend: 0 };
  for (const r of rankTours(tours, counts, { ...opts, window: null })) out[r.window]++;
  return out;
}

/** «A → B» of a title → { from, to } or null (a loop or a title without an arrow). */
export function endsOf(tour) {
  const p = String(tour?.title ?? '').split(' → ');
  return p.length === 2 && p[0] && p[1] ? { from: p[0], to: p[1] } : null;
}
