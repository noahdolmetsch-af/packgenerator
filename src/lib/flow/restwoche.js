/**
 * «Rest der Woche verteilen» (Noah «alles umsetzen» 01.01.2027, Impeccable Aktiv): from Thursday, when goals of the week are still open,
 * one quiet line under the week card offers to plan them on the days that are left. It takes the suggestions that weekPlan (flowweek.js)
 * already computes for the Woche page (open goals, the weather, at most two a day) and turns them into plans with ONE tap (Undo 8 s).
 * Nothing is planned by itself. Daily goals are not part of it (they are a daily tick, not a plan). Pure; tested in tests/restwoche.test.js.
 */
import { weekPlan, weekdayOf, prunePlans } from '../flowweek.js';

/** The first weekday (1 Monday … 7 Sunday) from which the line shows. */
export const FROM_WD = 4;
/** At least this many open units, or the line would be noise. */
export const MIN_OPEN = 2;

/**
 * The suggestions that one tap would plan: [{ day, actId }] in day order, and the days left (today included).
 * Empty before Thursday and when fewer than MIN_OPEN are open.
 */
export function restOfWeek({ acts = [], states = [], log = [], today, fixed = [], plans = [], no = [] } = {}) {
  if (!today || weekdayOf(today) < FROM_WD) return { items: [], days: 0 };
  const days = weekPlan({ acts, states, log, today, fixed, plans, no, forecast: null }).days.filter((d) => !d.past);
  const items = days.flatMap((d) => d.items.filter((x) => x.kind === 'sug' && x.why !== 'daily').map((x) => ({ day: d.day, actId: x.actId })));
  return items.length >= MIN_OPEN ? { items, days: days.length } : { items: [], days: days.length };
}

/** The plan list with the items added (a day and activity already planned stays once). */
export function withRest(plans = [], items = [], today) {
  const have = new Set(plans.map((p) => `${p.day}|${p.actId}`));
  return prunePlans([...plans, ...items.filter((i) => !have.has(`${i.day}|${i.actId}`)).map((i) => ({ day: i.day, actId: i.actId }))], today);
}
