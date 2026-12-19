/**
 * «Bei dir» of the tour suggestions (Noah «fortfahren» 18.12.2026, package 4 of «Beste Tourenplanung»): where a tour stands for you.
 *   ridden:  a trip made from the tour is completed or rated (the one rule of tripstate.js decides, nothing is counted again here);
 *   planned: an open trip made from it with a start date;
 *   idea:    an open trip without a date, or the tour is on the kept list (the star);
 *   null:    nothing of that, the tour is still open.
 * The highest wins: ridden before planned before idea. Nothing is stored, everything comes from trips, debriefs and the kept list.
 * Pure, tested in tests/vorschlaege-stand.test.js.
 */
import { tripStateInfo, happened } from '../tripstate.js';

/** The three stands in their order (from the lowest to the highest). */
export const STAND = ['idea', 'planned', 'ridden'];
/** The choices of the filter: the three stands and «none» (still open). */
export const STAND_MODES = ['none', ...STAND];

/** The word of each stand (English keys for t(); German: Idee, Geplant, Gefahren, Noch offen). */
export const STAND_NAME = { none: 'Still open|stand', idea: 'Idea|stand', planned: 'Planned|stand', ridden: 'Ridden|stand' };

const RANK = { idea: 1, planned: 2, ridden: 3 };
const keyOf = (id, variant) => `${id}|${variant ?? ''}`;

/** The stand of one trip made from a tour: 'ridden' | 'planned' | 'idea' | null (skipped and archived trips give null). */
export function standOfTrip(trip, { debrief = null, rides = [], today } = {}) {
  const info = tripStateInfo(trip, { debrief, rides, today });
  if (!info.state) return null;
  if (happened(info.state)) return 'ridden';
  return trip.startDate && !trip.idea ? 'planned' : 'idea';
}

/**
 * The stand of every tour: a function (tour) → 'ridden' | 'planned' | 'idea' | null.
 * trips, debriefs, rides: the rows of the app; kept: the ids on the kept list; today: «YYYY-MM-DD».
 * A short variant of a tour (tour.variant) has its own stand, like plannedOf of planen.js.
 */
export function standFn({ trips = [], debriefs = [], rides = [], kept = [], today } = {}) {
  const dBy = Object.fromEntries((debriefs ?? []).map((d) => [d.tripId, d]));
  const best = new Map();
  for (const trip of trips ?? []) {
    if (!trip?.fromTour) continue;
    const s = standOfTrip(trip, { debrief: dBy[trip.id] ?? null, rides, today });
    if (!s) continue;
    const k = keyOf(trip.fromTour, trip.fromVariant);
    if (!best.has(k) || RANK[s] > RANK[best.get(k)]) best.set(k, s);
  }
  const keptSet = new Set(kept ?? []);
  return (tour) => best.get(keyOf(tour?.id, tour?.variant)) ?? (keptSet.has(tour?.id) ? 'idea' : null);
}

/** Does a tour with this stand pass the choice? mode: null (any) | 'none' | 'idea' | 'planned' | 'ridden'. */
export const standOk = (mode, stand) => !mode || (mode === 'none' ? stand === null : stand === mode);

/** The stand of the saved choice (a value that is not one of the modes gives null). */
export const standMode = (v) => (STAND_MODES.includes(v) ? v : null);

/** How many of the tours have each stand: { none, idea, planned, ridden }. */
export function standCounts(tours = [], of) {
  const n = { none: 0, idea: 0, planned: 0, ridden: 0 };
  for (const x of tours) n[of(x) ?? 'none']++;
  return n;
}
