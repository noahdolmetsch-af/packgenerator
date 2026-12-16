/**
 * «Runde für mich»: the builder. From home it tries up to `tries` loops one after the other (never in the background, one tap, a
 * short pause between the legs), learns the road factor from the first answers so that the next loops have the wanted length,
 * measures every answer and returns the three best that are clearly different. When brouter.de does not answer at all, the reserve
 * router (Valhalla «Mountain») makes the loops and every round says so.
 * Pure orchestration over etappen.js, kandidaten.js and bewerten.js; takes the router calls as options for tests.
 * Tested in tests/runde.test.js.
 */
import { routeLoop, routeLoopReserve } from './etappen.js';
import { FACTOR_START, KM_STD, knownSectors, learnFactor, planOf, slots } from './kandidaten.js';
import { pickBest } from './bewerten.js';

export const MAX_TRIES = 6;
/** The first loop is built again once when its length is off by more than this share. */
export const RETRY_OFF = 0.12;
/** After this many loops that failed in a row without one answer, the reserve router takes over. */
export const FAILS_TO_RESERVE = 2;
const RETRY = ['busy', 'timeout', 'failed'];

/**
 * → { rounds: [{ round, score, measure, cells, plan }] (at most 3, best first), tried, failed, factor, reserve }.
 * Throws the last router error when no loop could be made (the screen puts it through routerMsg).
 * opts: { home, km, maxGain, maxEle, trips, rnd, skip (ids shown before), tries, fetcher, onProgress({ done, total, ok }), signal,
 *         route, reserveRoute (for tests), wait }
 */
export async function buildRounds(opts = {}) {
  const { home, km = KM_STD, maxGain = null, maxEle = null, trips = [], rnd = Math.random(), skip = [], tries = MAX_TRIES, fetcher = fetch, onProgress, signal, wait } = opts;
  const route = opts.route ?? routeLoop;
  const reserveRoute = opts.reserveRoute ?? routeLoopReserve;
  const H = { lat: Number(home?.lat), lon: Number(home?.lon) };
  if (!Number.isFinite(H.lat) || !Number.isFinite(H.lon)) throw new Error('failed');
  const list = slots({ known: knownSectors(trips, H), rnd, tries, skip });
  let factor = FACTOR_START;
  const made = [];
  let failed = 0;
  let inRow = 0;
  let reserve = false;
  let lastErr = null;
  for (let i = 0; i < list.length; i++) {
    if (signal?.aborted) break;
    let plan = planOf(H, list[i], km, factor);
    let round = null;
    try {
      if (reserve) {
        round = await reserveRoute(H, plan.via, { fetcher });
        if (!round) throw new Error(lastErr?.message || 'failed');
      } else {
        round = await route(H, plan.via, { fetcher, signal, ...(wait ? { wait } : {}) });
        inRow = 0;
        // the first answer teaches the factor; a loop far off the wanted length is built once more with it
        const off = Math.abs(round.km - km) / km;
        const next = learnFactor(factor, km, round.km);
        if (made.length === 0 && off > RETRY_OFF && next !== factor) {
          factor = next;
          const again = planOf(H, list[i], km, factor);
          try {
            const r2 = await route(H, again.via, { fetcher, signal, ...(wait ? { wait } : {}) });
            if (Math.abs(r2.km - km) < Math.abs(round.km - km)) {
              round = r2;
              plan = again;
            }
          } catch {
            /* the first answer stays */
          }
        }
        factor = learnFactor(factor, km, round.km);
      }
      made.push({ ...round, plan: { id: plan.id, sector: plan.sector, shape: plan.shape, via: plan.via, plannedKm: plan.plannedKm } });
    } catch (e) {
      if (e?.message === 'aborted') break;
      lastErr = e;
      failed++;
      // a way that does not exist or a place too far will not get better with the next loop of the same size; a busy server might
      if (!reserve && RETRY.includes(e?.message)) {
        inRow++;
        if (inRow >= FAILS_TO_RESERVE && made.length === 0) reserve = true;
      } else if (!RETRY.includes(e?.message) && e?.message !== 'noroute') {
        throw e;
      }
    }
    onProgress?.({ done: i + 1, total: list.length, ok: made.length, reserve });
  }
  if (!made.length) throw lastErr ?? new Error('failed');
  const best = pickBest(made, { km, maxGain, maxEle }).map((b) => ({ ...b, plan: b.round.plan }));
  return { rounds: best, tried: list.length, failed, factor, reserve };
}
