/**
 * «Eine Wochenrechnung» (Noah «ja» 06.12.2026, Gesamtklicktest Fund B1 «Diese Woche hat sieben Antworten»): the numbers of ONE
 * week, calculated at ONE place, for Training (head, hours, look back), the weekly plan, «Meine Woche» and the goals.
 * Only reading, nothing is saved. A new number of a week is made HERE, never next to a page (docs/regeln.md Block 7, tests/wochenzahlen.test.js).
 *
 * Three numbers, each with one name that says what it counts:
 *
 *   Erledigt            what was really done: every unit of the move ring with a tick, a recording of the watch or of Strava, once each
 *                       (the shared week calculation weekcalc.js, the same as Heute, the Wochenrückblick and Auswerten). Hours and units.
 *   Geplant             what the week holds: the units of the weekly plan that were not let go (without the free rest day, with meditation
 *                       and stretching, which the planner counts too), the sessions of the week (TrainingPeaks, a training plan, by hand) and the team dates.
 *   Einheiten im Plan   how many things of the plan can be ticked: the units not let go without meditation and stretching (those have
 *                       their own line), the rest day included (it can be ticked for the week star), plus the sessions of the week.
 *
 * Everything is pure: no database, no clock (the loader `loadWeekData` only reads).
 */
import { QUIET, WEEKLOG_KEY, logOf, weekLog, weekPins } from './wochenlog.js';
import { WEEKPLAN_KEY, planOf as weekplanOf, isSummer, modeCfg, planWeek, focusOf } from './wochenplan.js';
import { SP_KEY, prefsOf as spPrefsOf, teamSessions } from '../spielerplus.js';
import { weekCalc, moveLog } from '../weekcalc.js';
import { watchInput } from '../flow/uhrquelle.js';
import { watchUnits } from '../flow/uhreinheiten.js';
import { einheiten, looseLabel } from '../flow/einheiten.js';
import { totals, bySport, training } from '../flow/sportjahr.js';
import { USUAL_KEY, usualMap } from '../flow/usualmin.js';
import { TICKS_KEY, prefsOf as ticksPrefs } from '../stravaticks.js';
import { weekSources } from '../weeksources.js';
import { readLite } from '../actlite.js';
import { normAct } from '../flow.js';
import { shiftDay, planOf, plannerSessions, mondayOf, PLAN_KEY } from '../training.js';
import { groupOfUnit, groupOfSession, sumGroups } from './mix.js';

/** What the shared week calculation reads: the activities, the Aktiv list and ticks, the rides, usual durations and Fitbit days. Read once, the weeks only pick from it. */
export async function loadWeekData(db, today) {
  const [acts, flowActs, log, plan, more, weekplan, weeklog, sp] = await Promise.all([
    readLite(db, (T) => T.toArray()),
    db.flowActs.toArray(),
    db.flowLog.toArray(),
    db.settings.get(PLAN_KEY),
    weekSources(db, today),
    db.settings.get(WEEKPLAN_KEY),
    db.settings.get(WEEKLOG_KEY),
    db.settings.get(SP_KEY),
  ]);
  // `planner`: what the weekly plan needs to say what a week holds (weekPlanOf); `sessions`: the sessions of the plan, any source
  return { ...more, acts, flowActs: flowActs.map(normAct), log, sessions: planOf(plan?.value), planner: { weekplan: weekplan?.value ?? null, weeklog: weeklog?.value ?? null, plan: plan?.value ?? null, sp: sp?.value ?? null } };
}

/**
 * The workouts of the watch that nothing else counts, as units, for the analyses that count ticks (Analyse, Zusammenhänge: analyse/alle.js withStrava).
 * The one rule of the week calculation (uhreinheiten.js watchUnits) at the one place; they pass what they have read already.
 * → units ({ day, actId | null, sport, name?, stravaType?, … }).
 */
export async function loadWatchUnits({ activities = [], acts = [], log = [] } = {}) {
  const { health, declined, value } = await watchInput();
  return watchUnits({ rows: health, activities, acts, log, declined, value });
}

