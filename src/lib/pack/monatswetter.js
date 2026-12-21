import { WX_PRESETS } from '../trips.js';

/**
 * Klicktest Tour-Reise 3.5 (Noah «a» 21.12.2026): as long as no forecast is there, the weather of a trip is the usual
 * one of its month (Swiss Mittelland, rounded daily low and high in °C), taken as the nearest of the weather chips
 * («Cold» … «Hot»), so a tour in December is not packed with shorts. The trip stores it with `wxFrom: 'month'`; the
 * forecast replaces it as soon as it is there. Dry is assumed: the month tells nothing about rain on the day.
 */
const USUAL = [
  [-2, 3], [-1, 5], [2, 10], [5, 15], [9, 19], [13, 23],
  [15, 25], [14, 24], [11, 20], [7, 14], [3, 8], [0, 4],
];

/** { min, max, rain: 'none' } of the nearest weather chip for the month of the date (YYYY-MM-DD), or null without a date. */
export function monthWx(date) {
  const m = Number(String(date ?? '').slice(5, 7));
  if (!(m >= 1 && m <= 12)) return null;
  const [lo, hi] = USUAL[m - 1];
  const mid = (lo + hi) / 2;
  const p = WX_PRESETS.reduce((best, x) => (Math.abs((x.min + x.max) / 2 - mid) < Math.abs((best.min + best.max) / 2 - mid) ? x : best));
  return { min: p.min, max: p.max, rain: 'none' };
}
