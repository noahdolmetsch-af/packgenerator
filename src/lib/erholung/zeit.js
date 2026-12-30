/**
 * «Erholungszeit nach langen Tagen» (Noah «alle Ideen 1-9» 29.12.2026, Idee 6 der Liste «Was die App aus deinen Daten schon erkennt»):
 * how many days your resting pulse and your HRV needed after a long day or a big stretch on the bike, taken from YOUR own nights.
 * Pure, no clock, no database: the day table of messwerte.js (`dayTable`: rows with rhr, hrv, sleep, time in seconds) goes in.
 *
 * The yardstick is the one of «Für heute» (`recoveryParts` in form.js: your value against the middle of your 12 months before that day),
 * never a new normal. Two kinds of load, counted by the time you were moving, all sports:
 *   long   a day of LONG_H hours or more
 *   big    a stretch whose last three days hold BIG_H hours or more (a tour of several days, a big weekend)
 * For each kind and each of the next STEPS days after it: the mean distance of the resting pulse (beats) and of the HRV (percent) to your
 * usual, with its standard error. Observation only: going together is not a cause, and no number is guessed.
 *
 * verdict (per kind):
 *   'dip'   the resting pulse stayed at least DIP.rhr beats above, or the HRV at least |DIP.hrv| percent below your usual, and clearly so
 *           (more than two standard errors, at least MIN_DIP loads); `days` = the last day with such a dip
 *   'none'  at least MIN_NONE loads and no dip on any of the days: the body needed no recovery time that shows in the numbers; `days` = 0
 *   'thin'  fewer loads than that: nothing is said
 */
import { shiftDays as addDays } from '../daymath.js';
import { recoveryParts } from '../form.js';

/** A long day: this many hours moving. */
export const LONG_H = 3;
/** A big stretch: this many hours in three days. */
export const BIG_H = 8;
/** The days after a load that are looked at. */
export const STEPS = [1, 2, 3];
/** A dip: the resting pulse this many beats higher, or the HRV this many percent lower (a negative number), than your usual. */
export const DIP = Object.freeze({ rhr: 2, hrv: -8 });
/** A dip needs at least this many loads with a value, no dip is said «none» only from MIN_NONE loads. */
export const MIN_DIP = 8;
export const MIN_NONE = 12;
/** Two loads of one kind lie at least this many days apart (a long stretch counts once, not three times). */
export const GAP = 3;
/** The window: the loads of the last 24 months (older nights say little about today's body). */
export const WINDOW_DAYS = 730;

export const KINDS = ['long', 'big'];

const fin = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const hoursOf = (table, day) => (fin(table.get(day)?.time) ?? 0) / 3600;

/** { mean, se, n } of a list of numbers, or null for an empty list. */
export function stat(list) {
  const v = list.filter((x) => fin(x) != null);
  if (!v.length) return null;
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  const sd = v.length > 1 ? Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / (v.length - 1)) : 0;
  return { mean: Math.round(mean * 10) / 10, se: Math.round((sd / Math.sqrt(v.length)) * 10) / 10, n: v.length };
}

/** The days of one kind of load between `from` and `to`, at least GAP days apart (the first of a long stretch counts). */
export function loadDays(table, kind, from, to) {
  const days = [...table.keys()].filter((d) => d >= from && d <= to).sort();
  const out = [];
  for (const d of days) {
    const hit = kind === 'long' ? hoursOf(table, d) >= LONG_H : hoursOf(table, d) >= 2 && [0, 1, 2].reduce((s, i) => s + hoursOf(table, addDays(d, -i)), 0) >= BIG_H;
    if (!hit) continue;
    if (out.length && d < addDays(out[out.length - 1], GAP)) continue;
    out.push(d);
  }
  return out;
}

/** A dip at one step: { rhr } or { hrv } when the numbers say so, else null. */
function dipOf(rhr, hrv) {
  const r = rhr && rhr.n >= MIN_DIP && rhr.mean >= DIP.rhr && rhr.mean > 2 * rhr.se;
  const h = hrv && hrv.n >= MIN_DIP && hrv.mean <= DIP.hrv && -hrv.mean > 2 * hrv.se;
  return r || h ? { rhr: !!r, hrv: !!h } : null;
}

/**
 * The recovery after one kind of load: { kind, n, steps: [{ k, rhr, hrv, dip }], verdict, days } (see above). cache: the recoveryParts of days already counted.
 * today: the last day that counts as a load is `today − 1 − max step`, so every load has all its days after it.
 */
export function recoveryAfter(table, kind, today, cache = new Map()) {
  const last = addDays(today, -(STEPS[STEPS.length - 1] + 1));
  const loads = loadDays(table, kind, addDays(today, -WINDOW_DAYS), last);
  // recoveryParts counts 365 days back: one call per day, shared by both values and both kinds
  const at = (day, key) => {
    if (!cache.has(day)) cache.set(day, recoveryParts(table, day));
    return cache.get(day).find((p) => p.key === key)?.delta ?? null;
  };
  const steps = STEPS.map((k) => {
    const rhr = stat(loads.map((d) => at(addDays(d, k), 'rhr')));
    const hrv = stat(loads.map((d) => at(addDays(d, k), 'hrv')));
    return { k, rhr, hrv, dip: dipOf(rhr, hrv) };
  });
  const dips = steps.filter((s) => s.dip);
  const n = Math.min(...steps.map((s) => Math.max(s.rhr?.n ?? 0, s.hrv?.n ?? 0)));
  const verdict = dips.length ? 'dip' : n >= MIN_NONE ? 'none' : 'thin';
  return { kind, n: loads.length, steps, verdict, days: dips.length ? dips[dips.length - 1].k : 0 };
}

/** Both kinds: { long, big }. */
export function erholungszeit(table, today) {
  const cache = new Map();
  return { long: recoveryAfter(table, 'long', today, cache), big: recoveryAfter(table, 'big', today, cache) };
}

/**
 * The row that fits a trip or a planned session: a trip of more than one day, or hours of 8 and more, is a big stretch; else a long day.
 * Returns the row of `erholungszeit` or null (thin: nothing to say).
 */
export function rowFor(result, { days = 1, hours = 0 } = {}) {
  const row = days > 1 || hours >= BIG_H ? result?.big : result?.long;
  return row && row.verdict !== 'thin' ? row : null;
}