/**
 * The weekly plan of a week as the planner builds it: { wk (units, team, tp), log, cfg }, or null (no weekly plan saved, or a week other than this one and next).
 * src: { weekplan, weeklog, plan, sp } — the saved values of the weekly plan, its log, the training plan and the team dates (`data.planner`, or the live values of a page).
 */
export function weekPlanOf(src, monday, today) {
  if (src?.weekplan == null || monday < mondayOf(today) || monday > shiftDay(mondayOf(today), 7)) return null;
  const sum = isSummer(monday);
  const cfgs = weekplanOf(src.weekplan);
  const wlog = logOf(src.weeklog);
  const log = weekLog(wlog, monday);
  const wp = weekPins(wlog, monday);
  const cfg = modeCfg(sum ? cfgs.summer : cfgs.winter, sum, log.mode);
  const wk = planWeek(cfg, { monday, pins: wp.pins, carried: wp.carried, ski: !!log.mode.ski, rain: !!log.mode.rain, focus: focusOf(log.mode), sessions: plannerSessions(src.plan, teamSessions(spPrefsOf(src.sp))) });
  return { wk, log, cfg };
}

/** Geplant and Einheiten im Plan of the week starting `monday`, from the loaded data (see planWeekNumbers); null while the data is not read. */
export function geplantWeek(data, monday, today) {
  if (!data) return null;
  const wp = weekPlanOf(data.planner, monday, today);
  return planWeekNumbers({ units: wp?.wk.units ?? [], released: wp?.log.released ?? [], sessions: data.sessions, team: wp?.wk.team ?? [], monday });
}

/**
 * Geplant of a week from the saved values alone (weekplan, weeklog, plan, sp), for a page that holds those and not the whole `loadWeekData` (Geschafft).
 * The same units, sessions and team dates as `geplantWeek`, so the number is the one of Training › Woche. null without a weekly plan for that week.
 */
export function geplantFromSaved(src, monday, today) {
  const wp = weekPlanOf(src, monday, today);
  if (!wp) return null;
  return planWeekNumbers({ units: wp.wk.units, released: wp.log.released ?? [], sessions: planOf(src.plan), team: wp.wk.team ?? [], monday });
}

/**
 * «x von y geplanten Einheiten» (Noah «a» 14.12.2026, Zahlen-Abgleich vom 13.12.): how much of the plan is done, said the same way on every page.
 * `done` is Erledigt (`doneWeek().n`, everything of the week: ticks, watch, Strava), `planned` the units of Geplant (`planWeekNumbers().units`).
 * → { done, of, extra }: `of` the planned units, `done` how many of them are done (never more than `of`), `extra` the units done beyond the plan
 *   («+ 4 weitere», e.g. recordings of the watch without a plan). Without a plan (`of` 0) all done units are `extra`.
 */
export function planShare(done, planned) {
  const n = Math.max(0, Math.round(Number(done) || 0));
  const of = Math.max(0, Math.round(Number(planned) || 0));
  const inPlan = Math.min(n, of);
  return { done: inPlan, of, extra: n - inPlan };
}

/** «x von y geplanten Einheiten» of the week starting `monday`, from the loaded data: Erledigt (`doneWeek`) against Geplant (`geplantWeek`, Einheiten im Plan). null while the data is not read. */
export function weekShareOf(data, monday, today) {
  if (!data) return null;
  return planShare(Math.max(doneWeek(data, monday)?.n ?? 0, planTicks(data, monday, today)), geplantWeek(data, monday, today)?.units ?? 0);
}

/**
 * The units of this week's plan the person ticked «only in the plan» (no history entry, so Erledigt does not know them): the plan says «I did it»
 * (weekly log `done`). Meditation and stretching have their own line; units let go are out. 0 for weeks without a weekly plan (past weeks).
 */
export function planTicks(data, monday, today) {
  const wp = weekPlanOf(data?.planner, monday, today);
  if (!wp) return 0;
  const gone = new Set(wp.log.released ?? []);
  return wp.wk.units.filter((u) => !gone.has(u.id) && !QUIET.includes(u.type) && wp.log.done?.[u.id]).length;
}

