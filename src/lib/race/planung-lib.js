/**
 * «Rennplanung» (Noah 05.12.2026 «1a 2a 3a 4a 5b», Thread «Rennen»): the first tab of a race. It puts the points
 * Noah plans before a long race (his note «303, Hope, Hellenic») in one sensible order and shows where each stands.
 * Nothing is built twice: a point reads what other parts of the race already know (bike, packing list, race check,
 * bike countdown, supply check, strategy) and links to that part. What has no home yet stays a point you tick off
 * yourself (stored.planung.ticks). Pure functions; tested in tests/race-planung.test.js.
 *
 * stored.planung = {
 *   ticks:  { [key]: true }                       – the points you ticked off by hand
 *   lists:  { bottles|mounts|hygiene: [{ id, text, l, done }] }  – your own lists of this race (step 2)
 *   notes:  { [key]: 'text' }                     – a note per point
 *   lightsOff: [itemId]                           – lights of the packing list you do not take (step 3)
 *   remind: { [key]: { when, day, todoId } }      – the reminder of a point, a to-do with a date (step 4)
 *   snaps:  [{ id, name, at, data }]               – named states of the planning, «Stand merken» (step 6)
 * }
 * A point: { key, group, title, href, state: 'done' | 'begun' | 'open' | 'warn', text, due, auto, ticked }
 * (text and title are English keys for t(); `args` fills the {…} of the text).
 */
import { filled, setupWeight } from './check-lib.js';
import { darkRiding, addDay, checkpointRows } from './race.js';
import { biggestGaps } from './files.js';
import { supplyOf, supplyLimit } from './coming-lib.js';
import { stepsOf, dueOf, daysTo } from './countdown-lib.js';
import { WAYS, loadedBy } from './strategy.js';
import { decodePolyline } from '../spur/polyline.js';
import { SLOT, ON_BIKE_SLOTS, CAGE_MAX_ITEMS } from '../bikes.js';
import { atlasLine } from './atlas.js';
import { PAPER_ROWS, paperDue } from './prep-lib.js';

/** The groups in their order (Noah 05.12.2026 «3a»: decide, bike, kit, train and test). */
export const GROUPS = [
  { key: 'decide', title: 'Decide' },
  { key: 'bike', title: 'Bike|planung' },
  { key: 'kit', title: 'Kit' },
  { key: 'train', title: 'Train and test' },
];

/** The 21 points: where each leads to (a part of the race, or the race check). */
export const POINTS = [
  // the route comes first (Noah 14.12.2026 «Strecke hochladen immer als erster Schritt»): without a route this point leads to «Prepare» to load it, with one to the map
  { key: 'route', group: 'decide', title: 'Load and study the route|planung', go: 'map' },
  { key: 'register', group: 'decide', title: 'Registration', go: 'prepare' },
  { key: 'hours', group: 'decide', title: 'Hours per day and stops', go: 'strategy' },
  { key: 'sleep', group: 'decide', title: 'Sleep strategy', go: 'strategy' },
  { key: 'food', group: 'decide', title: 'Food strategy and resupply', go: 'route' },
  { key: 'bike', group: 'bike', title: 'Bike', go: 'prepare' },
  { key: 'bags', group: 'bike', title: 'Bags', go: 'check', sheet: 'setup' },
  { key: 'bottles', group: 'bike', title: 'Bottles', go: 'prepare', list: true },
  { key: 'mounts', group: 'bike', title: 'Mounts', go: 'prepare', list: true },
  { key: 'lights', group: 'bike', title: 'Lights|planung', go: 'check', sheet: 'setup' },
  { key: 'bikecheck', group: 'bike', title: 'Bike check a month before', go: 'check', to: 'countdown' },
  { key: 'wear', group: 'kit', title: 'Riding gear (what you wear at the start)', go: 'check', sheet: 'liste' },
  { key: 'warm', group: 'kit', title: 'Warmth and rain', go: 'check', sheet: 'liste' },
  { key: 'electronics', group: 'kit', title: 'Electronics', go: 'check', sheet: 'liste' },
  { key: 'repair', group: 'kit', title: 'Repair and maintenance', go: 'check', sheet: 'liste' },
  { key: 'hygiene', group: 'kit', title: 'Hygiene', go: 'check', list: true, sheet: 'liste' },
  { key: 'tracker', group: 'kit', title: 'Tracker', go: 'weg' },
  { key: 'training', group: 'train', title: 'Training plan', go: 'weg' },
  { key: 'nights', group: 'train', title: 'Night rides', go: 'check', sheet: 'nacht' },
  { key: 'long', group: 'train', title: 'Very long days', go: 'weg' },
  { key: 'weigh', group: 'train', title: 'Weigh the loaded bike', go: 'check', sheet: 'setup' },
];

/**
 * The address a point leads to. A point of the race check names the sheet (`sheet`) or the card (`to`) it lives in, so the page
 * opens there and not at the top of its long page (Noah «1-5a» 18.12.2026, Klicktest Rennplanung); Check.svelte reads both.
 */
export function hrefOf(go, tripId, at = {}) {
  const id = encodeURIComponent(tripId);
  if (go === 'check') return `#/racecheck/${id}${at.sheet ? `?sheet=${at.sheet}` : at.to ? `?to=${at.to}` : ''}`;
  if (go === 'weg') return '#/trips/weg';
  return `#/race/${id}/${go}`;
}

const cnt = (list, f) => list.filter(f).length;

