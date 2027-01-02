/**
 * «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «1a 2b 3b 4a 5»): one way to put a suggestion into the week.
 * A suggestion proposes only a DAY (2b); a small window asks for day and time (3b) and says when the week is full (4a).
 * The suggestions come from every activity you tick in Aktiv (5), not only from the training plan.
 * Everything here is pure: the window is `ui/PlanSheet.svelte`, the pages write the plan.
 *
 *  fitWeek     does the new session still fit the weekly plan of the week? If not, which open sessions could give way (4a)?
 *  dueActs     the activities of Aktiv that are due: ticked regularly, but not in the shown week and not planned there (5)
 *  sessionOf   the session for the training plan (`training.plan`) with the activity as its sport, so Aktiv ticks it by its entries
 * The planned minutes come from the shared place (`training/wochenzahlen.js`), never from the raw rows.
 */
import { cleanSession } from '../training.js';
import { daySets } from '../flow/hakenhinweise.js';
import { usualFor } from '../flow/usualmin.js';
import { daysBetween, normAct } from '../flow.js';

/** The week may hold this many minutes more than the weekly plan of the training before it counts as full (the same margin as the hint «more time than your plan»). */
export const OVER_MARGIN = 30;
/** An activity needs at least this many ticks in the last 60 days to be suggested: it is yours, not a one-off. */
export const MIN_TICKS = 3;
/** At most this many open sessions are named as «could give way». */
export const YIELD_MAX = 2;

/**
 * Does `addMins` more still fit the week? goalMins: the weekly plan of the training in minutes (null = no goal, nothing is ever full);
 * plannedMins: what the week holds now (the shared «Geplant»); open: the sessions that are still ahead and not done, [{ id, title, day, mins }].
 * → { full: false } or { full: true, over (minutes above the plan), goal (the weekly plan in minutes, so the window can name the number), yield: [{ id, title, day, mins }] } (the fewest, longest open sessions that bring the week back; none when nothing is open).
 */
export function fitWeek({ plannedMins = 0, goalMins = null, addMins = 0, open = [] }) {
  const goal = Number(goalMins) || 0;
  const after = Math.round(Number(plannedMins) || 0) + Math.round(Number(addMins) || 0);
  if (!goal || after < goal + OVER_MARGIN) return { full: false };
  const over = after - goal;
  const list = [...open].filter((x) => x.mins > 0).sort((a, b) => b.mins - a.mins);
  // the smallest single session that is enough; else the longest ones until it is enough (at most YIELD_MAX)
  const single = [...list].reverse().find((x) => x.mins >= over);
  const out = single ? [single] : [];
  if (!single) {
    let sum = 0;
    for (const x of list) {
      if (out.length >= YIELD_MAX) break;
      out.push(x);
      sum += x.mins;
      if (sum >= over) break;
    }
  }
  return { full: true, over, goal, yield: out.map(({ id, title, day, mins }) => ({ id, title, day, mins })) };
}

/**
 * The activities of Aktiv that are due for the week of `monday`, most overdue first: [{ actId, name, mins, since, every }].
 * Due = ticked at least MIN_TICKS times in the last 60 days, the last tick is as long ago as your own usual gap (the median between two ticks) or longer,
 * no tick in the shown week yet, and no session of it in the plan of that week. Paused activities never come. mins: your usual minutes of it (Aktiv › usual).
 * acts/log/tripDayList as `hintsOf` (flow/hakenhinweise.js); sessions: the training plan; usual: the map of `flow/usualmin.js`; nameOf(id) gives the shown name.
 */
export function dueActs({ acts = [], log = [], tripDayList = [], sessions = [], usual = {}, monday, today, nameOf = (id) => id }) {
  const end = daysBetween(monday, today) < 0 ? monday : today; // a coming week counts from its own Monday
  const out = [];
  for (const s of daySets({ acts, log, tripDayList, today })) {
    const days = [...s.days].sort();
    if (days.length < MIN_TICKS) continue;
    const gaps = days.slice(1).map((d, i) => daysBetween(days[i], d)).sort((a, b) => a - b);
    const m = gaps.length >> 1;
    const every = Math.max(1, Math.round(gaps.length % 2 ? gaps[m] : (gaps[m - 1] + gaps[m]) / 2));
    const since = daysBetween(days.at(-1), end);
    if (since < every) continue;
    if (days.some((d) => d >= monday)) continue;
    if (sessions.some((x) => x.sport === s.act.id && x.day >= monday && daysBetween(monday, x.day) < 7)) continue;
    const act = normAct(s.act);
    const u = usualFor(usual, act.id, act);
    out.push({ actId: act.id, name: nameOf(act.id), mins: u.min || u.std, since, every });
  }
  return out.sort((a, b) => b.since / b.every - a.since / a.every);
}

/**
 * The session to write into `training.plan` for a taken suggestion: a session of one of your own sports (sport = the id of the activity in Aktiv),
 * so that its tick there counts it done. The kind is «other»; name, minutes, day and the optional time come from the window.
 */
export const sessionOf = ({ actId, name, mins, day, time = '' }) => cleanSession({ id: '', day, kind: 'other', name, mins, sport: actId, ...(time ? { time } : {}) });
