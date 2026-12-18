/**
 * The terrain under a ski route, from the swisstopo height model (api3.geo.admin.ch, free): the real slope in degrees and the direction it faces,
 * point by point along the line. A plain route profile only knows the slope along the way; across the slope (a traverse) it sees nothing, so each
 * sample point gets four neighbours (east, west, north, south, 20 m away) and the slope is the gradient of the model there.
 * Facts from a model, never a rating: the app does not say whether a slope is safe (Noah 17.12.2026, brochure «Achtung Lawinen 2026»).
 */
import { lv95 } from '../vorschlaege/karte.js';

export const STEP = 20; // m to each side for the gradient
export const CLASSES = [
  { key: 'c0', from: 0, to: 30 },
  { key: 'c30', from: 30, to: 35 },
  { key: 'c35', from: 35, to: 40 },
  { key: 'c40', from: 40, to: 45 },
  { key: 'c45', from: 45, to: 91 },
];
export const SECTORS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const MAX_VERTICES = 100; // the service refuses much more in one request
const PER_REQUEST = MAX_VERTICES / 4;
const MAX_SAMPLES = 150;
const MIN_GAP = 40;

/** [lat, lon] line → equally spaced points in LV95: [{ e, n, d }] (d = metres from the start). */
export function resample(line = []) {
  const xy = line.map((p) => lv95(p[0], p[1]));
  if (xy.length < 2) return [];
  const cum = [0];
  for (let i = 1; i < xy.length; i++) cum.push(cum[i - 1] + Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1]));
  const total = cum.at(-1);
  if (!(total > 0)) return [];
  const count = Math.max(2, Math.min(MAX_SAMPLES, Math.floor(total / MIN_GAP) + 1));
  const out = [];
  let j = 1;
  for (let k = 0; k < count; k++) {
    const d = (total * k) / (count - 1);
    while (j < cum.length - 1 && cum[j] < d) j++;
    const seg = cum[j] - cum[j - 1] || 1;
    const f = Math.min(1, Math.max(0, (d - cum[j - 1]) / seg));
    out.push({ e: xy[j - 1][0] + (xy[j][0] - xy[j - 1][0]) * f, n: xy[j - 1][1] + (xy[j][1] - xy[j - 1][1]) * f, d });
  }
  return out;
}

/** The four neighbours of a sample, in the order east, west, north, south. */
export const stencil = (p, s = STEP) => [
  [p.e + s, p.n],
  [p.e - s, p.n],
  [p.e, p.n + s],
  [p.e, p.n - s],
];

/** The slope (degrees) and the direction it faces (degrees from north, clockwise) from the four heights around a point. */
export function slopeOf(hE, hW, hN, hS, s = STEP) {
  const gx = (hE - hW) / (2 * s);
  const gy = (hN - hS) / (2 * s);
  const slope = (Math.atan(Math.hypot(gx, gy)) * 180) / Math.PI;
  const aspect = (((Math.atan2(-gx, -gy) * 180) / Math.PI) + 360) % 360;
  return { slope, aspect };
}

/** Samples + the heights of their neighbours (4 per sample, as stencil() lists them) → [{ d, h, slope, aspect }]. */
export function terrainOf(samples, heights, s = STEP) {
  return samples.map((p, i) => {
    const [hE, hW, hN, hS] = heights.slice(i * 4, i * 4 + 4);
    return { d: p.d, h: (hE + hW + hN + hS) / 4, ...slopeOf(hE, hW, hN, hS, s) };
  });
}

export const classOf = (deg) => CLASSES.find((c) => deg >= c.from && deg < c.to) ?? CLASSES[0];

/** Metres of the route per steepness class: { c0, c30, c35, c40, c45, total } (each sample counts for half the gap on both sides). */
export function slopeClasses(terr = []) {
  const out = { c0: 0, c30: 0, c35: 0, c40: 0, c45: 0, total: 0 };
  terr.forEach((p, i) => {
    const w = ((terr[i + 1]?.d ?? p.d) - (terr[i - 1]?.d ?? p.d)) / 2;
    out[classOf(p.slope).key] += w;
    out.total += w;
  });
  return out;
}

/**
 * Klicktest B11: the route in cells from the start to the peak, the steepest class of each cell ('c0' … 'c45'), for a bar that shows WHERE it is steep.
 * A cell without a sample takes the class before it.
 */
export function alongCells(terr = [], n = 48) {
  if (terr.length < 2) return [];
  const cnt = Math.max(2, Math.min(n, terr.length));
  const total = terr.at(-1).d || 1;
  const deg = Array.from({ length: cnt }, () => null);
  for (const p of terr) {
    const i = Math.min(cnt - 1, Math.floor((p.d / total) * cnt));
    deg[i] = Math.max(deg[i] ?? 0, p.slope);
  }
  let last = 0;
  return deg.map((g) => {
    if (g != null) last = g;
    return classOf(last).key;
  });
}

export const sectorOf = (deg) => SECTORS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];

/** Metres of the route that are steeper than 30°, above `fromM` (null = anywhere) and facing one of `sectors` (empty = any). */
export function zoneMeters(terr = [], fromM = null, sectors = []) {
  let m = 0;
  terr.forEach((p, i) => {
    if (p.slope < 30) return;
    if (fromM != null && p.h < fromM) return;
    if (sectors.length && !sectors.includes(sectorOf(p.aspect))) return;
    m += ((terr[i + 1]?.d ?? p.d) - (terr[i - 1]?.d ?? p.d)) / 2;
  });
  return Math.round(m);
}

/** The steepest stretch of the route: the highest slope of any sample. */
export const steepest = (terr = []) => terr.reduce((m, p) => Math.max(m, p.slope), 0);

const memory = new Map();

async function heightsOf(points) {
  const geom = encodeURIComponent(JSON.stringify({ type: 'LineString', coordinates: points.map((p) => [Math.round(p[0]), Math.round(p[1])]) }));
  const res = await fetch(`https://api3.geo.admin.ch/rest/services/profile.json?geom=${geom}&sr=2056&nb_points=2`);
  if (!res.ok) throw new Error(String(res.status));
  const rows = await res.json();
  if (!Array.isArray(rows) || rows.length !== points.length) throw new Error('rows');
  return rows.map((x) => Number(x.alts?.COMB ?? x.alts?.DTM25 ?? NaN));
}

/** Loads the terrain of a line [[lat, lon], …]: [{ d, h, slope, aspect }] or null (no connection, no data). Kept in memory per line. */
export function loadTerrain(line = []) {
  const key = `${line.length}:${line[0]?.join(',')}:${line.at(-1)?.join(',')}`;
  if (!memory.has(key)) {
    const job = (async () => {
      const samples = resample(line);
      if (samples.length < 3) return null;
      const jobs = [];
      for (let i = 0; i < samples.length; i += PER_REQUEST) jobs.push(heightsOf(samples.slice(i, i + PER_REQUEST).flatMap((p) => stencil(p))));
      const heights = (await Promise.all(jobs)).flat();
      if (heights.length !== samples.length * 4 || heights.some((h) => !Number.isFinite(h))) return null;
      return terrainOf(samples, heights);
    })().catch(() => {
      memory.delete(key);
      return null;
    });
    memory.set(key, job);
  }
  return memory.get(key);
}
