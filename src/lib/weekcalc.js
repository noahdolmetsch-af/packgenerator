/**
 * «Eine gemeinsame Rechnung» (Noah 22.11.2026 «1a 2a 3a 4a 5a», Thread «Alle Sportarten und Erholung», Schritt B): one week
 * of movement, calculated ONE way for the Heute card «Deine Woche», the page «Wochenrückblick» and its comparisons.
 * Only reading, nothing is saved. Pure: no database, no clock.
 *
 *   Sessions and time   the shared units (flow/einheiten.js): ticks of Aktiv and Strava activities once each. Time is
 *                       «gemessen» (Strava, timer, typed) plus «ca.» (the usual duration of the sport, usualmin.js), kept apart.
 *   Velo km and Hm      ONE list of rides (kmbook.js withStravaRides: file rides, counted Strava rides, Strava rides without a
 *                       ledger entry), plus the rides typed in by hand (kmbook.js handRides, Noah 28.12.2026 «überall mitzählen»; a hand ride that
 *                       is the same as a listed ride counts once). A Strava ride that stands twice in the ledger counts once. Rides that still wait in
 *                       «Zum Prüfen» count too and are named (`waiting`), so the week never shows less quietly.
 *   Other km            Strava activities that are no ride (running, hiking): their own small number, never called «Velo».
 *   Watch               Fitbit workouts nobody ticked count like everywhere else (uhreinheiten.js watchUnits, Noah 30.11.2026 «2a»: all cards
 *                       count the same units); `watch` says how many and how long, so the line can name them.
 *
 *   Ticked sessions    a planned session (Training › Plan: TrainingPeaks, a training plan, by hand) the person ticked says «I did it»: its planned minutes
 *                       count, minus what a recording of its day already counted (training.js handSecs, Noah 01.12.2026 «a»). Only with `data.sessions`
 *                       (the sessions of the plan); `hand` says how many and how long. Moved here from Training so every page counts them (Noah 06.12.2026 «ja»).
 *
 * Left out as before: daily habits (every goal «each day»), the ride to work and trip days, the TrainingPeaks plan (a wish, no session).
 *
 *   Watch longer        a workout of the watch that is clearly longer than the one hand tick of its sport that day gives the tick its minutes
 *                       (Noah «1a» 10.12.2026, uhreinheiten.js clearlyLonger); `uhr` says how many ticks and how many minutes more.
 *   Not counted         `dropped` (Noah «D2» 10.12.2026): what is NOT in the hours, with the reason, for «Woher?»: [{ day, name, min, why }], why =
 *                       'walk' | 'declined' | 'toolong' (the watch, uhreinheiten.js watchSkipped), 'unclear' (a watch workout longer than the tick of
 *                       its sport, but several workouts or a Strava activity: the tick counts), 'trip' (a tick on a trip day), 'commute' (the ride
 *                       to work), 'nosport' (a tick of a sport that was deleted: a unit without time).
 *   Recovery            `rest` (Noah «D5» 10.12.2026): minutes of the ticks of recovery (sauna, cold …), never in the hours, told next to them: { min, n, names }.
 *                       Meditation and stretching are in the hours since Noah «Ja» 01.01.2027: `weekCalcAll` (the hours of Heute, the review, Auswerten and Training).
 */
import { shiftDay, handSecs, doneBy } from './training.js';
import { normAct } from './flow.js';
import { einheiten } from './flow/einheiten.js';
import { training } from './flow/sportjahr.js';
import { watchUnits, watchSkipped, clearlyLonger } from './flow/uhreinheiten.js';
import { QUIET, logOf, weekLog } from './training/wochenlog.js';
import { counts, handRides, notIgnored, onePerStravaId, waitsInStrava, withStravaRides } from './kmbook.js';

const round1 = (x) => Math.round(x * 10) / 10;

/**
 * data: { acts (db.activities), log (flowLog), flowActs, rides (db.rides), book (db.kmBook), usual (sport.usualMin map),
 *         map (strava.ticks map), ignore (Strava bikes set to «Ignorieren»), health (healthDays), handled (fitbit.ticked), feel (training.healthfeel) };
 *         everything but acts, log and flowActs is optional.
 * → { secs, measuredSecs, caSecs, nCa, noTime, n, hand: { n, secs }, km, hm, waiting, other: { km, n }, watch: { n, min }, days }
 *   items: what the numbers are made of, for «Woher?»: { rest: [{ day, actId, ring, min }] (ticks of recovery and mind), sessions: [{ day, id, name, nameDe?, min, minQuelle, quelle, uhr?, viaUhr?, km?, stravaId? }], rides: [{ day, km, hm, source }] } (rides that wait in «Zum Prüfen» have source 'wait')
 *   days: the days of the week (YYYY-MM-DD, oldest first) with a session or a ride (the dots of «an 4 von 7 Tagen in Bewegung»)
 */
