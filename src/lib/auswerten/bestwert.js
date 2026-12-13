/**
 * «Neue Bestwerte» (Noah 13.12.2026, Thread «Neue Bestwerte bei Ruhepuls und HFV melden»): the app notices by itself that today's resting pulse is
 * the lowest, or the HFV the highest, «since a long time». Pure functions over the day table (messwerte.js dayTable: rows with rhr, hrv).
 *
 *   - bestOf: how long ago a value as good or better was last there (`since`, in days), or `record` when there never was one.
 *   - bestLimits: the few numbers the phone message needs (api/push.js asks Fitbit in the morning and compares); never the value of a day.
 * A value counts from BEST_DAYS days: «as low as it has not been for 60 days». With less history than that nothing is claimed.
 * Observation only, never a diagnosis. Tests: tests/bestwert.test.js.
 */
import { dayNum, shiftDays } from '../daymath.js';

/** The values with a best: key of the day table → the better direction. */
export const BEST_KEYS = { rhr: 'low', hrv: 'high' };
/** A value is reported when nothing as good was there for at least so many days. */
export const BEST_DAYS = 60;
/** The steps of the long look: from these many days the message says more («over 3 months»). Infinity = never before (a record). */
export const BEST_TIERS = [60, 90, 180, 365, Infinity];

const fin = (v) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);
/** Is a as good as or better than b for this key? */
const asGood = (key, a, b) => (BEST_KEYS[key] === 'low' ? a <= b : a >= b);
/** Is a strictly better than b for this key? */
const better = (key, a, b) => (BEST_KEYS[key] === 'low' ? a < b : a > b);

/** The day of the oldest value of a key in the table, or null. */
function firstDay(table, key) {
  let first = null;
  for (const [day, row] of table) if (fin(row?.[key]) != null && (first == null || day < first)) first = day;
  return first;
}

/**
 * Is the value of `day` a best? → { key, day, value, since (days since a value as good or better, null = never before), record } or null.
 * null when the day has no value, the history before it is shorter than BEST_DAYS days, or the value was matched within the last BEST_DAYS days.
 */
export function bestOf(table, key, day, minDays = BEST_DAYS) {
  const value = fin(table.get(day)?.[key]);
  if (value == null || !BEST_KEYS[key]) return null;
  const first = firstDay(table, key);
  if (first == null || dayNum(day) - dayNum(first) < minDays) return null;
  let since = null;
  for (let d = dayNum(day) - 1, end = dayNum(first); d >= end; d--) {
    const v = fin(table.get(shiftDays(day, d - dayNum(day)))?.[key]);
    if (v != null && asGood(key, v, value)) {
      since = dayNum(day) - d;
      break;
    }
  }
  if (since != null && since < minDays) return null;
  return { key, day, value, since, record: since == null };
}

/** The newest best of the last `lookDays` days up to and including `today`, per key → [bestOf …] (newest first, at most one per key). */
export function bestsToday(table, today, lookDays = 0) {
  const out = [];
  for (const key of Object.keys(BEST_KEYS)) {
    for (let i = 0; i <= lookDays; i++) {
      const b = bestOf(table, key, shiftDays(today, -i));
      if (b) {
        out.push(b);
        break;
      }
    }
  }
  return out;
}

/**
 * The numbers for the phone message of the morning `day` (a day that has no value yet): per tier the value a night must beat
 * (lower than limit for the resting pulse, higher for the HFV) to be a best since that many days. Built from the days before `day`
 * the app knows. → [{ days (tier, Infinity for a record), limit }] or [] when the history is shorter than BEST_DAYS days.
 */
export function bestLimits(table, key, day) {
  if (!BEST_KEYS[key]) return [];
  const first = firstDay(table, key);
  if (first == null || dayNum(day) - dayNum(first) < BEST_DAYS) return [];
  const low = BEST_KEYS[key] === 'low';
  const out = [];
  for (const days of BEST_TIERS) {
    let limit = null;
    const from = Number.isFinite(days) ? dayNum(day) - days + 1 : dayNum(first);
    for (let d = dayNum(day) - 1; d >= from; d--) {
      const v = fin(table.get(shiftDays(day, d - dayNum(day)))?.[key]);
      if (v != null && (limit == null || (low ? v < limit : v > limit))) limit = v; // the best of the window: a night must beat it
    }
    if (limit != null) out.push({ days, limit });
  }
  return out;
}

/** What the server says of a night: the longest tier a value beats → days (Infinity = a record) or null. limits: bestLimits(). */
export function tierOf(key, value, limits) {
  if (!BEST_KEYS[key] || !Number.isFinite(value)) return null;
  let got = null;
  for (const { days, limit } of limits ?? []) if (better(key, value, limit)) got = days;
  return got;
}
