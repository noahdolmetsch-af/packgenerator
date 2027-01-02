/**
 * «Woche planen einfacher» (Noah «1-6a» 07.12.2026, `docs/decisions/woche-planen-einfach.md`): the start of the planner is «Wie meistens».
 * The app looks at what you ticked in Aktiv in the last four weeks and proposes the same week: the weekdays you usually do an activity,
 * at your usual time and for your usual minutes, together about the volume of a usual week. Everything here is pure (no database, no clock);
 * the page reads the ticks and writes the plan (`einplanen.js` `sessionOf`, the window `ui/PlanSheet.svelte`).
 *
 *  usualWeek      the proposals of the week of `monday`: [{ actId, name, day, time, mins, weeks }] (weeks = in how many of the last 4 weeks that weekday held a tick)
 *  usualWeekMins  «üblich»: the median of the Erledigt minutes of the last 4 full weeks, taken from the shared week numbers (`wochenzahlen.js` doneWeek), never recalculated
 *  paletteOf      «Meine Aktivitäten»: every activity you can put into the week by pulling it onto a day, the ones you tick most often first, with your usual minutes and time
 *  weekState      the one line of the page: planned against usual and goal, and the word for it (no percentage)
 */
import { addDays, daysBetween, entriesFor, normAct } from '../flow.js';
import { usualFor } from '../flow/usualmin.js';
import { doneWeek } from './wochenzahlen.js';

/** How many weeks the app looks back. */
export const WEEKS = 4;
/** A weekday is proposed when it held a tick in at least this many of the weeks (half of them). */
export const MIN_WEEKS = 2;
/** A usual time is named only when the start times of those ticks lie within this many minutes. */
export const TIME_SPREAD = 90;
/** The proposal may hold this much more than a usual week before the rarest items are left out (a little room, like the hint «more time than your plan»). */
export const VOLUME_ROOM = 1.1;
/** The week counts as «mehr als sonst» only above this share of the usual week (no hint for a few minutes more). */
export const MORE_SHARE = 1.2;
/** Rings that are proposed: sport, mind and recovery; the «Alltag» habits (tooth brushing) are no sport and never come. */
const RINGS = ['move', 'mind', 'rest'];
/** A bike activity is known by its name (the same way `training/mix.js` knows a strength or game session): Velo draussen, Indoor-Velo, Rennrad, MTB, Gravel, Zwift. */
export const BIKE_RE = /velo|bike|rennrad|\bmtb\b|gravel|zwift|cycling/i;

