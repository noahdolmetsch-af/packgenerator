/**
 * «Skitouren-Vorschläge» (Noah 01.12.2026 «1a 2a 3a 4a 5a», Steckbrief steckbrief-skitouren-vorschlaege.md): ski tours from the open data
 * set «Skirouten» (© swisstopo, Swiss Alpine Club SAC), suggested by what the app knows: your home place, the metres you usually climb,
 * the peaks you have not been on. Pure functions, tested in tests/skivorschlaege.test.js. The data (data/routen.js) loads only with the page.
 *
 * What the suggestions never do (the same line as lib/mountain/snow.js): they never rate avalanche danger, the terrain or the weather.
 * There is no traffic light, no «good», «safe» or «feasible», nothing is sorted by snowfall. Weather and fresh snow are numbers.
 * The ascent time is the figure of the SAC guide book (a guide value), the turnaround time stays your own entry in «Skitour planen».
 */
import { crowKm, travelMin, ZURICH_HB } from '../vorschlaege/anreise.js';
import { roadExtra, round5 } from './genauer.js';

/** The SAC grades in order (1..13): the scale of the ski tours. */
export const GRADES = ['L', 'L+', 'WS-', 'WS', 'WS+', 'ZS-', 'ZS', 'ZS+', 'S-', 'S', 'S+', 'SS-', 'SS'];
export const gradeName = (g) => GRADES[g - 1] ?? '';
/** At the start up to WS+ and 1300 m of climb; steeper grades are folded away, never left out (Noah «2a»). */
export const GRADE_STD = 5;
export const HM_STD = 1300;
/** The way to the start by car in minutes; 0 = the whole of Switzerland (Noah «5b» 01.12.2026, instead of «5a»: day tours up to 2 hours). A narrower way is a filter. */
export const AWAY_STD = 0;
export const AWAYS = [0, 60, 90, 120, 180];
export const HMS = [800, 1000, 1300, 1600];
/** «Climb from … to …» (Noah «2b» 17.12.2026): the lower end of the climb filter; 0 = no lower end. */
export const HM_MINS = [0, 400, 600, 800, 1000, 1200];
/** «Like your usual climb» (Noah «2b» 17.12.2026): the routes whose climb is within this many metres of the middle of your last ski tours. */
export const USUAL_BAND = 150;
/** The groups of the page, with their rules (minutes of the way by car, climb in m, height of the peak). */
export const EARLY = { away: 90, hm: 1000 };
export const HIGH_M = 3000;
export const GROUP_SIZE = 3;

const HUT = /h[üu]tte|cabane|capanna|camona|cadorna|biwak|bivacco|bivouac|refuge|rifugio|berghaus|hospiz|hospice|jungfraujoch/i;
const ROAD = /pass\b|passo|passhöhe|furka|klausen|grimsel|nufenen|susten|oberalp|gotthard|lukmanier|simplon|julier|albula|flüela|bernina|splügen|bernhardin|belv[ée]d[èe]re/i;
const LIFT = /bergstation|seilbahn|skigebiet|skilift|talstation|gondel|sesselbahn|skiliftstation|\blift\b/i;
/** The first part of a route name is where it starts: «Vom Stausee zur Leglerhütte» starts at the lake. */
const startOf = (name) => String(name ?? '').split(/\s(?:zur|zum|zu|nach|auf|über|via|bis)\s/i)[0].slice(0, 60);

/**
 * The route of a data row: [id, sacTourId, name, peak, peakM, climbM, ascentMin, grade, canton, km, line].
 * kind: 'hut' (the route starts at a hut: you need a night there) or 'day'. road: the start is on a pass, so check the road in winter.
 * lift: the start is at a cable car or ski area (it costs). start: [lat, lon]; startM: height of the start (peak minus climb).
 */
export function routeOf(row) {
  const [id, tid, name, peak, alt, hm, min, grade, canton, km, enc] = row;
  let a = enc[0];
  let o = enc[1];
  const line = [[a / 1e4, o / 1e4]];
  for (let i = 2; i < enc.length; i += 2) {
    a += enc[i];
    o += enc[i + 1];
    line.push([a / 1e4, o / 1e4]);
  }
  const head = startOf(name);
  return {
    id: `sk-${id}`,
    sac: tid,
    name,
    peak,
    alt,
    hm,
    min,
    grade,
    canton: canton || '',
    km,
    line,
    start: line[0],
    end: line[line.length - 1],
    startM: alt - hm,
    kind: HUT.test(head) ? 'hut' : 'day',
    road: ROAD.test(head),
    lift: LIFT.test(head),
  };
}

export const routesOf = (rows = []) => rows.map(routeOf);

