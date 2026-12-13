/**
 * «Üblich-Band» und «Diese Woche in einem Satz» (Noah «1b 2a 3b» 12.12.2026, Skizzen A und B, Paket 4 «Guss», Thread «App aus einem Guss umsetzen»):
 * where this week stands in YOUR usual range, and one sentence that says it. Only reading, nothing is saved, nothing is rated.
 * Pure: no database, no clock. The numbers come from the one calculation of weekcalc.js, the band shape of auswerten/normal.js (the same
 * bands as «Dein Normal»: middle half q1–q3, nearly all weeks p10–p90, the middle; here per week, so the rule is written out and not imported).
 *
 *   weekBands      the usual range of hours, km, Hm and sessions: the weeks before (up to BAND_WEEKS), the same days when the week still runs,
 *                  weeks marked as a break and weeks with nothing left out; fewer than BAND_MIN weeks → null (no guessing)
 *   weekSentence   { key, vars } for the sentence over the five numbers (the text is the caller's: it goes through t())
 */
import { shiftDay } from './training.js';
import { weekCalc } from './weekcalc.js';
import { pausesOf } from './weekrhythm.js';

/** How many weeks before count for «usual» (half a year), and how many of them must hold something before a band is shown. */
export const BAND_WEEKS = 26;
export const BAND_MIN = 8;

const nothing = (w) => !w.n && !w.km && !w.hm;
/** The value p (0..1) of a sorted list (nearest rank, a real week of yours), as normal.js. */
const at = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(p * (sorted.length - 1))))];
const rowOf = (xs) => {
  const v = [...xs].sort((a, b) => a - b);
  return { p10: at(v, 0.1), q1: at(v, 0.25), median: at(v, 0.5), q3: at(v, 0.75), p90: at(v, 0.9), n: v.length };
};

/**
 * The usual range per number. → { hours, km, hm, n, weeks } (each a band { p10, q1, median, q3, p90, n } in seconds, km, m, sessions) or null.
 * A running week meets the same days of the weeks before (`upto`), like usualWeek in weekrhythm.js.
 */
export function weekBands(data, monday, upto = shiftDay(monday, 6)) {
  const days = Math.round((Date.parse(`${upto}T12:00:00Z`) - Date.parse(`${monday}T12:00:00Z`)) / 864e5);
  const paused = new Set(pausesOf(data?.pauses));
  const weeks = [];
  for (let i = 1; i <= BAND_WEEKS; i++) {
    const m = shiftDay(monday, -7 * i);
    if (paused.has(m)) continue;
    const w = weekCalc(data, m, shiftDay(m, days));
    if (!nothing(w)) weeks.push(w);
  }
  if (weeks.length < BAND_MIN) return null;
  return { hours: rowOf(weeks.map((w) => w.secs)), km: rowOf(weeks.map((w) => w.km)), hm: rowOf(weeks.map((w) => w.hm)), n: rowOf(weeks.map((w) => w.n)), weeks: weeks.length };
}

/** 'below' (under q1) | 'usual' | 'above' (over q3) | null for one number of the five against its band: the rule of `placeIn` in auswerten/normal.js. */
export const placeOf = (band, value) => (!band || !Number.isFinite(value) ? null : value < band.q1 ? 'below' : value > band.q3 ? 'above' : 'usual');

/**
 * The sentence over the five numbers.
 *   five    weekFive() rows; notes  weekNotes() rows (the sleep sentences)
 *   bands   weekBands() or null
 * → null (nothing recorded: no sentence) or { key, vars } with key
 *   'busy' | 'calm' | 'usual'  hours above / below / within the usual range (needs bands)
 *   'plain'                     no band yet: only the facts
 * vars: { n (sessions), km, secs, sleep: 'low' | 'high' | null }
 */
export function weekSentence(five, notes = [], bands = null) {
  const by = Object.fromEntries(five.map((f) => [f.key, f]));
  const n = by.n?.value ?? 0;
  const km = by.km?.value ?? 0;
  const secs = by.hours?.value ?? 0;
  if (!n && !km && !secs) return null;
  const sleep = notes.some((x) => x.key === 'sleep-low') ? 'low' : notes.some((x) => x.key === 'sleep-high') ? 'high' : null;
  const place = bands ? placeOf(bands.hours, secs) : null;
  const key = place === 'above' ? 'busy' : place === 'below' ? 'calm' : place === 'usual' ? 'usual' : 'plain';
  return { key, vars: { n, km, secs, sleep } };
}
