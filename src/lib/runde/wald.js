/**
 * «Runde für mich»: how much of a loop runs in or beside the forest (Noah «4b» 14.12.2026: automatically, for the best three).
 * The forests along the line come from OpenStreetMap through the free Overpass servers, in legs of about 15 km (one question for a
 * whole round runs out of time: measured 14.12.2026), and every point of the line (one in 100 m) counts as forest when it lies in a
 * forest polygon or at most 15 m from its edge. Only a rough number («grob»): forests drawn as one piece, lanes through fields
 * and missing tags are not seen. A leg that fails is left out of the count and the number says so (`cover`).
 * The answer is kept on this device (db.meta `runde.wald.<hash>`, not in backups). Tested in tests/runde.test.js.
 */
import { fetchOverpass, lineHash, overpassUrls } from '../route/pois.js';
import { sampled } from './bewerten.js';

export const AROUND_M = 40;
export const NEAR_M = 15;
export const LEG_POINTS = 30; // points of one question, one in 500 m → about 15 km
export const TIMEOUT_MS = 45000;
export const KEY = (hash) => `runde.wald.${hash}`;
/** The key under which the forest number of a round is kept (for orte.js remember). */
export const waldKeyOf = (round) => KEY(lineHash(round?.line ?? [], round?.km));
export const FRESH_DAYS = 60;
const PAD = 0.0004; // degrees around a polygon in which a point can be near its edge (about 40 m)

const fin = (v) => Number.isFinite(Number(v));
const r5 = (x) => Math.round(x * 1e5) / 1e5;

/** The legs of a line: [[lat, lon] …] of about every 500 m, LEG_POINTS each, the next one starting at the last point of the one before. */
export function legsOf(line = [], pointsPer = LEG_POINTS) {
  const pts = sampled(line, 500);
  const out = [];
  for (let i = 0; i < pts.length - 1; i += pointsPer - 1) {
    out.push(pts.slice(i, i + pointsPer));
    if (i + pointsPer >= pts.length) break;
  }
  return out;
}

/** The Overpass question for the forests within AROUND_M of a leg. */
export function forestQuery(leg, { timeout = Math.round(TIMEOUT_MS / 1000) } = {}) {
  if (!leg || leg.length < 2) return null;
  const poly = leg.map(([a, b]) => `${r5(a)},${r5(b)}`).join(',');
  const f = (k, v) => `way[${k}=${v}](around:${AROUND_M},${poly});relation[${k}=${v}](around:${AROUND_M},${poly});`;
  return `[out:json][timeout:${timeout}];(${f('landuse', 'forest')}${f('natural', 'wood')});out geom;`;
}

/** Overpass answer → forest polygons [{ ring: [[lat, lon]], box: [s, w, n, e] }]. A piece of a forest relation counts as its own polygon (rough). */
export function parseForest(json) {
  const out = [];
  const add = (geom) => {
    const ring = (geom ?? []).filter((p) => fin(p?.lat) && fin(p?.lon)).map((p) => [Number(p.lat), Number(p.lon)]);
    if (ring.length < 4) return;
    let s = 90;
    let w = 180;
    let n = -90;
    let e = -180;
    for (const [a, b] of ring) {
      if (a < s) s = a;
      if (a > n) n = a;
      if (b < w) w = b;
      if (b > e) e = b;
    }
    out.push({ ring, box: [s, w, n, e] });
  };
  for (const el of Array.isArray(json?.elements) ? json.elements : []) {
    if (el?.type === 'way') add(el.geometry);
    else if (el?.type === 'relation') for (const m of el.members ?? []) if (m?.type === 'way' && m.role === 'outer') add(m.geometry);
  }
  return out;
}

/** Is the point inside the ring (ray casting)? */
export function inRing(lat, lon, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ai, bi] = ring[i];
    const [aj, bj] = ring[j];
    if (bi > lon !== bj > lon && lat < ((aj - ai) * (lon - bi)) / (bj - bi) + ai) inside = !inside;
  }
  return inside;
}

