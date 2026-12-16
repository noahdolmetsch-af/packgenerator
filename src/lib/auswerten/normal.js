/**
 * «Dein Normal über die Jahre» (Noah 24.11.2026 «eigenes normal», «über die Jahre verteilt»; «Auswerten neu», Thread
 * «Auswerten völlig neu entwerfen»): what is usual for YOU, never a comparison with other people or an age group.
 * Pure functions over the day table (messwerte.js dayTable: rows with hrv, rhr, sleep in minutes …).
 *
 *   - normalOf: the usual range of one value in the last 12 months: the middle half of the days (q1–q3) and the middle.
 *   - normalYears: the same per year, and for all years together: the middle half, nearly all days (10 %–90 %) and the middle.
 *   - shareBelow: how many of 100 days of your history were lower than a value (shows how unusual a day is).
 * Under MIN days a value says nothing («no guessing»); the callers then show no band.
 */
import { shiftDays as addDays } from '../daymath.js';

/** The days that make «the usual»: the last 12 months. */
export const NORMAL_DAYS = 365;
/** Fewer days than this: no usual range, no guess. */
export const MIN = 30;
/** The values with a usual range: key of the day table → label key. */
export const NORMAL_KEYS = ['hrv', 'rhr', 'sleep'];

const fin = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** The value p (0..1) of a sorted list (nearest rank, no interpolation: a real day of yours). */
const at = (sorted, p) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.round(p * (sorted.length - 1))))];

/** The values of one key over the days from..to (both included), sorted. */
export function valuesOf(table, key, from, to) {
  const out = [];
  for (const [day, row] of table) {
    if (day < from || day > to) continue;
    const v = fin(row?.[key]);
    if (v != null) out.push(v);
  }
  return out.sort((a, b) => a - b);
}

/**
 * The usual range of one value in the 12 months up to today (today itself not counted):
 * { median, q1, q3, p10, p90, n, from, to } or null under MIN days.
 */
export function normalOf(table, key, today, days = NORMAL_DAYS, min = MIN) {
  const to = addDays(today, -1);
  const from = addDays(today, -days);
  const v = valuesOf(table, key, from, to);
  if (v.length < min) return null;
  return { median: at(v, 0.5), q1: at(v, 0.25), q3: at(v, 0.75), p10: at(v, 0.1), p90: at(v, 0.9), n: v.length, from, to };
}

/** The last 4 weeks (the second number next to the 12-month usual range): { median, mean, n } or null under 7 days.
 *  The page shows the mean, named «Schnitt der letzten 4 Wochen» (WORD.mean28). */
export function normal28(table, key, today) {
  const v = valuesOf(table, key, addDays(today, -28), addDays(today, -1));
  return v.length < 7 ? null : { median: at(v, 0.5), mean: v.reduce((a, b) => a + b, 0) / v.length, n: v.length };
}

/**
 * «Üblich in zwei Wörtern» (Noah «a» 14.12.2026, Zahlen-Abgleich 13.12. Frage 3): two things, two names, and every page takes them from
 * here. «range»: the middle half of the last 12 months (normalOf q1–q3), German «Übliche Spanne». «mean28»: the mean of the last 4 weeks,
 * German «Schnitt der letzten 4 Wochen». A bare «üblich» no longer names a 4-week mean (tests/ueblich-woerter.test.js).
 */
export const WORD = Object.freeze({
  range: 'Usual range: {lo} to {hi}',
  mean28: 'Mean of the last 4 weeks: {n}',
  // the same span, short, where a line has no room (Heute: Körper-Karte, «Warum?», Gestern; Noah «4a» 16.12.2026), German «üblich {lo}–{hi}»
  short: 'usual {lo}–{hi}',
  // the proof next to a range (Noah «1a» 16.12.2026, «Auswerten Soll-Ist»: every observation names its n and its period), German «aus {n} Tagen in 12 Monaten»
  basis: 'from {n} days in 12 months',
  // the same, short, where the 12 months already stand above (Stand: «Gemessen an deinen eigenen letzten 12 Monaten»), German «(aus {n} Tagen)»
  days: '(from {n} days)',
});

const rowOf = (v) => ({ p10: at(v, 0.1), q1: at(v, 0.25), median: at(v, 0.5), q3: at(v, 0.75), p90: at(v, 0.9), n: v.length });

/**
 * The usual range per year of one value, oldest first, and for all years together:
 * { all: row|null, years: [{ year, p10, q1, median, q3, p90, n }] }. A year with under MIN days is left out.
 */
export function normalYears(table, key) {
  const by = new Map();
  const all = [];
  for (const [day, row] of table) {
    const v = fin(row?.[key]);
    if (v == null) continue;
    const y = day.slice(0, 4);
    if (!by.has(y)) by.set(y, []);
    by.get(y).push(v);
    all.push(v);
  }
  const years = [...by.entries()]
    .filter(([, v]) => v.length >= MIN)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([year, v]) => ({ year, ...rowOf(v.sort((a, b) => a - b)) }));
  all.sort((a, b) => a - b);
  return { all: all.length >= MIN ? rowOf(all) : null, years };
}

/**
 * How many of 100 days were lower than value (0–99, whole number): the days of the 12 months before `to` (the same period as «the usual», Noah 07.12.2026, Fund B3:
 * Heute said 94, Auswerten 97 because one counted 12 months and the other all years). Never 100: a sample cannot say «higher than every day».
 * null under 100 days (too few to say). Without `to` all days count.
 */
export function shareBelow(table, key, value, to = null) {
  const from = to ? addDays(to, -NORMAL_DAYS) : null;
  const v = [];
  for (const [day, row] of table) {
    if (to && day >= to) continue;
    if (from && day < from) continue;
    const x = fin(row?.[key]);
    if (x != null) v.push(x);
  }
  if (v.length < 100 || !Number.isFinite(value)) return null;
  return Math.min(99, Math.round((v.filter((x) => x < value).length / v.length) * 100));
}

/**
 * How far a value stands from its usual range, in words for the code (not for the screen):
 * 'below' under q1, 'above' over q3, else 'usual'. null without a range or value.
 */
export function placeIn(normal, value) {
  if (!normal || !Number.isFinite(value)) return null;
  return value < normal.q1 ? 'below' : value > normal.q3 ? 'above' : 'usual';
}
