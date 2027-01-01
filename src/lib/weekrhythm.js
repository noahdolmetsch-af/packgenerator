/**
 * «Rhythmus und Vergleiche» (Noah 22.11.2026 «1a 2a 3a 4a 5a», Thread «Alle Sportarten und Erholung», Schritt C und H):
 * what the card «Deine Woche» and the week review say besides the five numbers. Only reading, nothing is saved, observation
 * only (nothing is rated). Pure: no database, no clock. The numbers come from the one calculation of weekcalc.js.
 *
 *   dayDots        the seven days of the week, a dot for each day with a session or a ride; today and the days to come are grey
 *   usualWeek      THE usual week (Noah «3a» 13.12.2026): the middle (median) of the weeks before, up to 12 months (the same days when the week is still running), weeks without anything or marked as a break left out; the band of weekband.js is its middle half
 *   lastYearWeek   the same week one year before (52 weeks back, same weekday), only when it holds anything
 *   answerLines    «Wi gaht's?» of the week: one line per area from 3 answers, every scale question on its own, and on how many days
 */
import { shiftDay } from './training.js';
import { weekCalcAll } from './weekcalc.js';

/** The weeks before that make the «usual week»: up to 12 months (52 weeks), like «üblich» everywhere (Noah «a» 16.12.2026 on «12 Monate statt 26 Wochen»;
 *  13.12.2026 «3a»: half a year; before: the mean of the 4 weeks before), the same weeks as the band under the five numbers. */
export const USUAL = 52;
/** An area or a question needs this many answers in the week before it is evaluated (Noah 22.11.2026: «nur ab 3 Antworten»). */
export const MIN_ANSWERS = 3;