/**
 * The ticks that count as movement units: without trip days and without daily habits (every goal «each day»). ONE rule for the
 * week card, the Wochenrückblick and the Auswerten pages Woche, Sportjahr and per sport (Noah 05.12.2026 «1a»: all numbers from one calculation).
 */
export function moveLog(log = [], flowActs = []) {
  const daily = new Set(flowActs.map(normAct).filter((a) => a.ring === 'everyday' || ((a.goals ?? []).length && a.goals.every((g) => g.days === 1))).map((a) => a.id)); // «Alltag» and daily habits are no movement
  return log.filter((e) => e.via !== 'trip' && !daily.has(e.actId));
}

export function weekCalc(data, monday, upto = shiftDay(monday, 6)) {
  const { acts = [], log = [], flowActs = [], rides = [], book = [], usual = {}, map = {}, ignore = [], health = [], handled = [], feel = null } = data ?? {};
  const end = shiftDay(monday, 6) < upto ? shiftDay(monday, 6) : upto;
  const within = (d) => !!d && d >= monday && d <= end;

  // sessions and time: shared units of the move ring, without daily habits, the ride to work and trip days
  const ownLog = moveLog(log, flowActs);
  // the watch's own workouts count like in Auswerten (same rule, same units): not a plain walk, not on Strava, not ticked, not «Nicht zählen»
  const logIds = new Set(log.map((e) => String(e.id)));
  const declined = (handled ?? []).map(String).filter((id) => !logIds.has(id));
  const rows = (health ?? []).filter((h) => Array.isArray(h?.exercises) && h.exercises.length);
  const watchU = rows.length ? watchUnits({ rows, activities: acts, acts: flowActs, log, declined, value: feel }).filter((u) => within(u.day)) : [];
  const allUnits = einheiten({ log: ownLog, activities: acts, acts: flowActs, usual, map, watch: watchU });
  const units = training(allUnits).filter((u) => within(u.day));
  let measured = 0;
  let ca = 0;
  let nCa = 0;
  let noTime = 0;
  for (const u of units) {
    if (u.minQuelle === 'gemessen') measured += u.min;
    else if (u.minQuelle === 'ca.') {
      ca += u.min;
      nCa += 1;
    } else noTime += 1;
  }

  // the planned sessions the person ticked by hand: their minutes count, what a recording of the day counted already is taken off (nothing twice)
  const sess = (data?.sessions ?? []).filter((x) => within(x.day));
  const weekActs = acts.filter((a) => within(a.day));
  let handN = 0;
  let handS = 0;
  for (const x of sess) {
    const extra = handSecs(x, weekActs, sess);
    if (extra <= 0) continue;
    handS += extra;
    if (doneBy(x, weekActs, sess)?.byHand) handN += 1; // no recording of its own: a unit of its own
  }
  measured += handS / 60;

  // the rides: one list, each Strava ride once
  const near = (d) => !!d && d >= shiftDay(monday, -1) && d <= shiftDay(end, 1); // a day of margin: the ledger date can differ from the Strava day by the time zone
  const ledger = onePerStravaId(book.filter((e) => near(e.date)));
  const bike = notIgnored(acts.filter((a) => a?.kind === 'bike' && within(a.day)), ignore);
  const strava = withStravaRides(rides, ledger, bike);
  const list = [...strava, ...handRides(ledger, strava)].filter((r) => within(r.date)); // rides typed in by hand count too (Noah 28.12.2026)
  const counted = new Set(ledger.filter((e) => e.stravaId && counts(e)).map((e) => String(e.stravaId)));
  const waiting = ledger.filter((e) => waitsInStrava(e) && e.kind === 'ride' && within(e.date) && !counted.has(String(e.stravaId)));
  const kmOf = (xs, f) => xs.reduce((s, x) => s + (Number(f(x)) || 0), 0);
  const hmOf = (r) => (Number.isFinite(r.gainM) ? r.gainM : 0);
  const km = round1(kmOf(list, (r) => r.km) + kmOf(waiting, (e) => e.km));
  const hm = Math.round(kmOf(list, hmOf) + kmOf(waiting, (e) => (Number.isFinite(e.hm) ? e.hm : 0)));

  // other Strava sports (running, hiking …): their own small number
  const kindOf = new Map(acts.map((a) => [String(a.id), a.kind]));
  const others = units.filter((u) => u.stravaId && kindOf.get(String(u.stravaId)) && kindOf.get(String(u.stravaId)) !== 'bike');
  const other = { km: round1(kmOf(others, (u) => u.km)), n: others.length };

  // the watch: how many of its workouts are in the numbers (a workout that goes with a tick is the tick: `uhr` counts those)
  const ownWatch = watchU.filter((u) => !u.zuHaken);
  const watch = { n: ownWatch.length, min: ownWatch.reduce((a, u) => a + (Number(u.min) || 0), 0) };
  const longer = units.filter((u) => u.uhr);
  const uhr = { n: longer.length, min: longer.reduce((a, u) => a + Math.max(0, (Number(u.min) || 0) - (u.uhrStatt?.minQuelle ? Number(u.uhrStatt.min) || 0 : 0)), 0) };

  // «Nicht gezählt»: what is not in the hours, with the reason
  const actName = new Map(flowActs.map((a) => [a.id, a.name]));
  const dropped = [];
  for (const x of rows.length ? watchSkipped(rows.filter((h) => within(h.date)), acts, feel, declined) : []) dropped.push({ day: x.day, name: x.name || String(x.exType).replace(/_/g, ' '), min: x.min, why: x.why });
  for (const w of watchU.filter((u) => u.zuHaken && within(u.day))) {
    const same = units.filter((u) => u.actId === w.actId && u.day === w.day);
    if (same.some((u) => u.uhr)) continue; // its minutes count
    const had = same.reduce((a, u) => a + (u.minQuelle ? Number(u.min) || 0 : 0), 0);
    if (clearlyLonger(w.min, had)) dropped.push({ day: w.day, name: w.name || actName.get(w.actId) || '', min: w.min, why: 'unclear', tick: had });
  }
  for (const e of log.filter((x) => within(x.day) && x.via === 'trip' && Number(x.min) > 0)) dropped.push({ day: e.day, name: actName.get(e.actId) ?? '', min: Number(e.min), why: 'trip' });
  for (const u of allUnits.filter((x) => within(x.day) && x.quelle === 'weg')) dropped.push({ day: u.day, name: u.name || actName.get(u.actId) || '', min: Number(u.min) || 0, why: 'commute' });
  for (const u of units.filter((x) => x.actId && !actName.has(x.actId) && x.quelle !== 'strava' && x.quelle !== 'fitbit')) dropped.push({ day: u.day, name: '', min: 0, why: 'nosport' });
  dropped.sort((a, b) => a.day.localeCompare(b.day));

  // recovery and mind: told next to the hours, never in them (daily habits like meditation count here; trip days do not)
  const restUnits = einheiten({ log: log.filter((e) => e.via !== 'trip' && within(e.day)), activities: acts.filter((a) => within(a.day)), acts: flowActs, usual, map }).filter((u) => (u.ring === 'rest' || u.ring === 'mind') && within(u.day) && Number(u.min) > 0);
  // Meditation (ring «mind») is in the hours since Noah «Ja» 01.01.2027 (weekCalcAll below); what stays next to them is the rest of recovery (sauna, cold …)
  const sideUnits = restUnits.filter((u) => u.ring === 'rest');
  const rest = { min: sideUnits.reduce((a, u) => a + Number(u.min), 0), n: sideUnits.length, names: [...new Set(sideUnits.map((u) => actName.get(u.actId)).filter(Boolean))] };

  const nameOf = new Map(flowActs.map((a) => [a.id, a.name]));
  const deOf = new Map(flowActs.filter((a) => a.nameDe).map((a) => [a.id, a.nameDe])); // the German name of a built-in sport, for «Woher?»
  const items = {
    sessions: units.map((u) => ({ day: u.day, id: u.id, ...(u.actId ? { actId: u.actId } : {}), name: u.name || nameOf.get(u.actId) || String(u.sport ?? ''), min: u.min ?? null, minQuelle: u.minQuelle ?? null, quelle: u.quelle, at: u.at ?? null, ...(!u.name && deOf.has(u.actId) ? { nameDe: deOf.get(u.actId) } : {}), ...(u.uhr ? { uhr: true } : {}), ...(u.viaUhr ? { viaUhr: true } : {}), ...(u.km ? { km: u.km } : {}), ...(u.stravaId ? { stravaId: String(u.stravaId) } : {}) })),
    // the ticks of recovery and mind (meditation …) with their minutes: training/wochenzahlen.js doneWeek adds the meditation to Erledigt (Noah «a» 01.01.2027)
    rest: restUnits.map((u) => ({ day: u.day, actId: u.actId, ring: u.ring, min: Number(u.min) })),
    rides: [...list.map((r) => ({ day: r.date, km: Number(r.km) || 0, hm: Number.isFinite(r.gainM) ? r.gainM : 0, source: r.source ?? 'file' })), ...waiting.map((e) => ({ day: e.date, km: Number(e.km) || 0, hm: Number.isFinite(e.hm) ? e.hm : 0, source: 'wait' }))].sort((a, b) => a.day.localeCompare(b.day)),
  };
  const days = [...new Set([...units.map((u) => u.day), ...list.map((r) => r.date), ...waiting.map((e) => e.date)])].sort();

  return { secs: (measured + ca) * 60, measuredSecs: measured * 60, caSecs: ca * 60, nCa, noTime, n: units.length + handN, hand: { n: handN, secs: handS }, km, hm, waiting: waiting.length, other, watch, uhr, dropped, rest, days, items };
}

