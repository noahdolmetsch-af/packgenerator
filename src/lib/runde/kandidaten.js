/**
 * «Runde für mich» (Noah «1 alles jetzt, 2a 3a 4b 5a» 14.12.2026, `docs/decisions/runde-fuer-mich.md`): the candidates.
 * From home the builder tries several loops, measures them (bewerten.js) and shows the three best. This file makes the
 * loops: a candidate is a direction (one of the eight compass sectors, the least ridden first) and a shape, which gives
 * 2 to 4 via points; the size comes from the wanted km and a road factor that is learned from the answers of the router.
 * Pure functions, tested in tests/runde.test.js.
 */
import { destination, knownSectors } from '../ueberraschung.js';
import { distKm } from '../route.js';

export const KM_STD = 60;
/** The lengths to choose (km). */
export const KMS = [40, 60, 80, 100, 120];
export const KM_MIN = 20;
export const KM_MAX = 200;
/** Roads are longer than the straight line by about this much (the first guess; the builder learns it). */
export const FACTOR_START = 1.25;
export const FACTOR_MIN = 1.05;
export const FACTOR_MAX = 1.8;

/**
 * The shapes: [angle from the middle direction in degrees, share of the radius] for each via point, from home on.
 * `leaf` is a rounded loop with four points, `triangle` the loop of the surprise round with two.
 */
export const SHAPES = {
  leaf: [[-40, 0.6], [-14, 1], [14, 0.95], [40, 0.55]],
  triangle: [[-25, 1], [25, 1]],
};
export const SHAPE_KEYS = Object.keys(SHAPES);

const fin = (v) => Number.isFinite(Number(v));
const okHome = (h) => !!h && fin(h.lat) && fin(h.lon);

/** The via points of a shape at radius r km in direction dir (degrees). */
export function viaOf(home, dir, shape, r) {
  return SHAPES[shape].map(([a, share]) => destination(home, dir + a, r * share));
}

/** The crow-flight length of the loop home → via → home (km). */
export function loopCrowKm(home, via) {
  const way = [home, ...via, home];
  return way.slice(1).reduce((s, p, i) => s + distKm(way[i], p), 0);
}

/** The radius (km) at which the loop has about `km` on the road: the crow-flight length scales with r, the road adds `factor`. */
export function radiusFor(home, dir, shape, km, factor = FACTOR_START) {
  const unit = loopCrowKm(home, viaOf(home, dir, shape, 10)) / 10;
  return unit > 0 ? km / factor / unit : 0;
}

/** The plan of one candidate: { id, sector, shape, dir, radiusKm, via: [{ lat, lon }], plannedKm }. */
export function planOf(home, { sector, shape }, km, factor = FACTOR_START) {
  if (!okHome(home) || !SHAPES[shape] || !(km > 0)) return null;
  const dir = sector * 45;
  const radiusKm = radiusFor(home, dir, shape, km, Math.min(FACTOR_MAX, Math.max(FACTOR_MIN, factor)));
  return { id: `${sector}-${shape}`, sector, shape, dir, radiusKm: Math.round(radiusKm * 10) / 10, via: viaOf(home, dir, shape, radiusKm), plannedKm: km };
}

/**
 * The sectors in the order they are tried: the least ridden first (the points of the trips of home, ueberraschung.js knownSectors),
 * equal ones starting at a random place of the compass so «Other rounds» does not repeat. rnd: 0…1.
 */
export function sectorOrder(known = Array(8).fill(0), rnd = 0) {
  const start = Math.floor(Math.min(0.999, Math.max(0, rnd)) * 8);
  return known.map((n, i) => ({ i, n, o: (i - start + 8) % 8 })).sort((a, b) => a.n - b.n || a.o - b.o).map((x) => x.i);
}

/**
 * The slots to try, [{ sector, shape }], at most `tries`: the sectors in order, the shapes taking turns so that neighbours differ.
 * skip: ids of slots already shown (they come last).
 */
export function slots({ known = Array(8).fill(0), rnd = 0, tries = 6, skip = [] } = {}) {
  const sec = sectorOrder(known, rnd);
  const all = sec.map((sector, k) => ({ sector, shape: SHAPE_KEYS[k % SHAPE_KEYS.length] }));
  const fresh = all.filter((s) => !skip.includes(`${s.sector}-${s.shape}`));
  const old = all.filter((s) => skip.includes(`${s.sector}-${s.shape}`));
  return [...fresh, ...old].slice(0, Math.max(1, tries));
}

/**
 * The road factor learned from an answer: the factor that would have given exactly the wanted km, mixed with the old one
 * (the router is not the same everywhere, one answer is not the whole truth). → a number between FACTOR_MIN and FACTOR_MAX.
 */
export function learnFactor(factor, wantedKm, gotKm) {
  if (!(wantedKm > 0) || !(gotKm > 0)) return factor;
  const next = factor * (gotKm / wantedKm);
  const mixed = factor * 0.3 + next * 0.7;
  return Math.min(FACTOR_MAX, Math.max(FACTOR_MIN, Math.round(mixed * 1000) / 1000));
}

export { knownSectors };
