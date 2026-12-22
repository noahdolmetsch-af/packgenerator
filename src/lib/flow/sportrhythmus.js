/**
 * «Rhythmus einer Sportart» (Klicktest Auswerten 21.12.2026 B2, Noah «alle reparaturen und vorschläge»): how often, how regularly and on which
 * weekdays one sport happens, from its units over the last 26 weeks (the units of Auswerten, einheiten.js). Only looking: nothing is rated.
 * → { weeks, n, activeWeeks, perWeek, gapDays, streak, bestStreak, byDay[7] (Monday first), topDay } or null when there are fewer than 3 units.
 */
import { addDays, daysBetween } from '../flow.js';
import { mondayOf } from './auswertung.js';

export const RHYTHM_WEEKS = 26;
export const RHYTHM_MIN = 3;

const median = (v) => {
  const s = [...v].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

export function rhythmOf(units = [], today) {
  const monNow = mondayOf(today);
  const first = addDays(monNow, -7 * (RHYTHM_WEEKS - 1));
  const mine = units.filter((u) => u?.day && u.day >= first && u.day <= today);
  if (mine.length < RHYTHM_MIN) return null;
  const days = [...new Set(mine.map((u) => u.day))].sort();
  const weekSet = new Set(mine.map((u) => mondayOf(u.day)));
  const gaps = [];
  for (let i = 1; i < days.length; i++) gaps.push(daysBetween(days[i - 1], days[i]));
  // weeks in a row with at least one unit: the running one counts when this week has none yet but last week had
  let streak = 0;
  let w = weekSet.has(monNow) ? monNow : addDays(monNow, -7);
  while (weekSet.has(w)) {
    streak++;
    w = addDays(w, -7);
  }
  let best = 0;
  let run = 0;
  for (let i = 0; i < RHYTHM_WEEKS; i++) {
    run = weekSet.has(addDays(first, 7 * i)) ? run + 1 : 0;
    best = Math.max(best, run);
  }
  const byDay = Array(7).fill(0);
  for (const u of mine) byDay[daysBetween(mondayOf(u.day), u.day)]++;
  const top = Math.max(...byDay);
  return {
    weeks: RHYTHM_WEEKS,
    n: mine.length,
    activeWeeks: weekSet.size,
    perWeek: Math.round((mine.length / RHYTHM_WEEKS) * 10) / 10,
    gapDays: gaps.length ? Math.round(median(gaps)) : null,
    streak,
    bestStreak: best,
    byDay,
    topDay: top > 0 ? byDay.indexOf(top) : null,
  };
}