/** The SAC portal page of a route (a link only: the text of the portal is the SAC's). */
export const sacUrl = (r) => `https://www.sac-cas.ch/de/huetten-und-touren/sac-tourenportal/${r.sac}/skitouren/${String(r.id).replace(/^sk-/, '')}`;
/** The SLF avalanche bulletin: a link only, the app reads and rates nothing (Noah 21.10.2026). */
export const BULLETIN_URL = 'https://www.slf.ch/de/lawinenbulletin-und-schneesituation/';

const placeOf = (home) => (home && Number.isFinite(Number(home.lat)) && Number.isFinite(Number(home.lon)) ? [Number(home.lat), Number(home.lon)] : [ZURICH_HB.lat, ZURICH_HB.lon]);

/** The way to the start: { km, car, pt } crow km and the estimated minutes by car and by public transport (anreise.js), from home or Zurich. */
export function wayOf(r, home) {
  const km = crowKm(placeOf(home), r.start);
  // Noah 04.12.2026 «1b»: still an estimate, a little slower for a start high up the valley (genauer.js roadExtra)
  return { km: Math.round(km), car: round5(travelMin(km, 'car') + roadExtra(r.startM, 'car')), pt: round5(travelMin(km, 'pt') + roadExtra(r.startM, 'pt')), fromHome: !!home && Number.isFinite(Number(home.lat)) };
}

/* ---------- the filters (kept on this device) ---------- */

export const FILTER_STD = { regions: [], maxGrade: GRADE_STD, minHm: 0, maxHm: HM_STD, maxAway: AWAY_STD };
export function cleanFilter(f) {
  const ok = (v, list, d) => (list.includes(v) ? v : d);
  const maxHm = ok(f?.maxHm, HMS, HM_STD);
  const minHm = ok(f?.minHm, HM_MINS, 0);
  return {
    regions: Array.isArray(f?.regions) ? f.regions.filter((x) => typeof x === 'string' && x.length === 2) : [],
    maxGrade: GRADES.some((_, i) => i + 1 === f?.maxGrade) ? f.maxGrade : GRADE_STD,
    // a «from» that is not below the «up to» would show nothing: it falls back to no lower end
    minHm: minHm < maxHm ? minHm : 0,
    maxHm,
    maxAway: ok(f?.maxAway, AWAYS, AWAY_STD),
  };
}
export const isStd = (f) => JSON.stringify(cleanFilter(f)) === JSON.stringify(FILTER_STD);

/**
 * The routes that pass the filter. ctx: { home, hidden: Set of ids }. A hut tour is not held back by the way (Noah «5a»).
 * Hidden routes («Not for me») never come back.
 */
export function filterRoutes(routes, flt, ctx = {}) {
  const f = cleanFilter(flt);
  const hidden = ctx.hidden ?? new Set();
  return routes.filter((r) => {
    if (hidden.has(r.id)) return false;
    if (f.regions.length && !f.regions.includes(r.canton)) return false;
    if (r.grade > f.maxGrade || r.hm > f.maxHm || r.hm < f.minHm) return false;
    if (f.maxAway > 0 && r.kind === 'day' && wayOf(r, ctx.home).car > f.maxAway) return false;
    return true;
  });
}

/* ---------- ideas ---------- */

