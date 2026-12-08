/**
 * «Aufbau bis zum Rennen»: the hours of every week from today to the race, calculated BACKWARDS from the race
 * and checked FORWARDS against how much you really train today. Pure: no database, no clock, no texts.
 *
 * Why two directions (the idea to learn here):
 *   1. From the race back: the race week is short, before it comes the taper (fewer hours so the legs are fresh),
 *      before that the peak week (the most hours). Going further back every week is a little smaller than the
 *      next one (each week `ramp` less, 8 % by default), and every fourth week is an easier one.
 *      This curve says what the plan WANTS.  → `want`
 *   2. From today forward: you can only add so much per week without getting hurt: what you do now plus `ramp`
 *      each week.  This curve says what you CAN.  → `cap`
 *   3. Each week takes the smaller of the two (`Math.min`). Where the two meet, the plan is realistic. If `can`
 *      stays under `want` until the peak, the peak is lower than wished: the plan says so (verdict 'short').
 *
 * This is a suggestion: the new numbers never overwrite the week plan by themselves (the page asks first).
 * Days are calendar days (YYYY-MM-DD).
 */
import { shiftDay, mondayOf } from '../training.js';

export const RAMP = 0.08; // at most 8 % more hours than the week before
export const EASY_EVERY = 4; // every fourth week is easier …
export const EASY_FACTOR = 0.7; // … 70 % of what the week would be
export const RACE_FACTOR = 0.4; // the race week itself: 40 % of the peak (as in «Trainingspläne»)

/** How many weeks of taper before the race: a short race 1, a long one 2, an ultra 3. km = the race's length, null = unknown (2). */
export function taperWeeks(km) {
  if (!(km > 0)) return 2;
  return km < 150 ? 1 : km <= 600 ? 2 : 3;
}

/** The hours of the taper weeks as a share of the peak, the week next to the race first: 70 %, then 85 %, then 90 %. */
const TAPER = [0.7, 0.85, 0.9];

/** Hours rounded to half hours. */
const half = (h) => Math.round(h * 2) / 2;

/** The Mondays from this week to the race week: ['2026-12-07', …, race week]. Empty when the race day is not after today. */
export function raceWeeks(today, race) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(race ?? '')) || race <= today) return [];
  const out = [];
  for (let m = mondayOf(today); m <= mondayOf(race); m = shiftDay(m, 7)) out.push(m);
  return out;
}

/** What you train now: the mean of the hours of the last weeks (full weeks, newest last). 0 when there is nothing. */
export function currentLevel(hoursOfWeeks = []) {
  const v = hoursOfWeeks.map(Number).filter((x) => Number.isFinite(x) && x >= 0).slice(-4);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
}

/**
 * The plan.
 *   today, race    calendar days; the race day must lie after today
 *   peak           the hours of the peak week you wish for
 *   current        the hours you train now (see currentLevel); 0 or missing = unknown, nothing holds the plan back
 *   km             the race's length (for the taper)
 *   ramp           the most you add from one week to the next (0.08 = 8 %)
 * → { verdict, peakWish, peakHours, weeks: [{ monday, kind, hours }] }
 *   kind: 'build' | 'easy' | 'peak' | 'taper' | 'race'
 *   verdict: 'ready'  you train as much as the plan needs from the start (or more)
 *            'steady' it works out, but you have to add a little every week
 *            'short'  the weeks are too few for the peak you wish: peakHours is lower than peakWish
 *            'late'   too late for a build-up (fewer than two weeks before the taper): only taper and race week
 *            'none'   no race day after today
 */
export function aufbau({ today, race, peak, current = 0, km = null, ramp = RAMP }) {
  const mondays = raceWeeks(today, race);
  const wish = Number(peak) > 0 ? Number(peak) : 0;
  if (!mondays.length || !wish) return { verdict: 'none', peakWish: wish, peakHours: 0, weeks: [] };

  const n = mondays.length;
  const t = Math.min(taperWeeks(km), Math.max(0, n - 1)); // never more taper than weeks
  const m = n - 1 - t; // the weeks before the taper: the build, its last one is the peak
  const weeks = [];

  // 1. backwards from the peak: want[i] is what week i would need
  const want = [];
  for (let i = m - 1; i >= 0; i--) want[i] = i === m - 1 ? wish : want[i + 1] / (1 + ramp);

  // 2. forwards from today: cap[i] is the most you can do in week i
  const has = current > 0;
  const cap = [];
  for (let i = 0; i < m; i++) cap[i] = has ? (i === 0 ? current : cap[i - 1]) * (1 + ramp) : Infinity;

  // 3. every week takes the smaller one (but never less than you already do, up to the peak you wish: no plan
  //    sends you back); every fourth week back from the peak is an easier one
  const floor = has ? Math.min(current, wish) : 0;
  const level = want.map((w, i) => Math.min(Math.max(w, floor), cap[i]));
  for (let i = 0; i < m; i++) {
    const easy = m - 1 - i > 0 && (m - 1 - i) % EASY_EVERY === EASY_EVERY - 1;
    weeks.push({ monday: mondays[i], kind: i === m - 1 ? 'peak' : easy ? 'easy' : 'build', hours: half(level[i] * (easy ? EASY_FACTOR : 1)) });
  }
  const peakHours = m > 0 ? half(level[m - 1]) : 0;

  // the taper and the race week hang on the peak you really reach, not on the wish
  const base = m > 0 ? level[m - 1] : has ? current : wish;
  for (let k = 0; k < t; k++) weeks.push({ monday: mondays[m + k], kind: 'taper', hours: half(base * TAPER[t - 1 - k]) });
  weeks.push({ monday: mondays[n - 1], kind: 'race', hours: half(base * RACE_FACTOR) });

  const verdict = m < 2 ? 'late' : peakHours < wish - 0.25 ? 'short' : !has || want[0] <= current ? 'ready' : 'steady';
  return { verdict, peakWish: wish, peakHours, weeks };
}