/** The distance in metres from the point to the edge of the ring. */
export function edgeM(lat, lon, ring) {
  const kx = 111320 * Math.cos((lat * Math.PI) / 180);
  const ky = 111320;
  let best = Infinity;
  for (let i = 1; i < ring.length; i++) {
    const ax = (ring[i - 1][1] - lon) * kx;
    const ay = (ring[i - 1][0] - lat) * ky;
    const bx = (ring[i][1] - lon) * kx;
    const by = (ring[i][0] - lat) * ky;
    const dx = bx - ax;
    const dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
    const d = Math.hypot(ax + t * dx, ay + t * dy);
    if (d < best) best = d;
  }
  return best;
}

/** Is the point in or beside one of the polygons? */
export function inForest(lat, lon, polys = [], nearM = NEAR_M) {
  for (const p of polys) {
    const [s, w, n, e] = p.box;
    if (lat < s - PAD || lat > n + PAD || lon < w - PAD * 1.5 || lon > e + PAD * 1.5) continue;
    if (inRing(lat, lon, p.ring) || edgeM(lat, lon, p.ring) <= nearM) return true;
  }
  return false;
}

/** The points of a leg (one in 100 m) and how many lie in or beside the forest. → { inside, total } */
export function countLeg(legLine, polys) {
  const pts = sampled(legLine, 100);
  let inside = 0;
  for (const [la, lo] of pts) if (inForest(la, lo, polys)) inside++;
  return { inside, total: pts.length };
}

/** The part of the line a leg stands for: the points of the line between its first and last point. */
export function lineOfLeg(line, leg) {
  const a = leg[0];
  const b = leg[leg.length - 1];
  const idx = (p) => {
    let best = 0;
    let d = Infinity;
    line.forEach((q, i) => {
      const dd = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2;
      if (dd < d) {
        d = dd;
        best = i;
      }
    });
    return best;
  };
  const i = idx(a);
  const j = idx(b);
  return line.slice(Math.min(i, j), Math.max(i, j) + 1);
}

/**
 * The share of a round in or beside the forest. → { share (0…1) | null, cover (0…1: the part of the line that was asked), at } 
 * Kept on this device; asks the legs one after the other (the Overpass door is a queue anyway). opts: { fetcher, now, force, onLeg(done, total), urls }
 */
export async function loadWald(db, round, { fetcher, now = Date.now(), force = false, onLeg, urls } = {}) {
  const line = round?.line ?? [];
  if (line.length < 2) return { share: null, cover: 0, at: now };
  const key = KEY(lineHash(line, round.km));
  const kept = (await db?.meta?.get(key))?.value;
  if (kept && !force && now - kept.at < FRESH_DAYS * 864e5) return kept;
  const legs = legsOf(line);
  let inside = 0;
  let total = 0;
  let asked = 0;
  let allPts = sampled(line, 100).length;
  for (let i = 0; i < legs.length; i++) {
    const q = forestQuery(legs[i]);
    try {
      const json = await fetchOverpass(q, { ...(fetcher ? { fetcher } : {}), urls: urls ?? overpassUrls(legs[i].map(([lat, lon]) => ({ lat, lon }))), timeout: TIMEOUT_MS });
      const c = countLeg(lineOfLeg(line, legs[i]), parseForest(json));
      inside += c.inside;
      total += c.total;
      asked++;
    } catch {
      /* this leg is left out of the count */
    }
    onLeg?.(i + 1, legs.length);
  }
  if (!asked || asked < legs.length / 2) return { share: null, cover: legs.length ? asked / legs.length : 0, at: now };
  const next = { share: total ? Math.round((inside / total) * 100) / 100 : null, cover: Math.min(1, total / Math.max(1, allPts)), at: now };
  await db?.meta?.put({ key, value: next });
  return next;
}
