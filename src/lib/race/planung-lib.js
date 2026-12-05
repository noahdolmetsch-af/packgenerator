/**
 * «Rennplanung» (Noah 05.12.2026 «1a 2a 3a 4a 5b», Thread «Rennen»): the first tab of a race. It puts the points
 * Noah plans before a long race (his note «303, Hope, Hellenic») in one sensible order and shows where each stands.
 * Nothing is built twice: a point reads what other parts of the race already know (bike, packing list, race check,
 * bike countdown, supply check, strategy) and links to that part. What has no home yet stays a point you tick off
 * yourself (stored.planung.ticks). Pure functions; tested in tests/race-planung.test.js.
 *
 * stored.planung = { ticks: { [key]: true } }  – the points you ticked off by hand
 * A point: { key, group, title, href, state: 'done' | 'begun' | 'open' | 'warn', text, due, auto, ticked }
 * (text and title are English keys for t(); `args` fills the {…} of the text).
 */
import { filled, setupWeight } from './check-lib.js';
import { supplyOf, supplyLimit } from './coming-lib.js';
import { stepsOf, dueOf, daysTo } from './countdown-lib.js';
import { WAYS } from './strategy.js';

/** The groups in their order (Noah 05.12.2026 «3a»: decide, bike, kit, train and test). */
export const GROUPS = [
  { key: 'decide', title: 'Decide' },
  { key: 'bike', title: 'Bike|planung' },
  { key: 'kit', title: 'Kit' },
  { key: 'train', title: 'Train and test' },
];

/** The 21 points: where each leads to (a part of the race, or the race check). */
export const POINTS = [
  { key: 'register', group: 'decide', title: 'Registration', go: 'prepare' },
  { key: 'route', group: 'decide', title: 'Study the route', go: 'map' },
  { key: 'hours', group: 'decide', title: 'Hours per day and stops', go: 'strategy' },
  { key: 'sleep', group: 'decide', title: 'Sleep strategy', go: 'strategy' },
  { key: 'food', group: 'decide', title: 'Food strategy and resupply', go: 'route' },
  { key: 'bike', group: 'bike', title: 'Bike', go: 'prepare' },
  { key: 'bags', group: 'bike', title: 'Bags', go: 'check' },
  { key: 'bottles', group: 'bike', title: 'Bottles', go: 'prepare' },
  { key: 'mounts', group: 'bike', title: 'Mounts', go: 'prepare' },
  { key: 'lights', group: 'bike', title: 'Lights|planung', go: 'check' },
  { key: 'bikecheck', group: 'bike', title: 'Bike check a month before', go: 'check' },
  { key: 'wear', group: 'kit', title: 'Riding gear (what you wear at the start)', go: 'check' },
  { key: 'warm', group: 'kit', title: 'Warmth and rain', go: 'check' },
  { key: 'electronics', group: 'kit', title: 'Electronics', go: 'check' },
  { key: 'repair', group: 'kit', title: 'Repair and maintenance', go: 'check' },
  { key: 'hygiene', group: 'kit', title: 'Hygiene', go: 'check' },
  { key: 'tracker', group: 'kit', title: 'Tracker', go: 'weg' },
  { key: 'training', group: 'train', title: 'Training plan', go: 'weg' },
  { key: 'nights', group: 'train', title: 'Night rides', go: 'check' },
  { key: 'long', group: 'train', title: 'Very long days', go: 'weg' },
  { key: 'weigh', group: 'train', title: 'Weigh the loaded bike', go: 'check' },
];

/** The address a point leads to. */
export function hrefOf(go, tripId) {
  const id = encodeURIComponent(tripId);
  if (go === 'check') return `#/racecheck/${id}`;
  if (go === 'weg') return '#/weg';
  return `#/race/${id}/${go}`;
}

const cnt = (list, f) => list.filter(f).length;

/**
 * What the race already knows for each point: { state, text, args, due }; no key = nothing known (open, tick by hand).
 * ctx = { trip, stored, bike, items, today } (the race page's own context).
 */