const median = (list) => {
  const s = [...list].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const dow = (day) => (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7; // 0 = Monday
const pad = (n) => String(n).padStart(2, '0');
export const hhmm = (mins) => `${pad(Math.floor(mins / 60) % 24)}:${pad(Math.round(mins % 60))}`;

/**
 * The start of a tick in minutes since midnight (device time), or null. A tick of the watch or Strava stands at its start; a tick made by hand or by
 * the timer stands at the END of the session, so the minutes it holds are taken off.
 */
export function startOf(e) {
  if (!e?.at) return null;
  const d = new Date(e.at);
  if (Number.isNaN(d.getTime())) return null;
  const end = d.getHours() * 60 + d.getMinutes();
  const ended = !['strava', 'fitbit'].includes(e.via);
  return Math.max(0, ended && Number(e.min) > 0 ? end - Number(e.min) : end);
}
const quarter = (m) => Math.round(m / 15) * 15;

/**
 * The proposals of the week starting `monday`: for each activity and weekday that held a tick in MIN_WEEKS of the last WEEKS weeks
 * (the weeks before `monday`, the last of them up to `today`). Most often ticked first, then by day.
 * Activities set to «Nur abhaken» get no proposal (they have no time to plan).
 * acts/log/tripDayList: as `hintsOf`; usual: the map of `flow/usualmin.js`; nameOf(id): the shown name;
 * sessions: the training plan (a day already holding a session of the activity gets no proposal); free: days without proposals (holidays with a pause), YYYY-MM-DD list;
 * usualMins: the usual week in minutes (null = no volume limit); if the proposals hold clearly more, the rarest ones are left out until it fits.
 * fixedMins: what the week holds already (the plan, the shared «Geplant»): it takes room from the usual week first, so the proposals are never put on top of a full week
 * (Noah «alle lösen» 02.01.2027, `docs/decisions/woche-planen-funde.md`); a plan above the usual week leaves room for mind and recovery only, no sport.
 * A ride of the plan (a session of kind 'bike', which carries no sport) counts for a bike activity on the same day: no second ride is proposed (BIKE_RE on the name).
 */
export function usualWeek({ acts = [], log = [], tripDayList = [], usual = {}, sessions = [], free = [], monday, today, nameOf = (id) => id, usualMins = null, fixedMins = 0 }) {
  const from = addDays(monday, -7 * WEEKS);
  const to = addDays(monday, -1) > today ? today : addDays(monday, -1);
  const out = [];
  for (const raw of acts) {
    const act = normAct(raw);
    if (act.paused || !RINGS.includes(act.ring)) continue;
    const ticks = entriesFor(act, log, tripDayList).filter((e) => e.day >= from && e.day <= to);
    const byDow = new Map(); // weekday → Map(week index → ticks of that day)
    for (const e of ticks) {
      const w = Math.floor(daysBetween(from, e.day) / 7);
      const d = dow(e.day);
      if (!byDow.has(d)) byDow.set(d, new Map());
      byDow.get(d).set(w, [...(byDow.get(d).get(w) ?? []), e]);
    }
    const u = usualFor(usual, act.id, act);
    if (u.only) continue; // «Nur abhaken» (cold water): ticked, but there is no time to plan
    for (const [d, weeks] of byDow) {
      if (weeks.size < MIN_WEEKS) continue;
      const day = addDays(monday, d);
      if (free.includes(day)) continue;
      if (sessions.some((s) => s.sport === act.id && s.day === day)) continue;
      if (BIKE_RE.test(nameOf(act.id)) && sessions.some((s) => s.kind === 'bike' && s.day === day)) continue;
      const all = [...weeks.values()].flat();
      const mins = Math.round(median(all.map((e) => Number(e.min) || u.min)));
      const starts = [...weeks.values()].map((es) => startOf(es[0])).filter((m) => m != null);
      const ok = starts.length >= MIN_WEEKS && Math.max(...starts) - Math.min(...starts) <= TIME_SPREAD;
      out.push({ actId: act.id, name: nameOf(act.id), day, time: ok ? hhmm(quarter(median(starts))) : '', mins, weeks: weeks.size, ring: act.ring });
    }
  }
  out.sort((a, b) => b.weeks - a.weeks || a.day.localeCompare(b.day) || a.name.localeCompare(b.name));
  if (usualMins > 0) {
    // the volume of the usual week: what the week holds already plus all proposals must fit; the rarest SPORT items give way until it does (mind and recovery items stay).
    // Counting everything keeps the list steady while you take items one by one: what you take moves from «proposals» to «plan», the sum stays the same.
    const room = usualMins * VOLUME_ROOM;
    let sum = Math.max(0, Number(fixedMins) || 0) + out.reduce((a, x) => a + x.mins, 0);
    for (let i = out.length - 1; i >= 0 && sum > room; i--) {
      if (out[i].ring !== 'move') continue;
      sum -= out[i].mins;
      out.splice(i, 1);
    }
  }
  return out.sort((a, b) => a.day.localeCompare(b.day) || (a.time || '99').localeCompare(b.time || '99')).map(({ ring, ...x }) => x);
}

/**
 * «üblich»: the median of the Erledigt minutes of the last WEEKS full weeks before `monday` (a week counts when its Sunday is not after `today`),
 * from the shared week numbers. `data` as `loadWeekData`; `done` is only for tests. → { mins, weeks } (mins null while there is no full week with a tick).
 */
export function usualWeekMins(data, { monday, today, done = doneWeek }) {
  const mins = [];
  for (let k = 1; k <= WEEKS + 2 && mins.length < WEEKS; k++) {
    const mon = addDays(monday, -7 * k);
    if (addDays(mon, 6) > today) continue;
    const d = done(data, mon);
    if (d) mins.push(d.mins);
  }
  const live = mins.filter((m) => m > 0);
  return { mins: live.length ? Math.round(median(mins)) : null, weeks: mins.length };
}

/**
 * The line of the page: { planned, usual, goal, word } — word: 'more' (clearly more than a usual week, above MORE_SHARE), 'less', 'usual', or '' (nothing to compare).
 * No percentage: «Eingeplant 10 h 38, üblich 10 h 50» says it, the word only where it helps.
 */
export function weekState({ plannedMins = 0, usualMins = null, goalMins = null }) {
  const planned = Math.round(Number(plannedMins) || 0);
  const usual = usualMins > 0 ? Math.round(usualMins) : null;
  const goal = goalMins > 0 ? Math.round(goalMins) : null;
  let word = '';
  if (usual) word = planned > usual * MORE_SHARE ? 'more' : planned < usual / MORE_SHARE ? 'less' : 'usual';
  return { planned, usual, goal, word };
}

/** How far back the palette looks for what you tick most often (the same 60 days as the hints of Aktiv). */
export const PALETTE_DAYS = 60;

/**
 * «Meine Aktivitäten» (Noah «6a» 07.12.2026: pull any sport into the week): every activity of Aktiv that is not paused, no «Alltag» habit and not «Nur abhaken»,
 * the ones ticked most often in the last 60 days first, then by name. → [{ actId, name, mins, time, ticks }]: your usual minutes (the median of the ticks that hold some,
 * else the usual minutes of the sport) and your usual start time (the median start when the starts lie within TIME_SPREAD, else ''), to preselect in the window.
 */
export function paletteOf({ acts = [], log = [], tripDayList = [], usual = {}, today, nameOf = (id) => id }) {
  const from = addDays(today, -(PALETTE_DAYS - 1));
  const out = [];
  for (const raw of acts) {
    const act = normAct(raw);
    if (act.paused || !RINGS.includes(act.ring)) continue;
    const u = usualFor(usual, act.id, act);
    if (u.only) continue;
    const ticks = entriesFor(act, log, tripDayList).filter((e) => e.day >= from && e.day <= today);
    const withMin = ticks.map((e) => Number(e.min)).filter((m) => m > 0);
    const starts = ticks.map(startOf).filter((m) => m != null);
    const ok = starts.length >= MIN_WEEKS && Math.max(...starts) - Math.min(...starts) <= TIME_SPREAD;
    out.push({ actId: act.id, name: nameOf(act.id), mins: withMin.length ? Math.round(median(withMin)) : u.min, time: ok ? hhmm(quarter(median(starts))) : '', ticks: new Set(ticks.map((e) => e.day)).size });
  }
  return out.sort((a, b) => b.ticks - a.ticks || a.name.localeCompare(b.name));
}
