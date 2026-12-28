/**
 * «Dein Normal» of a Fitbit value for the small places that must stay loadable without runes (wohl.js is read by tests in plain node,
 * health.js is not): the middle of the last 12 months before today, through the shared place (auswerten/normal.js).
 * health.js normalOf calls this one, so every page gives the same number (Widersprüche-Jagd Runde 6).
 */
import { normalOf as usualMedian, NORMAL_DAYS } from './auswerten/normal.js';

/** Days with a value that the small tiles need at least (the Auswerten cards want 30, MIN in auswerten/normal.js). */
const MIN_USUAL_HERE = 7;

/** rows: healthDays rows; k: 'hrvMs' | 'restingHr' | … or 'sleep' (minutes asleep). → the middle (median) or null. */
export function healthNormal(rows, k, today, days = NORMAL_DAYS) {
  const table = new Map((rows ?? []).filter((r) => r?.date).map((r) => [r.date, { v: k === 'sleep' ? r.sleep?.asleepMin : r[k] }]));
  return usualMedian(table, 'v', today, days, MIN_USUAL_HERE)?.median ?? null;
}
