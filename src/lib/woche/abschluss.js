/**
 * «Wochen-Abschluss am Sonntag» (Noah 05.11.2026 «Planen 2b»): three lines about the shown week and one tip.
 *   done      what is ticked: sessions and tasks (your to-dos and bike jobs)
 *   open      what stayed open: sessions of days up to today, tasks
 *   move      your own open to-dos and bike jobs of the week: they can slide to next Monday («Move to Monday»)
 * Pure rules, no database, no clock: weekClose gets the days of buildWeek (lib/woche.js). Everything is a suggestion;
 * moveItems changes only the day of the items you leave ticked, and the page offers Undo.
 */
import { shiftDay } from '../training.js';

/** Sunday? (calendar day YYYY-MM-DD, no clock) */
export const isSunday = (day) => new Date(`${day}T12:00:00Z`).getUTCDay() === 0;

const TASKS = ['todo', 'bike'];

/** The counts of one list of entries: { sessions, tasks, n }. */
const count = (list) => {
  const sessions = list.filter((e) => e.kind === 'sport').length;
  const tasks = list.filter((e) => TASKS.includes(e.kind)).length;
  return { sessions, tasks, n: sessions + tasks };
};

/**
 * days: the days of buildWeek ({ day, entries: [{ id, kind, title, done, own }] }); monday and today: YYYY-MM-DD.
 * trips: how many trips stand in the week (week.sums.trips; Noah 08.11.2026 «1-5 a»: a week with a trip is not «nothing planned»).
 * ideas: the bike jobs the week only suggests (not planned, so they are not in `move`); Noah «2b» 27.12.2026: the wrap-up says «1 bike job not planned yet» instead of «no bike job».
 * → { done: { sessions, tasks, n }, open: { sessions, tasks, n }, move: [{ id, title, day, kind }], trips, next: next Monday }
 */
export function weekClose(days = [], monday, today, trips = 0, ideas = 0) {
  const all = days.flatMap((d) => (d.entries ?? []).map((e) => ({ ...e, day: d.day })));
  const mine = all.filter((e) => e.kind === 'sport' || TASKS.includes(e.kind));
  const done = mine.filter((e) => e.done);
  const open = mine.filter((e) => !e.done && (e.kind !== 'sport' || e.day <= today));
  const move = all.filter((e) => e.own && TASKS.includes(e.kind) && !e.done).map((e) => ({ id: e.id, title: e.title, day: e.day, kind: e.kind }));
  return { done: count(done), open: count(open), move, trips, ideas, next: shiftDay(monday, 7) };
}

/**
 * The sessions of the wrap-up from the shared «x of y planned sessions» of the week (training/wochenzahlen.js `planShare`, Noah «a» 14.12.2026), so the wrap-up, the head
 * and Training say the same: done = everything done (in the plan and beyond), open = the planned ones not done yet. The tasks stay as they are.
 */
export function closeWithShare(close, share) {
  if (!close || !share) return close;
  const fix = (c, sessions) => ({ ...c, sessions, n: sessions + c.tasks });
  return { ...close, done: fix(close.done, share.done + share.extra), open: fix(close.open, Math.max(0, share.of - share.done)) };
}

/** The items with the chosen ids put on a day (the time stays); the others are left as they are. */
export const moveItems = (items = [], ids = [], day) => {
  const set = new Set(ids);
  return items.map((x) => (set.has(x.id) ? { ...x, day } : x));
};
