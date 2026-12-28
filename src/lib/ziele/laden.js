/**
 * «Ziele im Blick»: reads what the sources need (quellen.js) from the app's own stores, once per change of the data (the caller wraps it in a
 * `liveQuery`). It reads only; nothing is written, nothing is fetched (Noah 05.12.2026 «5a»: the year sum of the active zone minutes from
 * Fitbit comes with a later step and its own approval card; until then the days that are stored count and the item says «so far known»).
 *
 * Simplifications, on purpose and in the decision file: the hours of the week count the recordings of the week plus the sessions ticked by hand
 * (training.js weekNumbers), at least what the weekly plan has ticked (meinplan.js); the hand ticks of the Wochenplan without a recording are not
 * counted twice. The 70 days of the activities are the same read as Heute's («Meine Sportarten»).
 */
import { OUTDOOR_KEY, outdoorOf } from '../outdoor.js';
import { outdoorActs } from '../outdoorquelle.js';
import { TAGESZIELE_KEY, tageszieleOf, withAuto } from '../tagesziel.js';
import { WEEK_GOALS_KEY, goalsOf as weekGoalsOf, standsOf, weekRange } from '../flow/weekgoals.js';
import { YEAR_GOALS_KEY, goalsOf as yearGoalsOf, yearSums } from '../flow/yeargoals.js';
import { GOAL_KEY, PLAN_KEY, goalOf, mondayOf, shiftDay, planOf, weekNumbers, DEFAULT_BOUNDS } from '../training.js';
import { WEEKPLAN_KEY, weekHours } from '../training/wochenplan.js';
import { WEEKLOG_KEY, logOf, hoursOverride } from '../training/wochenlog.js';
import { SP_KEY, prefsOf as spPrefsOf, teamSessions } from '../spielerplus.js';
import { meinPlan } from '../training/meinplan.js';
import { loadWeekData, doneWeek, weekShareOf } from '../training/wochenzahlen.js';
import { readLite } from '../actlite.js';
import { normAct, flowStates, tripDays, addDays } from '../flow.js';
import { homeTrips } from '../home/heute.js';
import { countedRidesSince, withStravaRides, bikeActs } from '../kmbook.js';
import { WEG_KEY, wegOf } from '../weg/weg.js';
import { RACES_KEY, racesOf } from '../race/race.js';
import { ATLAS_KEY } from '../race/atlas-store.js';
import { comingItems, heroOf } from '../race/coming-lib.js';
import { SNAP_KEY, snapRead } from '../neuland/jagd.js';
import { POI_CACHE } from '../race/outside.js';
import { msContext, allMilestones, soonList } from '../flowms.js';

const KEYS = [OUTDOOR_KEY, TAGESZIELE_KEY, WEEK_GOALS_KEY, YEAR_GOALS_KEY, GOAL_KEY, PLAN_KEY, WEEKPLAN_KEY, WEEKLOG_KEY, SP_KEY, WEG_KEY, RACES_KEY, ATLAS_KEY];
/** Planned units that hold no hours (the free rest day). */
const NOT_HOURS = ['rest']; // the free rest day holds no hours; meditation and stretching count (Noah «3a» 28.12.2026, like planWeekNumbers)

/** The minutes of the day, now (the clock of the challenge «can today still be reached»). */
export const minutesOf = (now) => now.getHours() * 60 + now.getMinutes();

/**
 * The data bundle `d` of quellen.js for today. `now` is a Date (a test hands in its own).
 * Never throws for a part that fails: that part is left out (null), so one broken store never blanks the page.
 */