/**
 * What the race already knows for each point: { state, text, args, due }; no key = nothing known (open, tick by hand).
 * ctx = { trip, stored, bike, items, today } (the race page's own context), plus two things the Planung tab adds:
 * ctx.wear = wearForTrip(…) rows of the bike (parts that reach the end of their life before or on the race; «Verschleiss»), and
 * ctx.race + ctx.plan (the checkpoints with their cut-offs against the planned times).
 */
/** The route is «not clear» when its length is this share away from the length of the race list (Noah 16.12.2026). */
export const ROUTE_OFF = 0.15;

/** Under this many hours of buffer a cut-off is tight (the same limit the briefing marks). */
export const CUTOFF_TIGHT_H = 2;

/** The tightest cut-off of the plan: { name, h (buffer, negative = the plan arrives after it) } or null without a cut-off and a plan. */
export function tightestCutoff(race, plan) {
  if (!race?.checkpoints?.length || !plan) return null;
  let min = null;
  for (const r of checkpointRows(race, plan)) if (r.bufferH != null && (min == null || r.bufferH < min.h)) min = { name: r.name || '', h: Math.round(r.bufferH * 10) / 10 };
  return min;
}

export function autoOf(ctx, t = (x) => x) {
  const { trip, stored = {}, bike = null, items = [], today = '' } = ctx;
  const check = stored.check ?? {};
  const entries = Array.isArray(trip?.entries) ? trip.entries : [];
  const packed = cnt(entries, (e) => e.packed);
  const out = {};

  const atlas = stored.atlas ?? {};
  // a point turns green only by your tick or by a check the app made itself (Noah 16.12.2026 «1a 2a 3a 4a 5jetzt»): what you only said stays «begun»
  if (atlas.registered) out.register = { state: 'begun', text: 'Registered in your race list, not checked|planung' };
  else {
    // the paperwork (tab Prepare) knows the day to sign up: the planning says so instead of «nothing yet» (Noah «1-5a» 18.12.2026)
    const sign = (Array.isArray(stored.papers) ? stored.papers : PAPER_ROWS).find((r) => r?.id === 'pp-signup');
    const day = sign ? paperDue(sign, trip?.startDate ?? '') : '';
    if (sign?.done) out.register = { state: 'begun', text: 'Ticked in the paperwork, not checked|planung' };
    else if (day) out.register = { state: 'open', text: 'Sign-up day in the paperwork|planung', due: today ? { day, days: daysTo(today, day) } : null };
  }

  const route = stored.route ?? trip?.route ?? null;
  if (route?.km) {
    out.route = { state: 'begun', text: 'Route loaded · {km} km', args: { km: Math.round(route.km) } };
    // the race list knows the length too: a route far from it may be only a part of the race
    const list = atlasLine(atlas)?.km ?? 0;
    if (list > 0 && Math.abs(route.km - list) / list > ROUTE_OFF) out.route = { state: 'warn', text: 'Route {km} km loaded, your race list says {list} km: only a part?|planung', args: { km: Math.round(route.km), list: Math.round(list) } };
  } else out.route = { state: 'open', text: 'Load the route first: everything else builds on it|planung' };

  const own = stored.assume ?? {};
  if (Object.values(own).some((v) => v != null && v !== '')) out.hours = { state: 'begun', text: 'Your own numbers are set, not checked|planung' };
  // cut-offs against the plan (Noah 06.12.2026 «1-4a»): the tightest buffer; under CUTOFF_TIGHT_H it is a warning, else it fills an open point
  const cut = tightestCutoff(ctx.race, ctx.plan);
  if (cut) {
    if (cut.h < CUTOFF_TIGHT_H) out.hours = { state: 'warn', text: cut.h < 0 ? 'The plan arrives {h} h after the cut-off at {name}' : 'Tightest cut-off: {name}, {h} h buffer', args: { name: cut.name || '–', h: Math.abs(cut.h) } };
    else if (!out.hours) out.hours = { state: 'begun', text: 'Cut-offs are fine, tightest buffer {h} h', args: { h: cut.h } };
  }

  if (stored.way) out.sleep = { state: 'done', text: 'Way chosen: {way}', args: { way: t(WAYS.find((x) => x.key === stored.way)?.name ?? stored.way) } };
  else if (filled(check, 'schlaf').done > 0) out.sleep = { state: 'begun', text: 'Variants played through' };

  const sup = supplyOf(route?.km ? Math.round(route.km) : 0, [...(Array.isArray(stored.pois) ? stored.pois : [])], supplyLimit(stored));
  if (sup.state === 'ok') out.food = { state: 'done', text: 'No stretch over {km} km without supply', args: { km: sup.limit } };
  else if (sup.state === 'gap') out.food = { state: 'warn', text: 'Gap of {km} km without supply', args: { km: Math.round(sup.km) } };
  else if (sup.state === 'nostops') out.food = { state: 'open', text: 'No stops on the route yet' };

  if (bike) {
    // «Verschleiss» (Noah 06.12.2026 «1-4a»): a part that reaches the end of its life before or on the race turns the point into a hint
    const wear = Array.isArray(ctx.wear) ? ctx.wear : [];
    if (wear.length === 1) out.bike = { state: 'warn', text: 'Wear: {name} runs out before or on the race', args: { name: wear[0].name } };
    else if (wear.length > 1) out.bike = { state: 'warn', text: 'Wear: {n} parts run out before or on the race', args: { n: wear.length } };
    else out.bike = { state: 'begun', text: 'Your bike: {name}, not checked|planung', args: { name: bike.name ?? bike.title ?? '' } };
  }

  if (entries.length) {
    out.bags = packed >= entries.length ? { state: 'done', text: '{n} things packed', args: { n: packed } } : { state: 'begun', text: '{a} of {b} things packed', args: { a: packed, b: entries.length } };
  } else if (setupWeight(check).counted > 0) out.bags = { state: 'begun', text: 'Target setup weighed' };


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

  for (const p of POINTS.filter((x) => x.list)) {
    const rows = listOf(stored, p.key);
    if (!rows.length) continue;
    const ready = cnt(rows, (r) => r.done);
    out[p.key] = ready >= rows.length ? { state: 'done', text: '{n} ready', args: { n: ready } } : { state: 'begun', text: '{a} of {b} ready', args: { a: ready, b: rows.length } };
  }
  const lc = lightsOf(ctx);
  if (lc.lights.length) {
    if (lc.nightH == null) out.lights = { state: 'begun', text: '{n} lights on the list', args: { n: lc.lights.length } };
    else if (lc.missingH > 0) out.lights = { state: 'warn', text: '{h} h of the night are not covered', args: { h: lc.missingH } };
    else out.lights = { state: 'done', text: 'Lights cover the {h} h night', args: { h: lc.nightH } };
  }

  const liste = filled(check, 'liste');
  if (liste.done > 0) {
    for (const k of ['wear', 'warm', 'electronics', 'repair', 'hygiene']) out[k] = { state: 'begun', text: 'Basic list started' };
  }

  // what the packing list really shows (Noah 16.12.2026 «5jetzt»): gaps and doubts become visible, nothing here ever turns green by itself
  if (entries.length) {
    const byId = Object.fromEntries((ctx.items ?? []).map((i) => [i.id, i]));
    const listed = entries.map((e) => ({ e, it: byId[e.itemId] })).filter((x) => x.it);
    // bags: a bottle cage that holds more than a bottle and a snack
    const per = {};
    for (const e of entries) if (ON_BIKE_SLOTS.includes(e.slot)) per[e.slot] = (per[e.slot] ?? 0) + 1;
    const crowded = Object.entries(per).filter(([, n]) => n > CAGE_MAX_ITEMS).sort((a, b) => b[1] - a[1])[0];
    if (crowded) out.bags = { state: 'warn', text: '{n} things sit in {place}: a bag may fit better|planung', args: { n: crowded[1], place: t(SLOT[crowded[0]]?.name ?? crowded[0]) } };
    // lights: none at all, or one end named and the other not
    if (!lc.lights.length) out.lights = { state: 'warn', text: 'No light on the packing list yet|planung' };
    else {
      const front = lc.lights.some((l) => LIGHT_FRONT.test(l.name ?? ''));
      const rear = lc.lights.some((l) => LIGHT_REAR.test(l.name ?? ''));
      if (front && !rear) out.lights = { state: 'warn', text: 'A front light is on the list, a rear light is not|planung' };
      else if (rear && !front) out.lights = { state: 'warn', text: 'A rear light is on the list, a front light is not|planung' };
    }
    // tracker: only what the list says; whether the race demands one is in its rules
    const tr = listed.find((x) => TRACKER_NAME.test(x.it.name ?? ''));
    out.tracker = tr ? { state: 'begun', text: 'On the packing list: {name}|planung', args: { name: tr.it.name } } : { state: 'open', text: 'No tracker on the packing list yet|planung' };
    // weights: a sum with unknown weights is too low
    const noW = (rows) => rows.filter((x) => x.it.weightG == null).length;
    for (const [k, cat] of [['electronics', 'elec'], ['repair', 'tools']]) {
      const rows = listed.filter((x) => x.it.category === cat);
      const n = noW(rows);
      if (n > 0) out[k] = { state: out[k]?.state ?? 'open', text: '{n} of {m} things have no weight yet|planung', args: { n, m: rows.length } };
    }
    const nAll = noW(listed);
    if (nAll > 0 && !out.weigh) out.weigh = { state: 'open', text: '{n} things have no weight yet: a sum would be too low|planung', args: { n: nAll } };
  }

  // the route is not clear (far from the race list): the points that build on it do not turn green by themselves
  if (out.route?.state === 'warn') {
    for (const k of ['hours', 'sleep', 'food']) if (out[k]?.state === 'done') out[k] = { state: 'begun', text: 'Route not clear yet, see the first point|planung' };
  }
  return out;
}