/** Ticks that count only by the tick itself: no recording of the watch, Strava or the timer stands behind them (source 'plan' or 'hand'). */
const ONLY_TICK = ['plan', 'hand'];

/**
 * Meditation and stretching of a week that count in Erledigt (Noah «a» 01.01.2027, Thread «Training-Seite mit impeccable testen»: «Erledigt» and
 * «Geplant» must agree, Geplant holds them). Two sources, each minute once:
 *   - a meditation in the history (ring «mind»: ticked, timed or typed), by its minutes;
 *   - a unit of the weekly plan ticked «only in the plan» (weekly log `done`, its snapshot `snap`), by its planned minutes. It stays out on a day
 *     that already has the same in the history (meditation) or in the movement units (stretching), so a habit ticked twice is not counted twice.
 * Stretching ticked on Heute is a movement unit (ring «move») and is in the hours of weekcalc.js already.
 * → { secs, n }.
 */
function quietDone(data, c, monday) {
  const rest = c.items?.rest ?? [];
  const mind = rest.filter((u) => u.ring === 'mind' && u.min > 0);
  const medDays = new Set(mind.map((u) => u.day));
  const stretchDays = new Set(c.items.sessions.filter((s) => s.actId === 'stretch').map((s) => s.day));
  let secs = mind.reduce((a, u) => a + u.min * 60, 0);
  let n = mind.length;
  const w = weekLog(logOf(data.planner?.weeklog), monday);
  const released = new Set(w.released ?? []);
  for (const u of w.snap?.units ?? []) {
    if (!QUIET.includes(u.type) || !w.done?.[u.id] || released.has(u.id)) continue;
    const day = shiftDay(monday, u.d);
    if (u.type === 'med' ? medDays.has(day) : stretchDays.has(day)) continue;
    secs += u.mins * 60;
    n += 1;
  }
  return { secs, n };
}

/**
 * Erledigt of the week starting `monday` (the whole week, Monday to Sunday; days to come are empty anyway).
 * → { secs, mins, n, moveSecs, quietSecs, quietN, tickedSecs, tickedN, noTime } — `n` is the number of movement units of weekcalc.js; `moveSecs` their hours
 * (Bewegung), `quietSecs` / `quietN` the ticked meditation and stretching (quietDone), `secs` both together; `tickedSecs` / `tickedN` the part that
 * stands only on a tick («davon nur abgehakt», movement only), `noTime` the ticks that have no duration to count.
 */
export function doneWeek(data, monday) {
  if (!data) return null;
  const c = weekCalc(data, monday, shiftDay(monday, 6));
  const only = c.items.sessions.filter((s) => ONLY_TICK.includes(s.quelle) && !s.stravaId && !s.viaUhr && Number(s.min) > 0); // a recording of the same session (stravaId) takes the tick's place; a tick the watch wrote itself (viaUhr) is measured, not only ticked
  const tickedSecs = only.reduce((a, s) => a + Number(s.min) * 60, 0);
  const quiet = quietDone(data, c, monday);
  const secs = c.secs + quiet.secs;
  // the sessions of the plan ticked by hand count by the tick as well (weekcalc.js `hand`)
  return { secs, mins: Math.round(secs / 60), n: c.n, moveSecs: c.secs, quietSecs: quiet.secs, quietN: quiet.n, tickedSecs: tickedSecs + c.hand.secs, tickedN: only.length + c.hand.n, noTime: c.noTime };
}

/**
 * «Deine Form» (Noah 07.12.2026, Trainingsplaner): the hours of Erledigt of the `n` full weeks before this one, the oldest first. The plan
 * (aufbau.js) starts from them. Only read here, at the one place that counts a week; null while the data is not read.
 */
export function formHours(data, today, n = 4) {
  if (!data) return null;
  const monday = mondayOf(today);
  return Array.from({ length: n }, (_, k) => doneWeek(data, shiftDay(monday, -7 * (n - k))).secs / 3600);
}