export function autoOf(ctx, t = (x) => x) {
  const { trip, stored = {}, bike = null, items = [], today = '' } = ctx;
  const check = stored.check ?? {};
  const entries = Array.isArray(trip?.entries) ? trip.entries : [];
  const packed = cnt(entries, (e) => e.packed);
  const out = {};

  const atlas = stored.atlas ?? {};
  if (atlas.registered) out.register = { state: 'done', text: 'Registered' };

  const route = stored.route ?? trip?.route ?? null;
  if (route?.km) out.route = { state: 'begun', text: 'Route loaded · {km} km', args: { km: Math.round(route.km) } };

  const own = stored.assume ?? {};
  if (Object.values(own).some((v) => v != null && v !== '')) out.hours = { state: 'done', text: 'Your own numbers are set' };

  if (stored.way) out.sleep = { state: 'done', text: 'Way chosen: {way}', args: { way: t(WAYS.find((x) => x.key === stored.way)?.name ?? stored.way) } };
  else if (filled(check, 'schlaf').done > 0) out.sleep = { state: 'begun', text: 'Variants played through' };

  const sup = supplyOf(route?.km ? Math.round(route.km) : 0, [...(Array.isArray(stored.pois) ? stored.pois : [])], supplyLimit(stored));
  if (sup.state === 'ok') out.food = { state: 'done', text: 'No stretch over {km} km without supply', args: { km: sup.limit } };
  else if (sup.state === 'gap') out.food = { state: 'warn', text: 'Gap of {km} km without supply', args: { km: Math.round(sup.km) } };
  else if (sup.state === 'nostops') out.food = { state: 'open', text: 'No stops on the route yet' };

  if (bike) out.bike = { state: 'done', text: 'Your bike: {name}', args: { name: bike.name ?? bike.title ?? '' } };

  if (entries.length) {
    out.bags = packed >= entries.length ? { state: 'done', text: '{n} things packed', args: { n: packed } } : { state: 'begun', text: '{a} of {b} things packed', args: { a: packed, b: entries.length } };
  } else if (setupWeight(check).counted > 0) out.bags = { state: 'begun', text: 'Target setup weighed' };

  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const lights = entries.filter((e) => Number(byId[e.itemId]?.runH) > 0);
  if (lights.length) out.lights = { state: 'begun', text: '{n} lights on the list', args: { n: lights.length } };

  const steps = stepsOf(stored, t);
  const shop = steps.find((s) => s.id === 'cd-shop');
  if (shop) {
    const due = trip?.startDate ? dueOf(trip.startDate, shop.weeks) : null;
    out.bikecheck = shop.done ? { state: 'done', text: 'Bike service done' } : { state: 'open', text: 'Bike service in the shop', due: due && today ? { day: due, days: daysTo(today, due) } : null };
  }

  const w = setupWeight(check);
  if (w.counted > 0) out.weigh = { state: 'begun', text: '{kg} kg with every bag weighed', args: { kg: Math.round(w.full / 100) / 10 } };

  const nightDone = filled(check, 'nacht');
  if (nightDone.done > 0) out.nights = { state: 'begun', text: 'One night played through' };

  const liste = filled(check, 'liste');
  if (liste.done > 0) {
    for (const k of ['wear', 'warm', 'electronics', 'repair', 'hygiene']) out[k] = { state: 'begun', text: 'Basic list started' };
  }
  return out;
}

/** The points with their state: your tick beats what the race knows; without both a point is open. */
export function planungOf(ctx, t = (x) => x) {
  const ticks = ctx.stored?.planung?.ticks ?? {};
  const auto = autoOf(ctx, t);
  return POINTS.map((p) => {
    const a = auto[p.key] ?? null;
    const ticked = ticks[p.key] === true;
    const state = ticked ? 'done' : (a?.state ?? 'open');
    return { ...p, href: hrefOf(p.go, ctx.trip.id), state, text: a?.text ?? '', args: a?.args ?? null, due: a?.due ?? null, auto: a?.state === 'done', ticked };
  });
}

/** The count per group and in all: { groups: [{ key, title, done, of }], done, of }. */
export function countOf(points) {
  const groups = GROUPS.map((g) => {
    const ps = points.filter((p) => p.group === g.key);
    return { key: g.key, title: g.title, done: cnt(ps, (p) => p.state === 'done'), of: ps.length };
  });
  return { groups, done: cnt(points, (p) => p.state === 'done'), of: points.length };
}

/** Tick a point off or take the tick back: the patch for ctx.save (the old record stays as it is). */
export function tickPatch(stored = {}, key, on) {
  const ticks = { ...(stored.planung?.ticks ?? {}) };
  if (on) ticks[key] = true;
  else delete ticks[key];
  return { planung: { ...(stored.planung ?? {}), ticks } };
}
