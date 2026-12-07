/**
 * «Woche planen»: everything the week reads, in one query (lib/woche.js builds the week from it).
 * The training plan, Aktiv's fixed dates, trips, bike care and the outside calendar stay where they
 * live; this only reads them. Google Kalender und Aufgaben (Paket B): db.gEvents and db.gTasks (Dexie 15) and
 * the agenda setting, turned into the week by googleWeek (lib/woche.js).
 */
import { liveQuery } from 'dexie';
import { db } from '../db.js';
import { ITEMS_KEY, TIMES_KEY, timesOf, AWAY_KEY, HIDE_KEY, NO_KEY, SG_OPEN_KEY, SG_OFF_KEY, SG_NEVER_KEY, SEASON_KEY, neverOf, PLANNED_KEY, CAL_KEY, itemsOf, awayOf, calEntries } from '../woche.js';
import { PLAN_KEY as TRAIN_KEY, GOAL_KEY, planOf, goalOf } from '../training.js';
import { WEEKPLAN_KEY, weekHours } from '../training/wochenplan.js';
import { FIXED_KEY, PLAN_KEY as FLOW_PLAN_KEY, fixedList } from '../flowweek.js';
import { sortBikes } from '../bikes.js';
import { withVisits } from '../workshop.js';
import { bikeCare } from '../readiness.js';
import { AGENDA_KEY } from '../agenda.js';
import { SP_KEY, prefsOf as spOf } from '../spielerplus.js';
import { liteAll } from '../actlite.js';
import { TEMPLATES_KEY, templatesOf } from '../tag/vorlage.js';
import { readAll } from '../sharedread.js';
import { USUAL_KEY, usualMap } from '../flow/usualmin.js';

const shiftBack = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) - n * 864e5).toISOString().slice(0, 10);

/** How far the weeks can be browsed in both directions (the ticks and rides read for it); the plan keeps 120 days, own dates 60. */
export const BROWSE_DAYS = 400;
export const BROWSE_WEEKS = Math.floor(BROWSE_DAYS / 7);

const KEYS = [AGENDA_KEY, ITEMS_KEY, TIMES_KEY, AWAY_KEY, HIDE_KEY, NO_KEY, SG_OPEN_KEY, SG_OFF_KEY, SG_NEVER_KEY, SEASON_KEY, PLANNED_KEY, CAL_KEY, TRAIN_KEY, GOAL_KEY, WEEKPLAN_KEY, FIXED_KEY, FLOW_PLAN_KEY, SP_KEY, TEMPLATES_KEY, USUAL_KEY];

/** The raw sources of the week (a liveQuery); today: YYYY-MM-DD for the bike care. */
export function weekQuery(today) {
  return liveQuery(async () => {
    const [sets, trips, acts, flowActs, bikes, tasks, visits, gEvents, gTasks, flowLog, book, outdoorHealth] = await Promise.all([
      db.settings.where('key').anyOf(KEYS).toArray(),
      readAll(db, 'trips'),
      liteAll(db),
      db.flowActs.toArray(),
      db.bikes.toArray(),
      readAll(db, 'maintenance'),
      readAll(db, 'visits'),
      // Google's copy on this device (Paket B); a week back to two months ahead, so the whole table is small
      db.gEvents ? db.gEvents.toArray() : [],
      db.gTasks ? db.gTasks.toArray() : [],
      // Klick-Rundgang 22.10.2026 H22: what was ticked in Aktiv shows in the week; «Woche beliebig blättern» (30.11.2026): any week within BROWSE_DAYS
      db.flowLog.where('day').between(shiftBack(today, BROWSE_DAYS), shiftBack(today, -BROWSE_DAYS), true, true).toArray(),
      // rides by hand or from a file count in «last week» too (Klick-Rundgang: «keine» although 46 km were ridden)
      db.kmBook.where('date').between(shiftBack(today, BROWSE_DAYS), today, true, true).toArray(),
      // the outdoor workouts of the watch count for the challenge «Outdoors» (outdoor.js withWatch), a day of it is enough here
      db.healthDays ? db.healthDays.where('date').aboveOrEqual(shiftBack(today, 2)).toArray().catch(() => []) : [],
    ]);
    const s = Object.fromEntries(sets.map((x) => [x.key, x.value]));
    const care = sortBikes(bikes)
      .filter((b) => !b.archived && !b.sold)
      .flatMap((b) => (bikeCare(withVisits(b, visits), { tasks, visits, today })?.rows ?? []).map((r) => ({ bikeId: b.id, bikeName: b.name, key: r.key, part: r.part, name: r.name })));
    return {
      bikeCount: bikes.filter((b) => !b.archived && !b.sold).length,
      items: itemsOf(s[ITEMS_KEY]),
      rawItems: Array.isArray(s[ITEMS_KEY]) ? s[ITEMS_KEY] : [],
      times: timesOf(s[TIMES_KEY]),
      away: awayOf(s[AWAY_KEY]),
      hide: Array.isArray(s[HIDE_KEY]) ? s[HIDE_KEY] : [],
      sgOpen: s[SG_OPEN_KEY] === true,
      seasons: s[SEASON_KEY] ?? null,
      sgNever: neverOf(s[SG_NEVER_KEY]),
      sgOff: Array.isArray(s[SG_OFF_KEY]) ? s[SG_OFF_KEY] : [],
      no: Array.isArray(s[NO_KEY]) ? s[NO_KEY] : [],
      planned: typeof s[PLANNED_KEY] === 'string' ? s[PLANNED_KEY] : null,
      cal: calEntries(s[CAL_KEY]),
      sessions: planOf(s[TRAIN_KEY]),
      goal: goalOf(s[GOAL_KEY]),
      goalHours: weekHours({ goal: s[GOAL_KEY], weekplan: s[WEEKPLAN_KEY] ?? null }, today), // one hours goal: the weekly plan's, else the training goal's while it lasts
      fixed: fixedList(s[FIXED_KEY]),
      plans: Array.isArray(s[FLOW_PLAN_KEY]) ? s[FLOW_PLAN_KEY] : [],
      trips: trips.filter((tr) => tr.startDate && !tr.skipped).map((tr) => ({ id: tr.id, title: tr.title ?? tr.name ?? '', startDate: tr.startDate, days: tr.days })),
      acts,
      outdoorHealth,
      flowActs,
      flowLog,
      book,
      care,
      google: { events: gEvents, tasks: gTasks, prefs: s[AGENDA_KEY] },
      spielerplus: spOf(s[SP_KEY]),
      templates: templatesOf(s[TEMPLATES_KEY]),
      usual: usualMap(s[USUAL_KEY]),
    };
  });
}

/** Save one setting of the week. */
export const putWeek = (key, value) => db.settings.put({ key, value: JSON.parse(JSON.stringify(value)) });