/** A small seeded random number generator: the same day gives the same suggestions, «Another suggestion» moves the seed. */
export function rng(seed) {
  let h = 1779033703 ^ String(seed).length;
  for (const c of String(seed)) {
    h = Math.imul(h ^ c.charCodeAt(0), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const norm = (s) => String(s ?? '').toLowerCase().replace(/\s*\(.*?\)\s*/g, ' ').replace(/[^a-zäöüéèàç0-9]+/g, ' ').trim();
/** The ski trips that are over (finished, or their day has passed), not skipped: only these say what you usually climb and which peaks you know (a trip that is only planned has not happened yet). */
export const pastOf = (skiTrips = [], today = '') =>
  skiTrips.filter((t) => t && !t.skipped && (!!t.finished || t.status === 'done' || (!!t.startDate && !!today && t.startDate < today)));
/** The peaks you have been on: the names of the peaks in the Gipfelbuch (ski or hike) and on your ski tours. → a Set of normalised names. */
export function visitedOf(book, skiTrips = []) {
  const out = new Set();
  for (const p of book?.places ?? []) if (p?.name) out.add(norm(p.name));
  for (const t of skiTrips) {
    const p = t?.ski?.peak || t?.ski?.plan?.peak;
    if (p) out.add(norm(p));
  }
  return out;
}
/** The names of a peak: «Chli Furkahorn / Klein Furkahorn» has two, any of them in your summit book makes it a peak you know. */
export const peakNames = (p) => String(p ?? '').split(/\s\/\s/).map(norm).filter(Boolean);
/** The name for a card: the first one (the others stay on the route page). */
export const shortName = (p) => String(p ?? '').split(/\s\/\s/)[0].trim();
export const isNewPeak = (r, visited) => !!visited && visited.size > 0 && !peakNames(r.peak).some((n) => visited.has(n));

/** The climb of your last ski tours (metres): the middle of the last five, or null without a tour (trip.ski.hm, trip.ski.plan.hm). */
export function usualHm(skiTrips = []) {
  const hms = skiTrips
    .filter((t) => t?.ski?.hm > 0 || t?.ski?.plan?.hm > 0)
    .sort((a, b) => String(b.startDate ?? '').localeCompare(String(a.startDate ?? '')))
    .slice(0, 5)
    .map((t) => Number(t.ski.hm) || Number(t.ski.plan.hm))
    .sort((a, b) => a - b);
  return hms.length ? hms[Math.floor(hms.length / 2)] : null;
}

/** One number for the order inside a group: higher peaks, a short way and a new peak come first; the seed shuffles so there is variety. */
function scoreOf(r, ctx, rand) {
  const way = wayOf(r, ctx.home).car;
  return r.alt / 1500 + Math.max(0, 1 - way / 180) + (ctx.visited && isNewPeak(r, ctx.visited) ? 0.8 : 0) + rand() * 1.6;
}

/** Of the same peak only one route in a list (the best of them keeps its place); peaks in `taken` are left out (they stand in a group above). */
function spread(list, n, taken = new Set()) {
  const peaks = new Set(taken);
  const out = [];
  for (const r of list) {
    if (peaks.has(r.peak)) continue;
    peaks.add(r.peak);
    out.push(r);
    if (out.length >= n) break;
  }
  return out;
}

export const GROUPS = [
  { key: 'usual', title: 'Like your usual climb', sub: 'About the climb of your last ski tours' },
  { key: 'early', title: 'Back home early', sub: 'Up to 90 minutes by car, under 1,000 m of climb' },
  { key: 'high', title: 'Aim high', sub: 'Peaks over 3,000 m, still a day tour' },
  { key: 'hut', title: 'With a hut, overnight', sub: 'The route starts at a hut: you need a night there' },
  { key: 'new', title: 'Something new', sub: 'Peaks that are not in your summit book yet' },
  { key: 'more', title: 'More routes', sub: 'All the other routes of the filter' },
];
const RULES = {
  usual: (r, ctx) => ctx.usual > 0 && r.kind === 'day' && Math.abs(r.hm - ctx.usual) <= USUAL_BAND,
  early: (r, ctx) => r.kind === 'day' && wayOf(r, ctx.home).car <= EARLY.away && r.hm < EARLY.hm,
  high: (r) => r.kind === 'day' && r.alt >= HIGH_M,
  hut: (r) => r.kind === 'hut' && r.startM < 2300,
  new: (r, ctx) => r.kind === 'day' && isNewPeak(r, ctx.visited),
  more: () => true,
};

/**
 * A route stands in ONE group only (Noah «4a» 17.12.2026): the first group of GROUPS whose rule it meets; «More routes» takes the rest.
 * So the numbers of the groups add up to the routes of the filter. → { key: [routes in the order of the pool] }
 */
function bucketsOf(pool, ctx) {
  const out = Object.fromEntries(GROUPS.map((g) => [g.key, []]));
  for (const r of pool) out[GROUPS.find((g) => RULES[g.key](r, ctx)).key].push(r);
  return out;
}
/** The group a route stands in (for the colour of its pin on the map). */
export const groupKeyOf = (r, ctx = {}) => GROUPS.find((g) => RULES[g.key](r, ctx)).key;
const poolOf = (routes, flt, ctx, skip) => filterRoutes(routes, flt, ctx).filter((r) => !skip.has(r.id));
const orderOf = (list, key, ctx, seed) => {
  const rand = rng(`${seed}|${key}`);
  return list.map((r) => [scoreOf(r, ctx, rand), r]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
};

/**
 * The groups with their first routes: [{ key, items (up to 3), total }]. A route stands in one group only; total counts all its routes
 * (a group without a route is left out). ctx: { home, hidden, visited, usual }. seed: the day (and the shuffle). skip: ids that stand elsewhere (the route of the day).
 * size: routes shown per group (three; four where the cards stand in four columns).
 */
export function groupsOf(routes, flt, ctx = {}, seed = '', skip = new Set(), size = GROUP_SIZE) {
  const buckets = bucketsOf(poolOf(routes, flt, ctx, skip), ctx);
  const taken = new Set(routes.filter((r) => skip.has(r.id)).map((r) => r.peak));
  const out = [];
  for (const g of GROUPS) {
    const all = buckets[g.key];
    if (!all.length) continue;
    const sorted = orderOf(all, g.key, ctx, seed);
    // the same peak is not shown in two groups; a group made only of such peaks still shows its first routes
    const items = spread(sorted, size, taken).length ? spread(sorted, size, taken) : spread(sorted, size);
    items.forEach((r) => taken.add(r.peak));
    out.push({ key: g.key, items, total: all.length });
  }
  return out;
}

/** All routes of a group for «Show all»: the same order as the group, the same routes as its total. */
export function groupAll(routes, key, flt, ctx = {}, seed = '', skip = new Set()) {
  return orderOf(bucketsOf(poolOf(routes, flt, ctx, skip), ctx)[key] ?? [], key, ctx, seed);
}

/** The suggestion of the day: a day tour near you, with a peak above 2,000 m; the seed (the day and the shuffle count) picks among the best. */
export function heroOf(routes, flt, ctx = {}, seed = '') {
  const rand = rng(`${seed}|hero`);
  const day = filterRoutes(routes, flt, ctx).filter((r) => r.kind === 'day' && r.alt >= 2000);
  const best = day.map((r) => [scoreOf(r, ctx, rand), r]).sort((a, b) => b[0] - a[0]).slice(0, 12).map((x) => x[1]);
  if (!best.length) return null;
  return best[Math.floor(rand() * best.length)];
}

/** The reasons under a suggestion (facts of yours, no rating): [{ key, n? }] in this order. */
export function reasonsOf(r, ctx = {}) {
  const out = [];
  const way = wayOf(r, ctx.home);
  out.push({ key: 'way', car: way.car, pt: way.pt, fromHome: way.fromHome });
  if (ctx.visited && ctx.visited.size && isNewPeak(r, ctx.visited)) out.push({ key: 'new' });
  const usual = ctx.usual;
  if (usual && Math.abs(r.hm - usual) <= 200) out.push({ key: 'usual', n: usual });
  else if (usual && r.hm > usual + 200) out.push({ key: 'more', n: r.hm - usual });
  if (r.kind === 'hut') out.push({ key: 'hut' });
  if (r.road) out.push({ key: 'road' });
  if (r.lift) out.push({ key: 'lift' });
  return out;
}

/** Hours and minutes as text parts for the ascent time: 210 → { h: 3, m: 30 }. */
export const hm = (min) => ({ h: Math.floor(min / 60), m: min % 60 });

/* ---------- wish tours: the route is kept next to the name (optional field routeId, old entries stay valid) ---------- */

export const HIDDEN_KEY = 'skivorschlaege.hidden';
export const FILTER_KEY = 'skivorschlaege.filter';
export const wishOf = (wishes = [], r) => wishes.find((w) => w.routeId === r.id) ?? null;
export const addRouteWish = (list, r, id) => [...(list ?? []), { id, name: `${r.peak}`, routeId: r.id }];

/* ---------- «Plan as a ski tour»: the fields of the trip ---------- */

/** The ski part of a new trip made from a route (trip.ski.plan, see lib/skiplan.js): peak, climb, ascent time, heights of the start and the peak. */
export function skiFieldsOf(r) {
  return { peak: r.peak, place: r.name, plan: { hm: r.hm, timeMin: r.min, startM: Math.round(r.startM), peakM: r.alt } };
}
export const gpxName = (r) => `${r.peak} (${r.name})`;

/** The trip of the route to plan: base is made by newPackTrip (domain ski); the route and the ski fields come on top. fromRoute tells a second tap that it is planned. */
export function tripFromRoute(r, base, start = null) {
  const first = r.line[0];
  return {
    ...base,
    startDate: start || base.startDate || null,
    idea: !start,
    place: { name: r.peak, lat: r.end[0], lon: r.end[1] },
    route: { name: gpxName(r), km: r.km, gainM: r.hm, lossM: r.hm, maxM: r.alt, start: { lat: first[0], lon: first[1] }, end: { lat: r.end[0], lon: r.end[1] }, line: r.line, file: '', source: 'swisstopo-skirouten' },
    ski: skiFieldsOf(r),
    fromRoute: r.id,
    note: `${r.peak} ${sacUrl(r)}`,
  };
}
/** The open trip made from this route (not past), or null. */
export const plannedOf = (trips = [], r, today) => trips.find((x) => x.fromRoute === r?.id && (!x.startDate || x.startDate >= today)) ?? null;