/** The sessions of the plan that fall into the week (the free days of TrainingPeaks and the team entries have no hours of their own and stay out). */
export const sessionsOfWeek = (sessions = [], monday) => {
  const end = shiftDay(monday, 6);
  return (Array.isArray(sessions) ? sessions : []).filter((s) => s && !s.rest && !s.team && s.day >= monday && s.day <= end && Number(s.mins) > 0);
};

/**
 * Geplant and Einheiten im Plan of one week.
 *   units: the units of the weekly plan (planWeek `wk.units`; empty without a weekly plan); released: the ids let go this week;
 *   sessions: the sessions of the plan (planOf, any source); team: the team dates of the week (planWeek `wk.team`, [{ mins }]).
 * → { mins, units, quietUnits, own, sessions, team, groups } — mins: planned minutes; units: Einheiten im Plan; quietUnits: meditation and stretching units (own line);
 *   own / sessions / team: the minutes by their kind, for the line «davon …»; groups: the same minutes by kind of sport (training/mix.js, «Mein Mix»).
 */
export function planWeekNumbers({ units = [], released = [], sessions = [], team = [], monday }) {
  const gone = new Set(released);
  const live = units.filter((u) => !gone.has(u.id));
  const sum = (xs, f) => xs.reduce((a, x) => a + (Number(f(x)) || 0), 0);
  const hours = live.filter((u) => u.type !== 'rest'); // the free rest day holds no hours
  const own = sum(hours, (u) => u.mins);
  const sess = sessionsOfWeek(sessions, monday);
  const sessMins = sum(sess, (s) => s.mins);
  const teamMins = sum(team ?? [], (x) => x.mins);
  const quiet = live.filter((u) => QUIET.includes(u.type));
  const groups = sumGroups([...hours.map((u) => ({ group: groupOfUnit(u.type), mins: u.mins })), ...sess.map((s) => ({ group: groupOfSession(s), mins: s.mins })), ...(team ?? []).map((x) => ({ group: 'game', mins: x.mins }))]);
  return { mins: own + sessMins + teamMins, units: live.length - quiet.length + sess.length, quietUnits: quiet.length, own, sessions: sessMins, team: teamMins, groups };
}

/**
 * «Frag die App: Sportart und Zeitraum» (Noah «jetzt» 14.12.2026): the units of every sport in a window of days, at the one place that counts them.
 * The same units as the Sportjahr (flow/einheiten.js: ticks, Strava and the watch, every session once); `all` has every ring (meditation, sauna …),
 * `move` only movement (the rule of the Sportjahr and the week: `moveLog`, `training`). Only reading, nothing is saved.
 * → { acts (flowActs), all, move } (units, oldest first)
 */
export async function loadSportUnits(db) {
  const [log, activities, acts, usual, ticks, input] = await Promise.all([db.flowLog.toArray(), readLite(db, (T) => T.toArray()), db.flowActs.toArray(), db.settings.get(USUAL_KEY), db.settings.get(TICKS_KEY), watchInput()]);
  const base = { activities, acts, usual: usualMap(usual?.value), map: ticksPrefs(ticks?.value).map };
  const watch = watchUnits({ rows: input.health, activities, acts, log, declined: input.declined, value: input.value });
  return { acts, all: einheiten({ ...base, log, watch }), move: training(einheiten({ ...base, log: moveLog(log, acts), watch })) };
}

/** The word (English key for t()) of a Strava sport that has no activity of its own, for a list of sports. */
export { looseLabel };

/**
 * The units of the days from..to (both included) that `keep` lets through, and their numbers as the Sportjahr says them:
 * → { list, n, mins (measured and estimated), ca (of these estimated), nCa, km, days, sports }.
 */
export function unitsIn(units = [], { from, to }, keep = () => true) {
  const list = units.filter((u) => u.day >= from && u.day <= to && keep(u));
  return { list, ...totals(list) };
}

/** One row per sport of the units in the days from..to, most minutes first: [{ sport, actId, stravaType, mins, n, days, km }]. */
export function sportsIn(units = [], { from, to }) {
  return bySport(units.filter((u) => u.day >= from && u.day <= to));
}