export async function ladeZiele(db, today, now = new Date()) {
  const monday = mondayOf(today);
  const part = async (fn, fallback = null) => {
    try {
      return await fn();
    } catch {
      return fallback;
    }
  };
  const [rows, acts, log, trips, activities] = await Promise.all([
    db.settings.where('key').anyOf(KEYS).toArray(),
    db.flowActs.toArray(),
    db.flowLog.where('day').aboveOrEqual(addDays(today, -70)).toArray(),
    db.trips.toArray(),
    part(() => readLite(db, (T) => T.where('day').between(shiftDay(monday, -28), shiftDay(monday, 27), true, true).toArray()), []),
  ]);
  const set = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const flowActs = acts.map(normAct).sort((a, b) => a.order - b.order);
  const rodeToday = (await db.kmBook.where('date').equals(today).count()) > 0;
  const days = tripDays(homeTrips(trips), today, { rodeToday });

  // Draussen: the challenge and the activities that count for it
  const rec = outdoorOf(set[OUTDOOR_KEY]);
  const outdoor = rec?.from && !rec.stopped && !rec.closed && today >= rec.from && today <= rec.until ? { rec, acts: await part(() => outdoorActs(db, rec.from, today), []) } : null;

  // own daily goals
  let challenges = tageszieleOf(set[TAGESZIELE_KEY]);
  if (challenges.some((c) => c.link === 'meditation')) challenges = withAuto(challenges, log.filter((e) => e.actId === 'meditation'));

  // the week: hours goal, plan, own weekly goals
  const wl = logOf(set[WEEKLOG_KEY]);
  const goal = goalOf(set[GOAL_KEY]);
  const goalHours = hoursOverride(wl, monday) ?? weekHours({ goal, weekplan: set[WEEKPLAN_KEY] ?? null }, today);
  const sessions = planOf(set[PLAN_KEY]);
  const plan = await part(() => meinPlan({ stored: set[WEEKPLAN_KEY] ?? null, rawLog: set[WEEKLOG_KEY] ?? null, rawPlan: set[PLAN_KEY] ?? null, rawGoal: set[GOAL_KEY] ?? null, team: teamSessions(spPrefsOf(set[SP_KEY])), acts: activities, today }));
  // «x von y geplanten Einheiten» (Noah «a» 14.12.2026): the units line of the plan is the shared share of the week (training/wochenzahlen.js), like on Training and Woche
  if (plan?.week) plan.week.share = await part(async () => weekShareOf(await loadWeekData(db, today), monday, today), null);
  let week = null;
  if (goalHours > 0) {
    // «Eine Wochenrechnung» (Noah 06.12.2026 «ja»): the hours done are the shared Erledigt of the week (ticks, watch and Strava once each, training/wochenzahlen.js),
    // the same number as on Training, Heute and Auswerten; only when it cannot be read do the recordings alone and the ticks of the plan count
    const shared = await part(async () => doneWeek(await loadWeekData(db, today), monday)?.mins ?? null, null);
    const recorded = Math.round(weekNumbers(activities, sessions, monday, DEFAULT_BOUNDS, null).secs / 60);
    const ticked = plan?.week?.doneMins ?? 0;
    const idx = Math.round((Date.parse(`${today}T12:00:00Z`) - Date.parse(`${monday}T12:00:00Z`)) / 864e5);
    const left = (plan?.week?.rows ?? []).filter((r) => !r.done && !r.released && r.d >= idx && !NOT_HOURS.includes(r.type)).reduce((s, r) => s + (r.mins || 0), 0);
    week = { goalMins: Math.round(goalHours * 60), doneMins: shared ?? Math.max(recorded, ticked), planLeftMins: left };
  }
  const weekGoalList = weekGoalsOf(set[WEEK_GOALS_KEY]);
  const weekRides = weekGoalList.some((g) => g.kind === 'km') ? await part(() => countedRidesSince(db, weekRange(today).from), []) : [];
  const weekGoals = standsOf(weekGoalList, { acts: flowActs, log, tripDays: days, rides: weekRides, today });

  // the year: km and metres from the rides, the zone minutes from the stored days
  const goals = yearGoalsOf(set[YEAR_GOALS_KEY]);
  const y0 = `${today.slice(0, 4)}-01-01`;
  const year = await part(async () => {
    const [rides, book, bikes, health] = await Promise.all([db.rides.toArray(), db.kmBook.toArray(), bikeActs(db), db.healthDays ? db.healthDays.where('date').between(y0, today, true, true).toArray() : []]);
    const have = health.filter((h) => Number.isFinite(h?.azm));
    const counted = withStravaRides(rides, book, bikes);
    const thisYear = counted.filter((r) => typeof r?.date === 'string' && r.date.slice(0, 4) === today.slice(0, 4));
    return {
      goals,
      sums: yearSums(counted, today),
      azm: { sum: have.reduce((s, h) => s + h.azm, 0), days: have.length },
      points: { km: thisYear.map((r) => ({ date: r.date.slice(0, 10), v: Number(r.km) || 0 })), hm: thisYear.map((r) => ({ date: r.date.slice(0, 10), v: Number.isFinite(r.gainM) ? r.gainM : 0 })), azm: have.map((h) => ({ date: h.date, v: h.azm })) },
    };
  });

  // the next race and the ways to a goal
  const race = await part(async () => {
    const meta = await db.meta.where('key').startsWith(POI_CACHE).toArray().catch(() => []);
    const items = comingItems({ trips, races: racesOf(set[RACES_KEY]), atlas: set[ATLAS_KEY]?.rows ?? [], today, osm: Object.fromEntries(meta.map((m) => [String(m.key).slice(POI_CACHE.length), Array.isArray(m.data) ? m.data : []])) });
    return heroOf(items, today);
  });
  const weg = wegOf(set[WEG_KEY]).goals;
  const gemeinden = snapRead((await part(() => db.meta.get(SNAP_KEY)))?.value);

  return { today, nowMin: minutesOf(now), outdoor, challenges, week, plan, weekGoals, year, acts: flowActs, states: flowStates(flowActs, log, today, days), weg, race, gemeinden, tickDays: log.map((e) => e.day) };
}

/**
 * «Fast geschafft»: the stars that are nearly reached (flowms.js soonList), from what hobbyQuery (flow/data.svelte.js) reads. Only the page reads it:
 * Heute never reads all of this (Tempo). → [evaluated milestone], at most n.
 */
export function nearStars(data, today, n = 3) {
  if (!data) return [];
  const ctx = msContext({ acts: data.acts, log: data.log, sessions: data.sessions, today, tripDays: data.tripDays, extra: data.extra, challenges: data.challenges });
  const stored = new Map((data.stars ?? []).map((s) => [s.id, s.day]));
  return soonList(allMilestones(ctx, stored, data.tune).filter((r) => !r.done), n);
}
