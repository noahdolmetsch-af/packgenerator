/**
 * Package G «Daten kommen von selbst» (#231–#233): the other sources of the data milestones
 * (flowms.js dataMilestones), from the rows as stored. Pure functions; data.svelte.js reads the tables.
 *
 * - rideKm (#231, widened 30.11.2026): the km of every ride once, as «Diese Woche» counts them (see rideKmByDay). The bikes' ledger (kmBook: counted entries of kind
 *   'ride': files, Strava CSV, Strava sync, by hand, a trip's km from the debrief) plus the Strava
 *   rides of «Training» that have no ledger entry (a ride before a bike's start point, a ride without a
 *   bike). A Strava ride known to the ledger (same Strava id, or same day and km) counts by its entry,
 *   so nothing counts twice; a ride on an ignored Strava bike never (an indoor ride without a bike counts, Noah 30.11.2026 «1b»).
 * - steps, azm, sleepMin (#232): the Fitbit days (healthDays), observation only.
 * - checkDays (#233): days with any Tages-Check answer (flowChecks) or «Deine Abfragen» answer.
 * - packOk (#233): finished debriefs with nothing missing, on the trip's last day (test trips and
 *   skipped trips left out).
 * - careOnTime (#233): a service or replacement of a part with an interval (chain wax 150 km, sealant
 *   90 days, fork and shock 365 days, or the bike's own numbers) done before or when it was due: the
 *   km and days since the service before stay within the interval. The first service of a part has
 *   nothing to compare with and does not count.
 */
import { checkOf } from '../flowcheck.js';
import { partInfo } from '../care.js';
import { tripEnd } from '../tripstate.js';
import { isTestTrip } from '../testname.js';
import { notIgnored, counts, inStartKm, onePerStravaId, waitsInStrava } from '../kmbook.js';
import { logOf, starWeeks } from '../training/wochenlog.js';
import { training } from './sportjahr.js';

const isDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const add = (m, d, v) => {
  if (isDay(d) && Number(v) > 0) m.set(d, (m.get(d) ?? 0) + Number(v));
};
const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 864e5);

/**
 * km per day: the list of rides «Diese Woche» and the year goal use (kmbook.js withStravaRides): the counted ledger rides, a ride inside a bike's start
 * value (it was ridden, kmbook.js inStartKm), a ride that still waits in «Zum Prüfen» (Noah 30.11.2026 «3a»: the card names how much of it waits),
 * and the Strava rides the ledger does not know (indoor rides too, Noah 30.11.2026 «1b»). Each Strava ride once (onePerStravaId). `wait` (optional Map) is filled with the part that waits.
 */
export function rideKmByDay(book = [], acts = [], ignore = [], wait = null) {
  const out = new Map();
  const rides = (book ?? []).filter((e) => e?.kind === 'ride');
  for (const e of onePerStravaId(rides)) {
    if (counts(e) || (e.source === 'strava' && inStartKm(e))) add(out, e.date, e.km);
    else if (waitsInStrava(e)) {
      add(out, e.date, e.km);
      if (wait) add(wait, e.date, e.km);
    }
  }
  const ids = new Set(rides.filter((e) => e.stravaId).map((e) => String(e.stravaId)));
  const near = (a) => rides.some((e) => e.state !== 'removed' && e.date === a.day && Math.abs((Number(e.km) || 0) - (Number(a.km) || 0)) <= Math.max(1, 0.03 * (Number(a.km) || 0)));
  for (const a of notIgnored(acts ?? [], ignore)) {
    if (a?.kind !== 'bike' || !a.day || ids.has(String(a.id))) continue;
    if (near(a)) continue;
    add(out, a.day, a.km);
  }
  return out;
}

/**
 * «Höhenmeter-Jahr» (Noah «20» 09.12.2026): the metres climbed per day by bike, from the Strava rides (the ledger knows km only). A ride on an ignored
 * Strava bike never counts; each Strava ride once (an activity has one id). Indoor rides count as they do for the km (Noah 30.11.2026 «1b»).
 */
export function rideHmByDay(acts = [], ignore = []) {
  const out = new Map();
  for (const a of notIgnored(acts ?? [], ignore)) if (a?.kind === 'bike') add(out, a.day, a.hm);
  return out;
}

/**
 * The minutes of movement per day of a list of units (flow/einheiten.js, the numbers of Auswerten). Sport only, like everywhere (Noah 30.11.2026 «1a»):
 * rest and mind (sauna, cold water, meditation) and the ride to work are not hours in movement.
 */
export function unitMinByDay(units = []) {
  const out = new Map();
  for (const u of training(units ?? [])) add(out, u?.day, u?.min);
  return out;
}