/** The setting with the weeks marked as a break (Noah 22.11.2026, Schritt I): a list of Mondays. A break week does not count in «your usual week». */
export const PAUSE_KEY = 'week.pauses';
const MAX_PAUSES = 200;
/** The Mondays of the setting, cleaned: only real days, no double, oldest first. */
export const pausesOf = (value) => (Array.isArray(value) ? [...new Set(value.filter((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort().slice(-MAX_PAUSES) : []);
/** The list with a Monday marked (on) or taken back (off). Never changes the input. */
export const withPause = (list, monday, on) => pausesOf(on ? [...pausesOf(list), monday] : pausesOf(list).filter((d) => d !== monday));

/** The middle value of a list (nearest rank, a real week of yours): the rule of the band in weekband.js and of normal.js. */
const middle = (xs) => {
  const v = [...xs].sort((a, b) => a - b);
  return v[Math.min(v.length - 1, Math.max(0, Math.round(0.5 * (v.length - 1))))];
};
const mean = (xs) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null);
const round1 = (x) => Math.round(x * 10) / 10;
const nothing = (w) => !w.n && !w.km && !w.hm;

/**
 * The days of the week. → { dots: [{ day, active, future, today }], active, of }
 * `of` is the number of days that count (Monday up to today, at most 7): a running week is not judged by days that did not come yet.
 */
export function dayDots(calc, monday, today) {
  const on = new Set(calc?.days ?? []);
  const dots = Array.from({ length: 7 }, (_, i) => {
    const day = shiftDay(monday, i);
    return { day, active: on.has(day), future: day > today, today: day === today };
  });
  const counted = dots.filter((d) => !d.future);
  return { dots, active: counted.filter((d) => d.active).length, of: counted.length };
}

/**
 * The weeks before that count for «usual»: up to USUAL weeks back (the same days, Monday to `upto`, when the week is still running); weeks marked as a break
 * (data.pauses, Schritt I) and weeks with nothing at all are left out. → the weekCalcAll rows, newest first.
 */
export function usualWeeks(data, monday, upto = shiftDay(monday, 6)) {
  const off = (m) => shiftDay(upto, -(Date.parse(`${monday}T12:00:00Z`) - Date.parse(`${m}T12:00:00Z`)) / 864e5);
  const paused = new Set(pausesOf(data?.pauses));
  const weeks = [];
  for (let i = 1; i <= USUAL; i++) {
    const m = shiftDay(monday, -7 * i);
    if (paused.has(m)) continue;
    const w = weekCalcAll(data, m, off(m));
    if (!nothing(w)) weeks.push(w);
  }
  return weeks;
}

/**
 * The usual week: the middle of the weeks before (usualWeeks), so one long holiday week or one rest week does not pull it. Fewer than two weeks → null (no «usual» yet).
 * → { secs, km, hm, n, days, weeks } or null
 */
export function usualWeek(data, monday, upto = shiftDay(monday, 6)) {
  const weeks = usualWeeks(data, monday, upto);
  if (weeks.length < 2) return null;
  return {
    secs: Math.round(middle(weeks.map((w) => w.secs))),
    km: round1(middle(weeks.map((w) => w.km))),
    hm: Math.round(middle(weeks.map((w) => w.hm))),
    n: round1(middle(weeks.map((w) => w.n))),
    days: round1(middle(weeks.map((w) => w.days.length))),
    weeks: weeks.length,
  };
}

/** The same week one year before (52 weeks back, so Monday stays Monday), or null when it holds nothing (Noah 22.11.2026 «H»). */
export function lastYearWeek(data, monday, upto = shiftDay(monday, 6)) {
  const w = weekCalcAll(data, shiftDay(monday, -364), shiftDay(upto, -364));
  return nothing(w) ? null : { monday: shiftDay(monday, -364), secs: w.secs, km: w.km, hm: w.hm, n: w.n, days: w.days.length };
}

/** The answers of «Wi gaht's?» that are numbers on a scale, within the days. */
const scaleIn = (answers, from, to) => (answers ?? []).filter((a) => a?.kind === 'scale' && Number.isFinite(Number(a.value)) && a.day >= from && a.day <= to);
const areaOf = (a) => a.area || String(a.qid).split('.')[0] || 'eigene';

/**
 * The answers of the week. → { areas: [{ area, n, mean, prev }], questions: [{ qid, n, mean, prev }], days, of }
 *   areas      one line per area with at least MIN_ANSWERS scale answers in the week, most answers first; prev = the mean of the week before
 *   questions  every scale question answered in the week, also with 1–2 answers (`few: true`, then no mean shown), most answers first
 *   days       on how many days of the week there was any answer; of = the days that count (Monday to `upto`)
 */
export function answerLines(answers, monday, upto = shiftDay(monday, 6)) {
  const end = shiftDay(monday, 6) < upto ? shiftDay(monday, 6) : upto;
  const pm = shiftDay(monday, -7);
  const pe = shiftDay(end, -7);
  const now = scaleIn(answers, monday, end);
  const before = scaleIn(answers, pm, pe);
  const group = (list, key) => {
    const m = new Map();
    for (const a of list) m.set(key(a), [...(m.get(key(a)) ?? []), Number(a.value)]);
    return m;
  };
  const prevOf = (m, k) => (m.get(k)?.length >= MIN_ANSWERS ? round1(mean(m.get(k))) : null);
  const byArea = group(now, areaOf);
  const prevArea = group(before, areaOf);
  const byQ = group(now, (a) => a.qid);
  const prevQ = group(before, (a) => a.qid);
  const areas = [...byArea.entries()]
    .filter(([, v]) => v.length >= MIN_ANSWERS)
    .map(([area, v]) => ({ area, n: v.length, mean: round1(mean(v)), prev: prevOf(prevArea, area) }))
    .sort((a, b) => b.n - a.n || a.area.localeCompare(b.area));
  const questions = [...byQ.entries()]
    .map(([qid, v]) => ({ qid, n: v.length, few: v.length < MIN_ANSWERS, mean: v.length < MIN_ANSWERS ? null : round1(mean(v)), prev: prevOf(prevQ, qid) }))
    .sort((a, b) => b.n - a.n || a.qid.localeCompare(b.qid));
  const days = new Set((answers ?? []).filter((a) => a?.day >= monday && a.day <= end).map((a) => a.day)).size;
  const of = Math.round((Date.parse(`${end}T12:00:00Z`) - Date.parse(`${monday}T12:00:00Z`)) / 864e5) + 1;
  return { areas, questions, days, of };
}
