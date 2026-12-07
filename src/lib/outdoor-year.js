/**
 * «Dein Draussen-Jahr» (Noah «5.1» 06.12.2026, Thread «Die 5 stärksten Funktionen ausbauen»): the look back at the challenge «Draussen» for 31 December.
 * Days reached, time outdoors, the longest run of days in a row, the rainy days you went out anyway, and a suggestion for the next goal from your own numbers.
 * Pure rules, tested in tests/outdoor-year.test.js; the window is lib/home/OutdoorYear.svelte. Nothing is stored here: every number is calculated from the
 * challenge (standing() and allMin() in outdoor.js are the one place for its days and minutes) and the kept daily weather (daydata.js, only a look).
 * Observation, never a verdict: a missed day is not named as a failure; the suggestion is an offer.
 */
import { standing, allMin, MAX_GOAL_MIN } from './outdoor.js';
import { addDays } from './flow.js';

/** A rainy day: 1 mm or more at the home place (the same limit as «rainy days» in wohl.js). */
export const RAIN_MM = 1;
/** The suggestion needs this many decided days; before, there is too little to go by. */
export const SUGGEST_MIN_DAYS = 7;
/** A step up for the next goal, in minutes. */
export const STEP_MIN = 15;

/** The challenge can be looked back at: on its last day (the day so far) and from then on, also when it was ended early. */
export const yearReady = (rec, today) => !!rec?.from && (today >= rec.until || !!rec.stopped);

/**
 * The numbers of the challenge. weather: { 'YYYY-MM-DD': { rainMm } } (the kept daily weather; may be empty).
 * → null without a challenge or before its first day; else
 *   { name, from, until, total, decided, doneN, minutes, bestStreak, best: { day, min } | null, avgMin, rain: { days, out } | null, partial }
 *   decided: days that are over (today counts when the challenge is over); partial: the last day is still running (the numbers are «so far»);
 *   rain: rainy days that are decided, and how many of them were reached; null when no weather is known for any decided day.
 */
export function yearOf(rec, acts, today, weather = {}) {
  const st = standing(rec, acts, today);
  if (!st || st.phase === 'soon') return null;
  const days = st.days.filter((g) => g.state !== 'todo');
  const decidedDays = days.filter((g) => g.state === 'ok' || g.state === 'miss');
  let bestStreak = 0;
  let run = 0;
  let best = null;
  for (const g of days) {
    if (g.state === 'ok') {
      run++;
      bestStreak = Math.max(bestStreak, run);
    } else run = 0;
    if (g.min > 0 && (!best || g.min > best.min)) best = { day: g.day, min: g.min };
  }
  const known = decidedDays.filter((g) => Number.isFinite(weather?.[g.day]?.rainMm));
  const rainy = known.filter((g) => weather[g.day].rainMm >= RAIN_MM);
  const reached = days.filter((g) => g.state === 'ok');
  const sum = reached.reduce((n, g) => n + (g.min ?? 0), 0);
  return {
    name: rec.name,
    from: rec.from,
    until: rec.until,
    total: st.total,
    decided: decidedDays.length,
    doneN: st.doneN,
    minutes: allMin(rec, acts, today),
    bestStreak,
    best,
    avgMin: reached.length ? Math.round(sum / reached.length) : 0,
    rain: known.length ? { days: rainy.length, out: rainy.filter((g) => g.state === 'ok').length } : null,
    partial: st.phase === 'running',
  };
}

/**
 * A suggestion for the next goal from the share of days reached. Never a verdict, only an offer.
 * y: yearOf(); goalMin: the daily goal of this challenge.
 * → null when too few days are decided; else { kind: 'more' | 'same' | 'lighter', goalMin }
 *   90 % and more: a little more (+15); half and more: the same again; less: half (rounded to 15), an easier start.
 */
export function nextGoalOf(y, goalMin) {
  if (!y || !(y.decided >= SUGGEST_MIN_DAYS) || !(goalMin > 0)) return null;
  const share = y.doneN / y.decided;
  if (share >= 0.9) return { kind: 'more', goalMin: Math.min(MAX_GOAL_MIN, goalMin + STEP_MIN) };
  if (share >= 0.5) return { kind: 'same', goalMin };
  return { kind: 'lighter', goalMin: Math.max(STEP_MIN, Math.round(goalMin / 2 / STEP_MIN) * STEP_MIN) };
}

/** The first and last day of a follow-up challenge of 30 days: from the day after the end (or today when that is over), editable in the window. */
export function nextSpan(until, today) {
  const from = today > until ? today : addDays(until, 1);
  return { from, until: addDays(from, 29) };
}
