/**
 * «Gemeinden abhaken» Paket 3 (Noah 27.11.2026 «2b 3a»): a round from home that the app plans through as many open municipalities as fit
 * the time, then lets the free bike router (BRouter, one request per tap, never in the background) find the real way. What counts is counted
 * on the line the router returns (freshOnLine of jagd.js), not on the plan: in a measurement with a real backup a plan of 18 open
 * municipalities became 23 new ones on the 93 km line.
 * Pure functions plus planGemeindeRunde (takes a fetcher for tests). Tested in tests/jagd-runde.test.js.
 *   - SPORTS, ROUND_WINDOWS, budgetKm(): how far a round may go for a sport and a time window;
 *   - openPoints():  the centres of the municipalities you have not been in;
 *   - planRounds():  the best rounds, greedy from every seed, each next stop the nearest open one that still lets you get home;
 *   - viasOf():      at most MAX_VIA stops for the router, evenly thinned;
 *   - planGemeindeRunde(): the one router request for a plan → { line, km, gainM, min, fresh, all, names }.
 */
import { askRouter } from '../reroute.js';
import { minutesOf, ROAD_FACTOR } from '../ueberraschung.js';
import { freshOnLine, gridFor } from './jagd.js';

/**
 * The sports of a round: the router profile, the speed on the flat (km/h; climb adds time, minutesOf) and the average speed with the climbing
 * of a normal round (budget): a whole day of 6 hours is then about 60 km on the mountain bike, 84 on gravel and 120 on the road bike.
 */
export const SPORTS = [
  { key: 'mtb', profile: 'mtb', kmh: 14, budget: 10, name: 'Mountain bike' },
  { key: 'gravel', profile: 'gravel', kmh: 20, budget: 14, name: 'Gravel' },
  { key: 'road', profile: 'fastbike', kmh: 25, budget: 20, name: 'Road bike' },
];
export const SPORT_STD = 'mtb';
/** The riding hours of a round for a time window (the weekend has no round: it needs two days). */
export const ROUND_WINDOWS = { half: 3, day: 6 };
/** The most stops handed to the router (the start and the way home come on top). */
export const MAX_VIA = 11;
/** The longest round asked for (km on the road); the router has its own limit and answers «toofar». */
export const MAX_ROUND_KM = 160;
/** A start stop must lie at least this far from home (km), else the round is just the neighbourhood. */
const MIN_SEED_KM = 8;

export const sportOf = (key) => SPORTS.find((s) => s.key === key) ?? SPORTS[0];

/** The km of a round on the road for a sport and a window ('half' | 'day'), or null for a window without rounds. */
export function budgetKm(sportKey, windowKey) {
  const h = ROUND_WINDOWS[windowKey];
  if (!h) return null;
  return Math.min(MAX_ROUND_KM, Math.round(sportOf(sportKey).budget * h));
}

const crow = (a, b) => Math.hypot((a[0] - b[0]) * 111.2, (a[1] - b[1]) * 111.2 * Math.cos((a[0] * Math.PI) / 180));

/** The open municipalities as [{ id, name, p: [lat, lon] }] (items have c = [lon, lat], the centre). */
export function openPoints(items = [], visited = new Map()) {
  const out = [];
  for (const m of items) if (!visited.has(m.id) && Array.isArray(m.c) && Number.isFinite(m.c[0]) && Number.isFinite(m.c[1])) out.push({ id: m.id, name: m.name, p: [m.c[1], m.c[0]] });
  return out;
}

/**
 * The best rounds from home within roadKm: [{ seed, taken: [{ id, name, p }], n, roadKm }], most open municipalities first.
 * Each round starts at a seed (an open municipality in the first half of the reach), then goes to the nearest open one that still lets
 * you get home within the budget. A round that shares more than half of its stops with a better one is left out, so «Another round»
 * is really another one. home: { lat, lon }; max: how many rounds to return.
 */
export function planRounds(open = [], home, roadKm, { max = 3 } = {}) {
  if (!home || !open.length || !(roadKm > 0)) return [];
  const H = [Number(home.lat), Number(home.lon)];
  if (!Number.isFinite(H[0]) || !Number.isFinite(H[1])) return [];
  const budget = roadKm / ROAD_FACTOR; // the straight-line length that still fits
  const near = open.filter((o) => crow(H, o.p) <= budget / 2);
  const plans = [];
  for (const seed of near) {
    const d0 = crow(H, seed.p);
    if (d0 < MIN_SEED_KM || d0 > budget / 2.2) continue;
    const taken = [seed];
    let cur = seed.p;
    let len = d0;
    const left = new Set(near.filter((o) => o.id !== seed.id));
    for (;;) {
      let best = null;
      let bd = Infinity;
      for (const o of left) {
        const d = crow(cur, o.p);
        if (d < bd && len + d + crow(o.p, H) <= budget) {
          bd = d;
          best = o;
        }
      }
      if (!best) break;
      taken.push(best);
      left.delete(best);
      len += bd;
      cur = best.p;
    }
    plans.push({ seed: seed.name, taken, n: taken.length, roadKm: Math.round((len + crow(cur, H)) * ROAD_FACTOR) });
  }
  plans.sort((a, b) => b.n - a.n || a.roadKm - b.roadKm || String(a.seed).localeCompare(String(b.seed)));
  const out = [];
  for (const p of plans) {
    const ids = new Set(p.taken.map((x) => x.id));
    if (out.some((q) => q.taken.filter((x) => ids.has(x.id)).length > Math.min(q.n, p.n) / 2)) continue;
    out.push(p);
    if (out.length >= max) break;
  }
  return out;
}

/** The stops for the router: [{ lat, lon }], at most MAX_VIA, evenly thinned, the last one always kept. */
export function viasOf(plan) {
  const t = plan?.taken ?? [];
  const step = Math.max(1, Math.ceil(t.length / MAX_VIA));
  const keep = t.filter((_, i) => i % step === 0 || i === t.length - 1);
  return keep.slice(0, MAX_VIA + 1).map((x) => ({ lat: x.p[0], lon: x.p[1] }));
}

/**
 * Asks the router once for the round of a plan and counts the municipalities on the line it returns.
 * → { line, km, gainM, min, via, fresh: [item], all: [item], names, planned, home, sport }; throws like askRouter ('busy', 'noroute', 'toofar', 'timeout', 'offline', 'failed').
 */
export async function planGemeindeRunde(home, plan, sportKey, items, visited, { fetcher = fetch, grid = gridFor(items) } = {}) {
  if (!home || !plan?.taken?.length) throw new Error('noroute');
  const sport = sportOf(sportKey);
  const H = { lat: Number(home.lat), lon: Number(home.lon) };
  const r = await askRouter([H, ...viasOf(plan), H], sport.profile, fetcher);
  const { all, fresh } = freshOnLine(
    r.line.map((p) => [p[0], p[1]]),
    items,
    grid,
    visited,
  );
  return { ...r, min: minutesOf(r.km, r.gainM, sport.kmh), fresh, all, names: fresh.map((m) => m.name), planned: plan.n, home: H, sport: sport.key };
}