/** The Fitbit days as three day maps (observation only). */
export function healthMaps(rows = []) {
  const steps = new Map();
  const azm = new Map();
  const sleepMin = new Map();
  for (const r of rows ?? []) {
    add(steps, r?.date, r?.steps);
    add(azm, r?.date, r?.azm);
    add(sleepMin, r?.date, r?.sleep?.asleepMin);
  }
  return { steps, azm, sleepMin };
}

/** Whether a Tages-Check row holds any answer (morning or evening). */
export function checkFilled(c) {
  const x = checkOf(c, c?.day);
  const nums = ['sleep', 'energy', 'mood', 'extra', 'sat', 'fun', 'vision'].some((k) => x[k] != null);
  const lists = ['joy', 'last', 'best'].some((k) => x[k].length);
  const one = [x.goal, x.goalDone, x.outside, x.people, x.mindful === 'auto' ? null : x.mindful].some((v) => v != null) || !!x.story.trim() || !!x.visionNote.trim();
  return nums || lists || one;
}
/** The days with a check answer: the daily check rows and the «Deine Abfragen» answers. */
export function checkDaysOf(checks = [], answers = []) {
  const out = new Set();
  for (const c of checks ?? []) if (isDay(c?.day) && checkFilled(c)) out.add(c.day);
  for (const a of answers ?? []) if (isDay(a?.day) && (a.value != null || a.note)) out.add(a.day);
  return out;
}

/** One day per trip whose finished debrief misses nothing (the trip's last day). Null without any finished debrief. */
export function packOkDays(trips = [], debriefs = []) {
  const byId = new Map((trips ?? []).map((t) => [t.id, t]));
  const done = (debriefs ?? []).filter((d) => d?.status === 'done' && byId.has(d.tripId) && !isTestTrip(byId.get(d.tripId)) && !byId.get(d.tripId).skipped);
  if (!done.length) return null;
  return done.filter((d) => !(d.missing ?? []).length).map((d) => tripEnd(byId.get(d.tripId)) ?? String(d.doneAt ?? '').slice(0, 10)).filter(isDay);
}

/** One day per service done on time (see above). Null without a bike. */
export function careOnTimeDays(bikes = []) {
  if (!(bikes ?? []).length) return null;
  const out = [];
  for (const b of bikes)
    for (const p of (b.parts ?? []).map(partInfo)) {
      if (!(p.everyKm > 0) && !(p.everyDays > 0)) continue;
      const done = (p.history ?? []).filter((h) => (h.action === 'service' || h.action === 'replace') && isDay(h.date)).sort((a, c) => a.date.localeCompare(c.date));
      for (let i = 1; i < done.length; i++) {
        const [a, c] = [done[i - 1], done[i]];
        const km = typeof a.km === 'number' && typeof c.km === 'number' ? c.km - a.km : null;
        const byKm = p.everyKm > 0 && km != null ? km <= p.everyKm : null;
        const byDays = p.everyDays > 0 ? daysBetween(a.date, c.date) <= p.everyDays : null;
        if (byKm == null && byDays == null) continue; // nothing to measure: no star, no guess
        if (byKm !== false && byDays !== false) out.push(c.date);
      }
    }
  return out;
}

/**
 * «Wochenplan» part 5: the weeks with every unit of the weekly plan ticked (lib/training/wochenlog.js starWeeks).
 * planWeeks: Map day → 1 (the day the last unit was ticked); planRuns: Map day → weeks in a row up to that star.
 * Null without any star, so the two milestones stay away until there is one.
 */
export function planStars(rawLog) {
  const stars = starWeeks(logOf(rawLog));
  if (!stars.length) return { planWeeks: null, planRuns: null };
  const planWeeks = new Map();
  const planRuns = new Map();
  for (const s of stars) {
    planWeeks.set(s.day, (planWeeks.get(s.day) ?? 0) + 1);
    planRuns.set(s.day, Math.max(planRuns.get(s.day) ?? 0, s.run));
  }
  return { planWeeks, planRuns };
}

/** Everything msContext({ extra }) needs, from the rows as stored. */
export function msExtra({ book = [], acts = [], ignore = [], health = [], checks = [], answers = [], trips = [], debriefs = [], bikes = [], weeklog = null, units = null } = {}) {
  const rideWait = new Map();
  return {
    rideKm: rideKmByDay(book, acts, ignore, rideWait),
    rideHm: rideHmByDay(acts, ignore),
    rideWait,
    unitMin: units ? unitMinByDay(units) : null,
    ...healthMaps(health),
    checkDays: checkDaysOf(checks, answers),
    packOk: packOkDays(trips, debriefs),
    careOnTime: careOnTimeDays(bikes),
    ...planStars(weeklog),
  };
}