const LIGHT_FRONT = /front|vorn|scheinwerfer|head ?(light|lamp)|stirnlampe|helmlampe/i;
const LIGHT_REAR = /rear|rück|hinten|tail|schlusslicht/i;
const TRACKER_NAME = /tracker|\bspot\b|inreach|live ?track|ortung|find ?my|airtag/i;

/* ---------- 3.1: what your real rides show (observation only, never a judgement) ---------- */

const DAY_MS = 864e5;
const dayShift = (day, n) => new Date(Date.parse(`${day}T12:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);

/** The outdoor bike rides of Strava, the watch and your own entries in one shape: [{ id, day, km, commute, startMs, durS, line }]. */
export function ridesSeen(acts = [], rides = []) {
  const fromActs = (acts ?? [])
    .filter((a) => (a.kind === 'ride' || a.kind === 'bike') && !a.trainer && a.km > 0 && a.day)
    .map((a) => {
      const startMs = typeof a.start === 'string' ? Date.parse(a.start) : NaN;
      const durS = Number(a.elapsedS ?? a.movingS) || 0;
      return { id: String(a.id), day: a.day, km: a.km, commute: !!a.commute, startMs: Number.isFinite(startMs) && durS > 0 ? startMs : null, durS, line: typeof a.line === 'string' ? a.line : null };
    });
  const own = (rides ?? [])
    .filter((r) => r.km > 0 && r.date)
    .map((r) => {
      const startMs = typeof r.startAt === 'string' ? Date.parse(r.startAt) : NaN;
      const durS = (Number(r.totalH ?? r.movingH) || 0) * 3600;
      return { id: String(r.id ?? `r-${r.date}`), day: r.date, km: r.km, commute: false, startMs: Number.isFinite(startMs) && durS > 0 ? startMs : null, durS, line: typeof r.line === 'string' ? r.line : null };
    });
  return [...fromActs, ...own];
}

/** Where a ride began: the first point of its line, else your home place ({ lat, lon }), else null (then its darkness is not judged). */
export function placeOf(ride, home = null) {
  const p = ride?.line ? decodePolyline(ride.line)[0] : null;
  if (p && Number.isFinite(p[0]) && Number.isFinite(p[1])) return { lat: p[0], lon: p[1] };
  return home && Number.isFinite(Number(home.lat)) && Number.isFinite(Number(home.lon)) ? { lat: Number(home.lat), lon: Number(home.lon) } : null;
}

/** The hours of a ride that fall between sunset and the next sunrise at `place` (sunAt(lat, lon, day) → { rise, set } in ms, or null). */
export function darkHoursOf(ride, sunAt, place) {
  if (!ride.startMs || !(ride.durS > 0) || typeof sunAt !== 'function' || !place) return 0;
  const end = ride.startMs + ride.durS * 1000;
  const d0 = new Date(ride.startMs).toISOString().slice(0, 10);
  let ms = 0;
  for (const d of [dayShift(d0, -1), d0]) {
    const a = sunAt(place.lat, place.lon, d);
    const b = sunAt(place.lat, place.lon, dayShift(d, 1));
    if (!a || !b) continue;
    ms += Math.max(0, Math.min(end, b.rise) - Math.max(ride.startMs, a.set));
  }
  return ms / 36e5;
}

/**
 * What the real rides say about a point, as a quiet line: { [key]: { text, args } }. Observation only: no state, no tick, no verdict.
 * training: the rides of 40 km and more in the last 8 weeks; long: the longest loaded ride next to the longest planned day;
 * nights: the rides of the last year that went into the dark (30 min or more; not to work, not on the trainer), with the longest
 * stretch in the dark. The dark is judged where the ride began (its line, else your home place), never at the start of the race.
 */
export function seenOf(ctx) {
  const { acts = [], rides = [], trips = [], stored = {}, plan = null, today = '', sunAt = null, home = null } = ctx;
  const all = ridesSeen(acts, rides);
  const out = {};
  if (!all.length) return out;

  if (today) {
    const from = dayShift(today, -56);
    const recent = all.filter((r) => r.km >= 40 && r.day >= from && r.day <= today);
    if (recent.length) {
      const km = Math.round(recent.reduce((s, r) => s + r.km, 0));
      out.training = recent.length === 1 ? { text: 'One ride of 40 km or more in the last 8 weeks, {km} km', args: { km } } : { text: '{n} rides of 40 km or more in the last 8 weeks, {km} km in all', args: { n: recent.length, km } };
    }
  }

  const isLoaded = loadedBy(trips, stored.loadedIds ?? []);
  const long = all.filter((r) => r.km >= 40);
  const loaded = long.filter((r) => isLoaded({ id: r.id, day: r.day }));
  const planned = Math.round(Math.max(0, ...(plan?.days ?? []).map((d) => Number(d.km) || 0)));
  const best = (rows) => Math.round(Math.max(...rows.map((r) => r.km)));
  if (loaded.length) out.long = planned > 0 ? { text: 'Longest loaded ride {km} km, planned {plan} km', args: { km: best(loaded), plan: planned } } : { text: 'Longest loaded ride {km} km', args: { km: best(loaded) } };
  else if (long.length) out.long = planned > 0 ? { text: 'Longest ride {km} km, planned {plan} km', args: { km: best(long), plan: planned } } : { text: 'Longest ride {km} km', args: { km: best(long) } };

  if (today && typeof sunAt === 'function') {
    const from = dayShift(today, -365);
    const hours = all
      .filter((r) => !r.commute && r.km >= 20 && r.day >= from && r.day <= today)
      .map((r) => darkHoursOf(r, sunAt, placeOf(r, home)))
      .filter((h) => h >= 0.5);
    if (hours.length) {
      const h = Math.round(Math.max(...hours) * 10) / 10;
      out.nights = hours.length === 1 ? { text: 'One ride in the dark in the last year, {h} h in the dark', args: { h } } : { text: '{n} rides in the dark in the last year, the longest {h} h in the dark', args: { n: hours.length, h } };
    }
  }
  return out;
}

/** Where each point gets its state from, and when it counts as done (Noah 16.12.2026 «jeder Schritt zeigt Quelle und Definition von fertig», P1 of the draft «Rennplanung Soll–Ist»). Only words; the state itself stays in autoOf. */
export const SOURCE_DONE = {
  route: { source: "The route of the race (tab Prepare) and the length in your race list|planung", done: "the whole route is loaded and fits the race list|planung" },
  register: { source: "Your race list; it is what you said, not a confirmation|planung", done: "you hold the confirmation or the start number|planung" },
  hours: { source: "Your own numbers and the cut-offs against the plan (tab Strategy)|planung", done: "the hours a day fit the route and every cut-off has a buffer|planung" },
  sleep: { source: "The way chosen in tab Strategy|planung", done: "every night has a place and a plan B|planung" },
  food: { source: "The stops along the route (tab Route)|planung", done: "no stretch is longer than your limit without supply, checked on the whole route|planung" },
  bike: { source: "The bike of the trip and its wear|planung", done: "the bike is chosen and fits the race|planung" },
  bags: { source: "The packing list of the trip|planung", done: "every place holds what fits it and nothing is left over|planung" },
  bottles: { source: "Your list in this window|planung", done: "the litres match the longest stretch without water|planung" },
  mounts: { source: "Your list in this window|planung", done: "every mount is on the bike and holds|planung" },
  lights: { source: "The lights of the packing list and the longest night of the plan|planung", done: "front, rear and a spare cover the longest night|planung" },
  bikecheck: { source: "The bike countdown|planung", done: "the service is done and a test ride follows|planung" },
  wear: { source: "The packing list (race check)|planung", done: "what you wear at the start is chosen|planung" },
  warm: { source: "The packing list (race check)|planung", done: "warm and rain kit fit the weather and the night|planung" },
  electronics: { source: "The packing list (race check)|planung", done: "every device has a weight and a charging plan|planung" },
  repair: { source: "The packing list (race check)|planung", done: "the repair kit is complete and tested|planung" },
  hygiene: { source: "Your list in this window|planung", done: "your small kit is chosen|planung" },
  tracker: { source: "The packing list; the rules of the race are not read|planung", done: "you know whether the race demands a tracker and it is tested|planung" },
  training: { source: "Your rides (observation only)|planung", done: "you have a plan for the weeks left that you can keep|planung" },
  nights: { source: "Your rides (observation only)|planung", done: "you rode a night test with light, navigation and charging|planung" },
  long: { source: "Your rides (observation only)|planung", done: "a long loaded ride is behind you and the stops were reviewed|planung" },
  weigh: { source: "The weights in the race check|planung", done: "the loaded bike was weighed and compared with the list|planung" },
};

/**
 * What to do next at a point the race knows nothing about yet: one line instead of «nothing yet» (Noah «1-5a» 18.12.2026, Klicktest
 * Rennplanung: 17 rows said «nothing yet» and not where to begin). English keys for t().
 */
export const NEXT_STEP = {
  register: 'Sign up and keep the confirmation|planung',
  hours: 'Set your hours a day under Strategy|planung',
  sleep: 'Choose hotel, mixed or tent under Strategy|planung',
  food: 'Load the route and its stops first|planung',
  bike: 'Choose the bike of this race|planung',
  bags: 'Start the packing list of the race|planung',
  bottles: 'Write down your bottles|planung',
  mounts: 'Write down your mounts|planung',
  lights: 'Put your lights on the packing list|planung',
  bikecheck: 'Plan the service in the shop|planung',
  wear: 'Choose what you wear at the start|planung',
  warm: 'Choose your warm and rain kit|planung',
  electronics: 'List your devices and how you charge them|planung',
  repair: 'Put the repair kit together|planung',
  hygiene: 'Write down your small kit|planung',
  tracker: 'Choose a tracker|planung',
  training: 'Make a plan backwards from the race day|planung',
  nights: 'Ride one night as a test|planung',
  long: 'Ride a long loaded day as a test|planung',
  weigh: 'Weigh the bike with all bags|planung',
};

/** The points with their state: your tick beats what the race knows; without both a point is open. */
export function planungOf(ctx, t = (x) => x) {
  const ticks = ctx.stored?.planung?.ticks ?? {};
  const hidden = hiddenOf(ctx.stored);
  const auto = autoOf(ctx, t);
  const seen = seenOf(ctx);
  return POINTS.map((p) => {
    const a = auto[p.key] ?? null;
    const ticked = ticks[p.key] === true;
    const state = ticked ? 'done' : (a?.state ?? 'open');
    const r = ctx.stored?.planung?.remind?.[p.key] ?? null;
    // the route point leads to the loading of the route as long as there is none
    const go = p.key === 'route' && !(ctx.stored?.route?.km || ctx.trip?.route?.km) ? 'prepare' : p.go;
    return { ...p, href: hrefOf(go, ctx.trip.id, p), state, hint: a?.text ? '' : NEXT_STEP[p.key] ?? '', text: a?.text ?? '', args: a?.args ?? null, due: a?.due ?? null, auto: a?.state === 'done', ticked, hidden: hidden[p.key] === true, remind: r?.day ? r : null, seen: seen[p.key] ? { text: seen[p.key].text, args: seen[p.key].args ?? null } : null };
  });
}

/** The count per group and in all: { groups: [{ key, title, done, of }], done, of }. A hidden point is not counted. */
export function countOf(points) {
  const shown = points.filter((p) => !p.hidden);
  const groups = GROUPS.map((g) => {
    const ps = shown.filter((p) => p.group === g.key);
    return { key: g.key, title: g.title, done: cnt(ps, (p) => p.state === 'done'), of: ps.length };
  });
  return { groups, done: cnt(shown, (p) => p.state === 'done'), of: shown.length };
}

/** The points you hid for this race: { [key]: true }. Nothing is deleted: ticks, lists, notes and reminders stay as they are. */
export const hiddenOf = (stored) => {
  const h = stored?.planung?.hidden;
  return h && typeof h === 'object' && !Array.isArray(h) ? Object.fromEntries(Object.entries(h).filter(([k, v]) => v === true && POINTS.some((p) => p.key === k))) : {};
};

/** Hide a point or bring it back: the patch for ctx.save. */
export function hidePatch(stored = {}, key, on) {
  const hidden = { ...hiddenOf(stored) };
  if (on) hidden[key] = true;
  else delete hidden[key];
  return { planung: { ...(stored.planung ?? {}), hidden } };
}

/** The count to keep with the race (stored.planung.sum), so the race row can name it without computing the whole planning. null when it says nothing yet. */
export function sumPatch(stored = {}, points) {
  const c = countOf(points);
  const old = stored.planung?.sum;
  if (!old && c.done === 0) return null;
  if (old && old.done === c.done && old.of === c.of) return null;
  return { planung: { ...(stored.planung ?? {}), sum: { done: c.done, of: c.of } } };
}

/**
 * The days the time plan needs, kept with the race (stored.planDays), so the tour page can say «Plan braucht 4» next to the goal
 * «Ziel: 2 Tage» without computing the whole plan (La-Gloria-Klicktest, Noah «1b» 31.12.2026). null when nothing changed.
 */
export function planDaysPatch(stored = {}, plan) {
  const n = plan?.days?.length;
  if (!Number.isFinite(n) || n < 1 || stored.planDays === n) return null;
  return { planDays: n };
}

/** What the race row may say: { done, of } from stored.planung.sum, or null. */
export function sumOf(stored) {
  const s = stored?.planung?.sum;
  return s && Number.isFinite(s.done) && Number.isFinite(s.of) && s.of > 0 ? { done: s.done, of: s.of } : null;
}

/** Tick a point off or take the tick back: the patch for ctx.save (the old record stays as it is). */
export function tickPatch(stored = {}, key, on) {
  const ticks = { ...(stored.planung?.ticks ?? {}) };
  if (on) ticks[key] = true;
  else delete ticks[key];
  return { planung: { ...(stored.planung ?? {}), ticks } };
}

/* ---------- step 2: your own lists per race ---------- */

const planOf = (stored) => stored?.planung ?? {};
const num = (v) => (v === '' || v == null || !Number.isFinite(Number(v)) || Number(v) < 0 ? null : Math.round(Number(v) * 100) / 100);

/** The list of a point (bottles, mounts, hygiene), made safe: [{ id, text, l, done }]. */
export const listOf = (stored, key) =>
  (Array.isArray(planOf(stored).lists?.[key]) ? planOf(stored).lists[key] : [])
    .filter((r) => r?.id && String(r.text ?? '').trim())
    .map((r) => ({ id: r.id, text: String(r.text).trim(), l: num(r.l), done: r.done === true }));

/** Save a whole list (add, change, tick, delete all go through here); the rest of the record stays as it is. */
export const listPatch = (stored, key, list) => ({ planung: { ...planOf(stored), lists: { ...(planOf(stored).lists ?? {}), [key]: list } } });
export const addToList = (stored, key, text, id, l = null) => (String(text ?? '').trim() ? listPatch(stored, key, [...listOf(stored, key), { id, text: String(text).trim(), l: num(l), done: false }]) : null);
export const changeInList = (stored, key, id, change) => listPatch(stored, key, listOf(stored, key).map((r) => (r.id === id ? { ...r, ...change } : r)));
export const removeFromList = (stored, key, id) => listPatch(stored, key, listOf(stored, key).filter((r) => r.id !== id));

/** The litres of your bottles (those with a size) and the longest stretch of the route without water. */
export function bottlesOf(stored, routeKm, pois = []) {
  const rows = listOf(stored, 'bottles');
  const litres = Math.round(rows.filter((r) => r.l).reduce((a, r) => a + r.l, 0) * 100) / 100;
  const gap = routeKm && pois.length ? biggestGaps(pois, routeKm, ['water'], 1)[0] : null;
  return { rows, litres, gapKm: gap ? gap.km : null };
}

/** A note per point. */
export const notePatch = (stored, key, text) => {
  const notes = { ...(planOf(stored).notes ?? {}) };
  if (String(text ?? '').trim()) notes[key] = String(text);
  else delete notes[key];
  return { planung: { ...planOf(stored), notes } };
};

/* ---------- step 3: the lights against the night ---------- */

/**
 * The lights of this race: the things on its packing list that have a burn time (runH), with your choice «not this time».
 * The night: the longest stretch in the dark you ride in the plan (the same count as «Light» on the route part). The lights
 * burn one after another, so their hours add up; what is missing is the night minus that. `ctx.sun(day)` gives sunrise and
 * sunset at the start (the page makes it with sunTimes, so this file stays free of the heavy imports).
 * → { lights: [{ id, name, runH, chargeH, on }], burnH, nightH (null without a plan), nights, missingH }
 */
export function lightsOf(ctx) {
  const { trip, stored = {}, items = [], plan = null, sun: sunAt = null } = ctx;
  const off = new Set(planOf(stored).lightsOff ?? []);
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const seen = new Set();
  const lights = [];
  for (const e of Array.isArray(trip?.entries) ? trip.entries : []) {
    const it = byId[e.itemId];
    if (!it || seen.has(it.id) || !(Number(it.runH) > 0)) continue;
    seen.add(it.id);
    lights.push({ id: it.id, name: it.name, runH: Number(it.runH), chargeH: Number(it.chargeH) > 0 ? Number(it.chargeH) : null, on: !off.has(it.id) });
  }
  const burnH = Math.round(lights.filter((l) => l.on).reduce((a, l) => a + l.runH, 0) * 10) / 10;
  const nights = plan && sunAt ? darkRiding(plan, sunAt, burnH || 8) : [];
  const nightH = nights.length ? Math.max(...nights.map((n) => n.darkH)) : null;
  return { lights, burnH, nightH, nights, missingH: nightH != null ? Math.max(0, Math.round((nightH - burnH) * 10) / 10) : 0 };
}

/**
 * What the briefing sheet takes from your planning: the lists (bottles, mounts, hygiene), the notes and the lights you
 * ride with. Hidden points stay out. Read only, the sheet changes nothing.
 * → { lists: [{ key, title, items: [{ id, text, l, done }] }], notes: [{ key, title, text }], lights: { items, nightH } | null }
 */
export function briefOf(ctx) {
  const stored = ctx.stored ?? {};
  const hidden = hiddenOf(stored);
  const shown = POINTS.filter((p) => !hidden[p.key]);
  const lists = shown.filter((p) => p.list).map((p) => ({ key: p.key, title: p.title, items: listOf(stored, p.key) })).filter((x) => x.items.length);
  const notes = shown.map((p) => ({ key: p.key, title: p.title, text: String(planOf(stored).notes?.[p.key] ?? '').trim() })).filter((x) => x.text);
  const lc = lightsOf(ctx);
  const on = lc.lights.filter((l) => l.on);
  return { lists, notes, lights: on.length ? { items: on.map((l) => ({ id: l.id, name: l.name, runH: l.runH })), nightH: lc.nightH } : null };
}

export const lightPatch = (stored, id, on) => {
  const off = new Set(planOf(stored).lightsOff ?? []);
  if (on) off.delete(id);
  else off.add(id);
  return { planung: { ...planOf(stored), lightsOff: [...off] } };
};

/* ---------- step 4: a reminder per point ---------- */

/** When you can be reminded: days before the start (`day` is your own date). */
export const REMINDS = [
  { k: '1w', days: 7, label: 'A week before' },
  { k: '3d', days: 3, label: '3 days before' },
  { k: 'eve', days: 1, label: 'The evening before' },
  { k: 'day', days: null, label: 'Own date' },
];
/** The day of a reminder: the start minus its days; your own date for `day`; '' when it cannot be known. */
export function remindDay(startDate, when, own = '') {
  const r = REMINDS.find((x) => x.k === when);
  if (!r) return '';
  if (r.days == null) return /^\d{4}-\d{2}-\d{2}$/.test(own) ? own : '';
  return startDate ? addDay(startDate, -r.days) : '';
}
export const remindPatch = (stored, key, value) => {
  const remind = { ...(planOf(stored).remind ?? {}) };
  if (value) remind[key] = value;
  else delete remind[key];
  return { planung: { ...planOf(stored), remind } };
};
/** The reminders whose day moved with the start date: [{ key, day, todoId }]. */
export function remindsToMove(stored, startDate) {
  const out = [];
  for (const [key, r] of Object.entries(planOf(stored).remind ?? {})) {
    if (!r?.todoId || r.when === 'day') continue;
    const day = remindDay(startDate, r.when);
    if (day && day !== r.day) out.push({ key, day, todoId: r.todoId });
  }
  return out;
}

/* ---------- step 5: take over from another race ---------- */

/** What can come along (Noah 05.12.2026 «4a»: he chooses). */
export const TAKE = [
  { k: 'lists', label: 'My lists (bottles, mounts, hygiene)' },
  { k: 'notes', label: 'My notes' },
  { k: 'ticks', label: 'My ticks' },
  { k: 'lights', label: 'My choice of lights' },
  { k: 'hidden', label: 'The points I hide' },
  { k: 'remind', label: 'The reminders (for the days of this race)' },
];

/** What another race has to take: { lists: number of things, notes, ticks, lights, remind }. */
export function takeCounts(other = {}) {
  const p = planOf(other);
  return {
    lists: ['bottles', 'mounts', 'hygiene'].reduce((a, k) => a + listOf(other, k).length, 0),
    notes: Object.keys(p.notes ?? {}).length,
    ticks: Object.keys(p.ticks ?? {}).length,
    lights: (p.lightsOff ?? []).length,
    hidden: Object.keys(hiddenOf(other)).length,
    remind: Object.values(p.remind ?? {}).filter((r) => r?.when && r.when !== 'day').length,
  };
}

/**
 * The planning of another race laid into this one. Lists: its things are added after yours (a thing that is already there by
 * name stays once) and come along not ticked off; notes only where you wrote none; ticks and the choice of lights are added
 * to yours. Reminders are not copied: `reminds` says which ones to make again for the days of this race.
 * what = { lists, notes, ticks, lights, hidden, remind } (true = take it). → { patch (for ctx.save), reminds: [{ key, when }], n (things taken) }
 */
export function takeOverPlan(mine, other, what = {}, id = () => `pl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`) {
  const m = planOf(mine);
  const o = planOf(other);
  const next = { ...m };
  let n = 0;
  if (what.lists) {
    const lists = { ...(m.lists ?? {}) };
    for (const k of ['bottles', 'mounts', 'hygiene']) {
      const have = listOf(mine, k);
      const names = new Set(have.map((r) => r.text.toLowerCase()));
      const add = listOf(other, k).filter((r) => !names.has(r.text.toLowerCase())).map((r) => ({ id: id(), text: r.text, l: r.l, done: false }));
      if (add.length) lists[k] = [...have, ...add];
      n += add.length;
    }
    next.lists = lists;
  }
  if (what.notes) {
    const notes = { ...(m.notes ?? {}) };
    for (const [k, v] of Object.entries(o.notes ?? {})) {
      if (String(notes[k] ?? '').trim() || !String(v ?? '').trim()) continue;
      notes[k] = v;
      n++;
    }
    next.notes = notes;
  }
  if (what.ticks) {
    const ticks = { ...(m.ticks ?? {}) };
    for (const k of Object.keys(o.ticks ?? {})) {
      if (ticks[k]) continue;
      ticks[k] = true;
      n++;
    }
    next.ticks = ticks;
  }
  if (what.lights) {
    const off = new Set(m.lightsOff ?? []);
    for (const lid of o.lightsOff ?? []) {
      if (off.has(lid)) continue;
      off.add(lid);
      n++;
    }
    next.lightsOff = [...off];
  }
  if (what.hidden) {
    const hidden = { ...hiddenOf(mine) };
    for (const k of Object.keys(hiddenOf(other))) {
      if (hidden[k]) continue;
      hidden[k] = true;
      n++;
    }
    next.hidden = hidden;
  }
  const reminds = what.remind
    ? Object.entries(o.remind ?? {})
        .filter(([k, r]) => r?.when && r.when !== 'day' && !(m.remind ?? {})[k])
        .map(([key, r]) => ({ key, when: r.when }))
    : [];
  return { patch: { planung: next }, reminds, n: n + reminds.length };
}

/* ---------- step 6: named states («Stand merken») ---------- */

const clone = (v) => JSON.parse(JSON.stringify(v ?? null));

/** What a state keeps: ticks, lists, notes, the choice of lights, the hidden points and the reminders (day and kind, no to-do: that is made again). */
export function snapData(stored) {
  const p = planOf(stored);
  const remind = {};
  for (const [k, r] of Object.entries(p.remind ?? {})) if (r?.when) remind[k] = { when: r.when, day: r.when === 'day' ? (r.day ?? '') : '' };
  return { ticks: clone(p.ticks ?? {}), lists: clone(p.lists ?? {}), notes: clone(p.notes ?? {}), lightsOff: clone(p.lightsOff ?? []), hidden: hiddenOf(stored), remind };
}

/** The named states of a race, newest first, made safe. */
export const snapsOf = (stored) =>
  (Array.isArray(planOf(stored).snaps) ? planOf(stored).snaps : [])
    .filter((x) => x?.id && x.data)
    .slice()
    .sort((a, b) => String(b.at ?? '').localeCompare(String(a.at ?? '')));

/** How much a state holds, for its row: { ticks, things (list entries), notes, remind }. */
export function snapCounts(snap) {
  const d = snap?.data ?? {};
  return {
    ticks: Object.keys(d.ticks ?? {}).length,
    things: Object.values(d.lists ?? {}).reduce((a, l) => a + (Array.isArray(l) ? l.length : 0), 0),
    notes: Object.values(d.notes ?? {}).filter((x) => String(x ?? '').trim()).length,
    remind: Object.keys(d.remind ?? {}).length,
  };
}

/** Keep the planning as it is now under a name (empty name → `fallback`). → patch for ctx.save. */
export function addSnap(stored, name, id, at, fallback = '') {
  const p = planOf(stored);
  const nm = String(name ?? '').trim().slice(0, 60) || String(fallback);
  return { planung: { ...p, snaps: [...snapsOf(stored).reverse(), { id, name: nm, at, data: snapData(stored) }] } };
}

export function renameSnap(stored, id, name) {
  const p = planOf(stored);
  const nm = String(name ?? '').trim().slice(0, 60);
  if (!nm) return {};
  return { planung: { ...p, snaps: (p.snaps ?? []).map((x) => (x.id === id ? { ...x, name: nm } : x)) } };
}

export function removeSnap(stored, id) {
  const p = planOf(stored);
  return { planung: { ...p, snaps: (p.snaps ?? []).filter((x) => x.id !== id) } };
}

/**
 * Put the planning back to a state. The states themselves stay. The reminders are not set here: `reminds` says which
 * ones to make again ([{ key, when, day }], day = what the state kept, '' for «from the start day»).
 * → { patch (for ctx.save), reminds, drop (to-do ids of the reminders you have now) } or null when there is no such state.
 */
export function restoreSnap(stored, id) {
  const snap = snapsOf(stored).find((x) => x.id === id);
  if (!snap) return null;
  const p = planOf(stored);
  const d = clone(snap.data);
  const reminds = Object.entries(d.remind ?? {}).map(([key, r]) => ({ key, when: r.when, day: r.day ?? '' }));
  const drop = Object.values(p.remind ?? {}).map((r) => r?.todoId).filter(Boolean);
  return { patch: { planung: { ...p, ticks: d.ticks, lists: d.lists, notes: d.notes, lightsOff: d.lightsOff, hidden: d.hidden ?? {}, remind: {} } }, reminds, drop };
}