/**
 * Meditation and stretching that count in the hours of a week (Noah «a» and «Ja» 01.01.2027, Thread «Training-Seite mit impeccable testen»: the week's
 * hours are the same number on Training, Heute, the review and Auswerten). Two sources, each minute once:
 *   - a meditation in the history (ring «mind»: ticked, timed or typed), by its minutes;
 *   - a unit of the weekly plan ticked «only in the plan» (weekly log `done`, its snapshot `snap`), by its planned minutes. It stays out on a day
 *     that already has the same in the history (meditation) or in the movement units (stretching), so a habit ticked twice is not counted twice.
 * Stretching ticked on Heute is a movement unit (ring «move») and is in the hours of weekCalc already.
 * `c` is the result of weekCalc for the same days; `upto` the last day that counts (a running week).
 * → { secs, n, list: [{ day, kind: 'med' | 'stretch', name?, min, plan? }] }
 */
export function quietDone(data, c, monday, upto = shiftDay(monday, 6)) {
  const end = shiftDay(monday, 6) < upto ? shiftDay(monday, 6) : upto;
  const nameOf = new Map((data?.flowActs ?? []).map((a) => [a.id, a.name]));
  const mind = (c.items?.rest ?? []).filter((u) => u.ring === 'mind' && u.min > 0);
  const medDays = new Set(mind.map((u) => u.day));
  const stretchDays = new Set((c.items?.sessions ?? []).filter((s) => s.actId === 'stretch').map((s) => s.day));
  const list = mind.map((u) => ({ day: u.day, kind: 'med', name: nameOf.get(u.actId) || '', min: u.min }));
  const w = weekLog(logOf(data?.planner?.weeklog ?? data?.weeklog), monday);
  const released = new Set(w.released ?? []);
  for (const u of w.snap?.units ?? []) {
    if (!QUIET.includes(u.type) || !w.done?.[u.id] || released.has(u.id)) continue;
    const day = shiftDay(monday, u.d);
    if (day > end) continue;
    if (u.type === 'med' ? medDays.has(day) : stretchDays.has(day)) continue;
    list.push({ day, kind: u.type, min: u.mins, plan: true });
  }
  list.sort((a, b) => a.day.localeCompare(b.day));
  return { secs: list.reduce((a, x) => a + x.min * 60, 0), n: list.length, list };
}

/**
 * The week as Heute, the review, Auswerten and Training say it: weekCalc plus the meditation and stretching that count (quietDone). `secs` is
 * movement and quiet together; `moveSecs` the movement alone, `quietSecs` / `quietN` / `quiet` the quiet part (for «Woher?»).
 */
export function weekCalcAll(data, monday, upto = shiftDay(monday, 6)) {
  const c = weekCalc(data, monday, upto);
  const q = quietDone(data, c, monday, upto);
  return { ...c, moveSecs: c.secs, secs: c.secs + q.secs, quietSecs: q.secs, quietN: q.n, quiet: q.list };
}
