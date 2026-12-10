/**
 * «Bei deinem Tempo am …» (Noah «18» 09.12.2026, Kilometer-Stein mit Prognose): the day on which the next star is reached if the last 12 months go on.
 * Pure rules, tested in tests/meilensteine-zahlen.test.js; flowms.js evaluate() calls it for a milestone that names its day map (`pace`).
 * An observation, not a promise: no guess from less than 8 weeks of data, none further away than ten years, never a word like «behind».
 */
import { addDays } from '../flow.js';

/** The pace is the average of this many days (one year), or of the days since the first value when that is younger. */
export const PACE_DAYS = 365;
/** Less history than this (days) gives no forecast. */
export const PACE_MIN_DAYS = 56;
/** A day further away than this (days) gives no forecast. */
export const PACE_MAX_DAYS = 3650;

const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 864e5);

/**
 * map: Map day → value (km, minutes …); today; left: what is still missing for the next star (in the unit of the stone);
 * scale: factor from the map's unit to the stone's (minutes → hours: 1/60).
 * → null | { day, perWeek }  (perWeek: the average per week, in the stone's unit, rounded)
 */
export function paceForecast(map, today, left, scale = 1) {
  if (!map || !(left > 0)) return null;
  const from = addDays(today, -(PACE_DAYS - 1));
  let sum = 0;
  let first = null;
  for (const [d, v] of map) {
    if (d > today || !(v > 0)) continue;
    if (!first || d < first) first = d;
    if (d >= from) sum += v * scale;
  }
  if (!first) return null;
  const span = Math.min(PACE_DAYS, daysBetween(first < from ? from : first, today) + 1);
  if (span < PACE_MIN_DAYS || !(sum > 0)) return null;
  const perDay = sum / span;
  const days = Math.ceil(left / perDay);
  if (days > PACE_MAX_DAYS) return null;
  return { day: addDays(today, days), perWeek: Math.round(perDay * 7) };
}
