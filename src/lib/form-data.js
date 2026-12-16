/**
 * «Form und Erholung» (Noah 20.10.2026 «1a 2b 3a 4a 5a»): everything the card and the page «Form» need,
 * live from the database: the day table (messwerte-data.js), the trips and the answers of the morning
 * check. The calculation is in form.js (pure, tested).
 */
import { liveQuery } from 'dexie';
import { db } from './db.js';
import { loadTable } from './messwerte-data.js';
import { addDays } from './health.js';
import { dayLoads, formSeries, readinessOf, recoveryParts, readiness, recoveryAlarm, tourOf, pastTours, RAMP_MAX } from './form.js';
import { ftpEstimate, DEFAULT_MAX, PLAN_KEY, planOf } from './training.js';
import { checkOf } from './flowcheck.js';
import { isExample } from './touren/aufraeumen.js';
import { readAll } from './sharedread.js';

/** The highest pulse of the last year's activities (at least 160), else the app's default. */
export function maxOf(acts, today) {
  const from = addDays(today, -365);
  const m = Math.max(0, ...acts.filter((a) => a.day >= from && Number.isFinite(a.hrMax)).map((a) => a.hrMax));
  return m >= 160 ? m : DEFAULT_MAX;
}

/** The median resting pulse of the 30 days before today, else 55. */
function restOf(table, today) {
  const v = Array.from({ length: 30 }, (_, i) => table.get(addDays(today, -1 - i))?.rhr)
    .filter(Number.isFinite)
    .sort((a, b) => a - b);
  return v.length >= 3 ? v[v.length >> 1] : 55;
}

/** All of «Form und Erholung» for today, from the parts the database holds. */
export function formOf({ table, trips: allTrips = [], checks = [], plan = [], today, days = 84 }) {
  // «Form und Erholung klüger» (Noah 23.11.2026 «ja»): the made-up example trips of the first start never count as «a tour is coming»
  const trips = allTrips.filter((x) => !isExample(x));
  const acts = [...table.values()].flatMap((r) => r.acts ?? []);
  const opts = { ftp: ftpEstimate(acts, today), rest: restOf(table, today), max: maxOf(acts, today) };
  const loads = dayLoads(acts, opts);
  const series = formSeries(loads, addDays(today, -(days - 1)), today);
  const c = checkOf(checks.find((x) => x.day === today), today);
  const felt = { sleep: c.sleep, energy: c.energy };
  // K3: the felt sleep and energy of every answered morning, for the days behind «Was heute zählt»
  const feltBy = new Map(checks.filter((x) => x?.day).map((x) => [x.day, (({ sleep, energy }) => ({ sleep, energy }))(checkOf(x, x.day))]));
  const parts = recoveryParts(table, today, felt, { span: true });
  const ready = readiness({ series, parts });
  return {
    today,
    opts,
    series,
    ready,
    rampHigh: ready?.ramp != null && ready.ramp > RAMP_MAX,
    alarm: recoveryAlarm(table, today),
    tour: tourOf(trips, table, today),
    past: pastTours(trips, table, today),
    felt,
    feltBy,
    trips,
    table,
    plan, // the planned sessions of Training (Cockpit-Idee 1: «Belastungslandschaft» shows them as an estimate)
  };
}

export async function loadForm(today, d = db) {
  const [table, trips, checks, planRow] = await Promise.all([loadTable(d), d.trips ? readAll(d, 'trips') : [], d.flowChecks ? d.flowChecks.where('day').aboveOrEqual(addDays(today, -31)).toArray() : [], d.settings ? d.settings.get(PLAN_KEY) : null]);
  return formOf({ table, trips, checks, plan: planOf(planRow?.value), today });
}
/** A Svelte store: the whole «Form und Erholung» of today, again after every change. */
export const formQuery = (today) => liveQuery(() => loadForm(today));

/**
 * «Körperwerte» (Noah 20.10.2026 «1-5 alle»): the readiness and the load of every day from..to, for the
 * tabs «Bereitschaft» and «Belastung». checks: flowChecks rows. → { ready: Map, load: Map }
 */
export function bodyExtras({ table, checks = [], from, to }) {
  const acts = [...table.values()].flatMap((r) => r.acts ?? []);
  const opts = { ftp: ftpEstimate(acts, to), rest: restOf(table, to), max: maxOf(acts, to) };
  const loads = dayLoads(acts, opts);
  const byDay = new Map(checks.map((c) => [c.day, checkOf(c, c.day)]));
  const ready = readinessOf(loads, table, byDay, from, to);
  const load = new Map([...loads].filter(([d]) => d >= from && d <= to));
  return { ready, load, checks: byDay };
}
