/**
 * «Eine gemeinsame Rechnung» (Noah 22.11.2026 «1a 2a 3a 4a 5a», Thread «Alle Sportarten und Erholung», Schritt B): one week
 * of movement, calculated ONE way for the Heute card «Deine Woche», the page «Wochenrückblick» and its comparisons.
 * Only reading, nothing is saved. Pure: no database, no clock.
 *
 *   Sessions and time   the shared units (flow/einheiten.js): ticks of Aktiv and Strava activities once each. Time is
 *                       «gemessen» (Strava, timer, typed) plus «ca.» (the usual duration of the sport, usualmin.js), kept apart.
 *   Velo km and Hm      ONE list of rides (kmbook.js withStravaRides: file rides, counted Strava rides, Strava rides without a
 *                       ledger entry). A Strava ride that stands twice in the ledger counts once. Rides that still wait in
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
 */
import { shiftDay, handSecs, doneBy } from './training.js';
import { normAct } from './flow.js';
import { einheiten } from './flow/einheiten.js';
import { training } from './flow/sportjahr.js';
import { watchUnits } from './flow/uhreinheiten.js';
import { counts, notIgnored, onePerStravaId, waitsInStrava, withStravaRides } from './kmbook.js';

const round1 = (x) => Math.round(x * 10) / 10;

/**
 * data: { acts (db.activities), log (flowLog), flowActs, rides (db.rides), book (db.kmBook), usual (sport.usualMin map),
 *         map (strava.ticks map), ignore (Strava bikes set to «Ignorieren»), health (healthDays), handled (fitbit.ticked), feel (training.healthfeel) };
 *         everything but acts, log and flowActs is optional.
 * → { secs, measuredSecs, caSecs, nCa, noTime, n, hand: { n, secs }, km, hm, waiting, other: { km, n }, watch: { n, min }, days }
 *   items: what the numbers are made of, for «Woher?»: { sessions: [{ day, id, name, min, minQuelle, quelle, km?, stravaId? }], rides: [{ day, km, hm, source }] } (rides that wait in «Zum Prüfen» have source 'wait')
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
  const units = training(einheiten({ log: ownLog, activities: acts, acts: flowActs, usual, map, watch: watchU })).filter((u) => within(u.day));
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
  const list = withStravaRides(rides, ledger, bike).filter((r) => within(r.date));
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

  // the watch: how many of its workouts are in the numbers
  const watch = { n: watchU.length, min: watchU.reduce((a, u) => a + (Number(u.min) || 0), 0) };

  const nameOf = new Map(flowActs.map((a) => [a.id, a.name]));
  const items = {
    sessions: units.map((u) => ({ day: u.day, id: u.id, name: u.name || nameOf.get(u.actId) || String(u.sport ?? ''), min: u.min ?? null, minQuelle: u.minQuelle ?? null, quelle: u.quelle, at: u.at ?? null, ...(u.km ? { km: u.km } : {}), ...(u.stravaId ? { stravaId: String(u.stravaId) } : {}) })),
    rides: [...list.map((r) => ({ day: r.date, km: Number(r.km) || 0, hm: Number.isFinite(r.gainM) ? r.gainM : 0, source: r.source ?? 'file' })), ...waiting.map((e) => ({ day: e.date, km: Number(e.km) || 0, hm: Number.isFinite(e.hm) ? e.hm : 0, source: 'wait' }))].sort((a, b) => a.day.localeCompare(b.day)),
  };
  const days = [...new Set([...units.map((u) => u.day), ...list.map((r) => r.date), ...waiting.map((e) => e.date)])].sort();

  return { secs: (measured + ca) * 60, measuredSecs: measured * 60, caSecs: ca * 60, nCa, noTime, n: units.length + handN, hand: { n: handN, secs: handS }, km, hm, waiting: waiting.length, other, watch, days, items };
}
