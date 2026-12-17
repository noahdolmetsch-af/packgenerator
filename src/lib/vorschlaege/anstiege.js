/**
 * «Anstiege» for the suggested tours (Noah «1a und b» 17.12.2026, sketch «Beste Tourenplanung», building block B): every tour gets
 * the list of its climbs, not only a GPX route in «Tour planen». The rule is the one of the plan view (route/routeclimbs.js
 * `planClimbs`, built on race/climbs-lib.js); this file only adds what a suggested tour has: the ground on the climb (data `cls`,
 * one letter per height sample) and the time up at your pace (`hoursOf`). No new data: the heights are the ones of the profile.
 * Pure functions, tests in tests/vorschlaege-anstiege.test.js.
 */
import { planClimbs } from '../route/routeclimbs.js';
import { sortClimbs, climbTotals } from '../race/climbs-lib.js';
import { coarseOfTour } from './steil.js';
import { hoursOf } from './regeln.js';

export { sortClimbs, climbTotals };

/** A climb of a day tour counts from this many metres up (the plan view's default). */
export const MIN_GAIN = 50;
/** Climbs shown before «Show all». */
export const SHORT = 5;

/**
 * The share of single trail (s), gravel or path (u) and asphalt (p) between two km of the tour, in percent, from the letter per sample
 * of `cls`. null when the tour has no ground data. The shares add up to 100 (rounded, the rest goes to the largest).
 */
export function groundOf(tour, fromKm, toKm) {
  const cls = String(tour?.cls ?? '');
  const km = Number(tour?.km);
  if (cls.length < 2 || !(km > 0) || !(toKm > fromKm)) return null;
  const per = km / (cls.length - 1);
  const a = Math.max(0, Math.floor(fromKm / per));
  const b = Math.min(cls.length - 1, Math.ceil(toKm / per));
  const count = { s: 0, u: 0, p: 0 };
  let n = 0;
  for (let i = a; i <= b; i++) {
    if (count[cls[i]] == null) continue;
    count[cls[i]]++;
    n++;
  }
  if (!n) return null;
  const out = { s: Math.round((count.s / n) * 100), u: Math.round((count.u / n) * 100), p: Math.round((count.p / n) * 100) };
  const diff = 100 - (out.s + out.u + out.p);
  if (diff) {
    const big = Object.keys(out).reduce((x, y) => (out[y] > out[x] ? y : x));
    out[big] += diff;
  }
  return out;
}

/**
 * The climbs of a suggested tour, each { n, key, fromKm, toKm, lengthKm, gain, low, top, avg, max, maxAt, score, level, ground, hours }
 * with `hours` the time up at your pace (`pace` as `hoursOf` takes it, else the standard pace) and `ground` from `groundOf`.
 * Numbered along the tour.
 */
export function anstiegeOfTour(tour, { pace = null, minGain = MIN_GAIN } = {}) {
  const profile = coarseOfTour(tour);
  if (profile.length < 3) return [];
  // the plan view cuts the flat run-in off a climb after it found it, so a climb can end up a few metres under the minimum: the sentence
  // «at least 50 m up» must hold for every line, so those drop out and the rest is numbered again
  return planClimbs({ route: { profile }, minGain })
    .filter((c) => c.gain >= minGain)
    .map((c, i) => ({
      ...c,
      n: i + 1,
      ground: groundOf(tour, c.fromKm, c.toKm),
      hours: hoursOf({ km: c.lengthKm, up: c.gain }, pace),
    }));
}

/** The one line over the list: «3 climbs · 640 m up in them · longest 4.2 km», as numbers for the page to put into words. */
export function summaryOf(list) {
  if (!list.length) return null;
  const sum = climbTotals(list, 0);
  return { n: sum.n, gain: sum.gain, longestKm: sum.longest.lengthKm, steepestMax: sum.steepest.max, hardest: sum.hardest };
}
