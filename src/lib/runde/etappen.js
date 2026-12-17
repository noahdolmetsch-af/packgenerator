/**
 * «Runde für mich»: one loop through the router in short legs. brouter.de is a free public server and often busy; in a test on
 * 14.12.2026 about one in four long questions (12 to 14 via points) was answered «killed by thread-priority-watchdog»,
 * and the same question went through a few seconds later. So a loop is asked in legs of at most CHUNK points
 * (each leg is kept by askRouter, so a repeat costs nothing), a busy answer is repeated after a pause, and the legs are joined.
 * The reserve (Valhalla) is only asked for the whole loop, by the builder, and says so.
 * Pure parts plus routeLoop (takes a fetcher and a pause for tests). Tested in tests/runde.test.js.
 */
import { askRouter, askReserve } from '../reroute.js';

export const CHUNK = 4;
export const PROFILE = 'gravel';
/** A busy or slow answer is repeated after these pauses (ms), then the leg fails. */
export const BACKOFF_MS = [2500, 6000];
/** A short pause between two legs: the free server is asked politely. */
export const GAP_MS = 300;
const RETRY = ['busy', 'timeout', 'failed'];

const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** The legs of a way: groups of `size` points, each leg starting where the one before ended. */
export function chunksOf(way = [], size = CHUNK) {
  const out = [];
  for (let i = 0; i < way.length - 1; i += size - 1) {
    out.push(way.slice(i, i + size));
    if (i + size >= way.length) break;
  }
  return out;
}

const SUM = ['km', 'paved', 'unpaved', 'unknown', 'rough', 'stepsM', 'track'];
/** The surfaces of the legs added up; null when a leg has none (then no number is shown rather than a wrong one). */
export function sumSurface(list = []) {
  if (!list.length || list.some((s) => !s)) return null;
  const out = {};
  for (const k of SUM) out[k] = Math.round(list.reduce((a, s) => a + (Number(s[k]) || 0), 0) * 100) / 100;
  return out;
}

/** The highest point of a line [[lat, lon, ele?]] in m, or null. */
export function maxEleOf(line = []) {
  let max = null;
  for (const p of line) if (Number.isFinite(p?.[2]) && (max === null || p[2] > max)) max = p[2];
  return max;
}

/** The answers of the legs → one round { line, km, gainM, min, surface, maxEle }. */
export function joinLegs(legs = []) {
  const line = [];
  legs.forEach((l, i) => line.push(...(i ? l.line.slice(1) : l.line)));
  const sumOrNull = (k) => (legs.some((l) => l[k] == null) ? null : legs.reduce((a, l) => a + l[k], 0));
  const gainM = sumOrNull('gainM');
  const min = sumOrNull('min');
  return {
    line,
    km: Math.round(legs.reduce((a, l) => a + l.km, 0) * 10) / 10,
    gainM: gainM === null ? null : Math.round(gainM),
    min: min === null ? null : Math.round(min),
    surface: sumSurface(legs.map((l) => l.surface ?? null)),
    maxEle: maxEleOf(line),
  };
}

/**
 * The loop home → via → home on the free bike router, in legs. → { line, km, gainM, min, surface, maxEle }.
 * Throws like askRouter ('busy', 'timeout', 'failed', 'noroute', 'toofar', 'offline') when a leg fails after its repeats.
 * opts: { fetcher, wait (ms → promise), backoff, onLeg(done, total), profile, signal, end (where the way ends; at the start when left out: «Start at the station» ends at home) }.
 */
export async function routeLoop(home, via, { fetcher = fetch, wait = pause, backoff = BACKOFF_MS, gap = GAP_MS, onLeg, profile = PROFILE, signal, end = null } = {}) {
  const H = { lat: Number(home.lat), lon: Number(home.lon) };
  const E = end ? { lat: Number(end.lat), lon: Number(end.lon) } : H;
  const legs = chunksOf([H, ...via, E]);
  const out = [];
  for (let i = 0; i < legs.length; i++) {
    let r = null;
    for (let tries = 0; ; tries++) {
      if (signal?.aborted) throw new Error('aborted');
      try {
        r = await askRouter(legs[i], profile, fetcher, 0, { reserve: false });
        break;
      } catch (e) {
        if (!RETRY.includes(e?.message) || tries >= backoff.length) throw e;
        await wait(backoff[tries]);
      }
    }
    out.push(r);
    onLeg?.(i + 1, legs.length);
    if (i < legs.length - 1) await wait(gap);
  }
  return joinLegs(out);
}

/** The loop on the reserve router (Valhalla «Mountain», then OSRM), asked once for the whole loop. → the round with `via: 'valhalla' | 'osrm'`, or null. */
export async function routeLoopReserve(home, via, { fetcher = fetch, profile = PROFILE, end = null } = {}) {
  const H = { lat: Number(home.lat), lon: Number(home.lon) };
  const E = end ? { lat: Number(end.lat), lon: Number(end.lon) } : H;
  const r = await askReserve([H, ...via, E], profile, fetcher);
  if (!r) return null;
  return { line: r.line, km: r.km, gainM: r.gainM ?? null, min: r.min ?? null, surface: null, maxEle: maxEleOf(r.line), via: r.via };
}
