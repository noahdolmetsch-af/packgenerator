/**
 * The flight along a tour: the line made even, the height and the steepness under it, the path of the camera.
 * Pure (no maplibre, no screen), tested in tests/flug.test.js. The flight shows the tour, it never rates it (Noah 17.12.2026: the ski pages say
 * no «safe», no traffic light): the colour of the line is a number from a model, with its legend.
 *   Ski tour:  the colour is the slope of the terrain under the line in degrees (the classes of skivorschlaege/terrain.js, 30°, 35°, 40°, 45°).
 *   Any other: the colour is the grade of the way (rise over run, up or down) in per cent.
 */
import { CLASSES as SLOPE_CLASSES, slopeOf, STEP } from '../skivorschlaege/terrain.js';

export const GRADE_CLASSES = [
  { key: 'g0', from: 0, to: 5 },
  { key: 'g5', from: 5, to: 10 },
  { key: 'g10', from: 10, to: 15 },
  { key: 'g15', from: 15, to: 1000 },
];
/**
 * The colour of each class. Fixed (not the colours of the palette, which change with the colour world and often make two classes look alike):
 * calm green, amber, orange, red, dark plum. The same on the map, in the legend and in light and dark.
 */
export const CLASS_COLOURS = { c0: '#2a8f6a', c30: '#e0a31b', c35: '#e8691e', c40: '#c8231a', c45: '#5b0f3a', g0: '#2a8f6a', g5: '#e0a31b', g10: '#e8691e', g15: '#c8231a' };
/** The class list of a kind of tour. */
export const classesOf = (ski) => (ski ? SLOPE_CLASSES : GRADE_CLASSES);
export const classKey = (value, ski) => classesOf(ski).find((c) => value >= c.from && value < c.to)?.key ?? classesOf(ski)[0].key;

const R = 6371008.8;
const rad = (d) => (d * Math.PI) / 180;
/** Metres between two points ({ lat, lon }). */
export function distM(a, b) {
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}
/** Bearing in degrees from a to b (0 north, clockwise). */
export function bearingOf(a, b) {
  const y = Math.sin(rad(b.lon - a.lon)) * Math.cos(rad(b.lat));
  const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lon - a.lon));
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}
/** The point a distance (m) from p in a direction (degrees). */
export function moveBy(p, bearing, m) {
  const b = rad(bearing);
  const dLat = (m * Math.cos(b)) / R;
  const dLon = (m * Math.sin(b)) / (R * Math.cos(rad(p.lat)));
  return { lat: p.lat + (dLat * 180) / Math.PI, lon: p.lon + (dLon * 180) / Math.PI };
}

/** A line [[lat, lon], …] → evenly spaced points [{ lat, lon, d }] (d = metres from the start), at most max points, at least gap metres apart. */
export function evenPoints(line = [], { max = 420, gap = 12 } = {}) {
  const src = line.filter((p) => Number.isFinite(p?.[0]) && Number.isFinite(p?.[1])).map((p) => ({ lat: p[0], lon: p[1] }));
  if (src.length < 2) return [];
  const cum = [0];
  for (let i = 1; i < src.length; i++) cum.push(cum[i - 1] + distM(src[i - 1], src[i]));
  const total = cum.at(-1);
  if (!(total > 0)) return [];
  const count = Math.max(2, Math.min(max, Math.floor(total / gap) + 1));
  const out = [];
  let j = 1;
  for (let k = 0; k < count; k++) {
    const d = (total * k) / (count - 1);
    while (j < cum.length - 1 && cum[j] < d) j++;
    const seg = cum[j] - cum[j - 1] || 1;
    const f = Math.min(1, Math.max(0, (d - cum[j - 1]) / seg));
    out.push({ lat: src[j - 1].lat + (src[j].lat - src[j - 1].lat) * f, lon: src[j - 1].lon + (src[j].lon - src[j - 1].lon) * f, d });
  }
  return out;
}

/** A moving average over the neighbours (w on each side) for a list of numbers; the ends average what is there. */
export function smooth(values, w) {
  return values.map((_, i) => {
    let s = 0;
    let n = 0;
    for (let k = Math.max(0, i - w); k <= Math.min(values.length - 1, i + w); k++) {
      if (Number.isFinite(values[k])) {
        s += values[k];
        n++;
      }
    }
    return n ? s / n : NaN;
  });
}

/**
 * The points with their height and steepness: [{ lat, lon, d, h, v, cls }]. heightAt(lat, lon) gives metres (NaN if unknown).
 * v = terrain slope in degrees (ski: from the four neighbours 20 m around, as terrain.js) or the grade in per cent (along 2 × 60 m of the way).
 */
export function profileOf(points, heightAt, ski) {
  const hRaw = points.map((p) => heightAt(p.lat, p.lon));
  const known = hRaw.filter(Number.isFinite);
  const fill = known.length ? known[0] : 0;
  let last = fill;
  const h = smooth(hRaw.map((v) => (Number.isFinite(v) ? (last = v) : last)), 1);
  let v;
  if (ski) {
    v = points.map((p) => {
      const at = (bearing) => {
        const q = moveBy(p, bearing, STEP);
        return heightAt(q.lat, q.lon);
      };
      const e = at(90);
      const w = at(270);
      const n = at(0);
      const s = at(180);
      return [e, w, n, s].every(Number.isFinite) ? slopeOf(e, w, n, s).slope : NaN;
    });
    v = smooth(v, 1);
  } else {
    const raw = points.map((p, i) => {
      let a = i;
      let b = i;
      while (a > 0 && p.d - points[a].d < 60) a--;
      while (b < points.length - 1 && points[b].d - p.d < 60) b++;
      const run = points[b].d - points[a].d;
      return run > 0 ? (Math.abs(h[b] - h[a]) / run) * 100 : 0;
    });
    v = smooth(raw, 1);
  }
  return points.map((p, i) => ({ ...p, h: h[i], v: Number.isFinite(v[i]) ? v[i] : 0, cls: classKey(Number.isFinite(v[i]) ? v[i] : 0, ski) }));
}

/**
 * Ski tours in Switzerland: the slope of the model of swisstopo (the same numbers as «Steepness of the route», skivorschlaege/terrain.js) replaces the
 * slope from the elevation tiles, so that the colours of the flight and the numbers of the route page tell the same. terr: [{ d, slope }] (d in metres from the start).
 */
export function withSlopes(prof = [], terr = null) {
  if (!terr || terr.length < 2 || !prof.length) return prof;
  const end = terr.at(-1).d || 1;
  const scale = (prof.at(-1).d || 1) / end;
  let j = 0;
  return prof.map((p) => {
    const d = p.d / scale;
    while (j < terr.length - 2 && terr[j + 1].d < d) j++;
    const a = terr[j];
    const b = terr[j + 1];
    const f = b.d > a.d ? Math.min(1, Math.max(0, (d - a.d) / (b.d - a.d))) : 0;
    const v = a.slope + (b.slope - a.slope) * f;
    return Number.isFinite(v) ? { ...p, v, cls: classKey(v, true) } : p;
  });
}

/** The numbers of a tour for the line under the picture: climb and descent in metres from the heights of the model (smoothed). */
export function climbOf(prof = []) {
  let up = 0;
  let down = 0;
  for (let i = 1; i < prof.length; i++) {
    const dh = prof[i].h - prof[i - 1].h;
    if (dh > 0) up += dh;
    else down -= dh;
  }
  return { up: Math.round(up), down: Math.round(down) };
}

/** Pieces of the same class in a row: [{ cls, coords: [[lon, lat], …] }] (each piece ends on the first point of the next, so the line has no gaps). */
export function pieces(prof = []) {
  const out = [];
  let cur = null;
  prof.forEach((p, i) => {
    if (!cur || cur.cls !== p.cls) {
      if (cur && i > 0) cur.coords.push([p.lon, p.lat]);
      cur = { cls: p.cls, coords: [] };
      out.push(cur);
    }
    cur.coords.push([p.lon, p.lat]);
  });
  return out.filter((p) => p.coords.length > 1);
}

/**
 * The path of the flight: a ski tour goes up and comes back down (the way the line is drawn is the climb, the descent follows the same line back),
 * any other tour goes once from the start to the end. [{ lat, lon, d, h, phase }] with d over the whole flight.
 */
export function flightPath(prof = [], ski = false) {
  if (!prof.length) return { pts: [], total: 0, turn: 0 };
  const up = prof.map((p) => ({ lat: p.lat, lon: p.lon, d: p.d, h: p.h, phase: 'up' }));
  if (!ski) return { pts: up, total: up.at(-1).d, turn: up.at(-1).d };
  const top = up.at(-1).d;
  const down = [...prof].reverse().slice(1).map((p) => ({ lat: p.lat, lon: p.lon, d: top + (top - p.d), h: p.h, phase: 'down' }));
  const pts = [...up, ...down];
  // for the camera each way is a flight of its own (the camera of the descent starts above the summit and looks down the line); at the summit the two are blended
  const legUp = { pts: up, total: top, turn: top };
  const legDown = { pts: [...prof].reverse().map((p) => ({ lat: p.lat, lon: p.lon, d: top - p.d, h: p.h, phase: 'down' })), total: top, turn: top };
  return { pts, total: pts.at(-1).d, turn: top, legs: [legUp, legDown] };
}

/** The point at distance s (m) of the flight; before the start and past the end it carries on in the direction of the first or last piece. */
export function pointAtS(path, s) {
  const pts = path.pts;
  if (!pts.length) return null;
  if (s <= 0) {
    const b = bearingOf(pts[0], pts[Math.min(3, pts.length - 1)]);
    return { ...moveBy(pts[0], b, s), h: pts[0].h, phase: pts[0].phase, i: 0 };
  }
  if (s >= path.total) {
    const l = pts.length - 1;
    const b = bearingOf(pts[Math.max(0, l - 3)], pts[l]);
    return { ...moveBy(pts[l], b, s - path.total), h: pts[l].h, phase: pts[l].phase, i: l };
  }
  let lo = 0;
  let hi = pts.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (pts[mid].d <= s) lo = mid;
    else hi = mid;
  }
  const a = pts[lo];
  const b = pts[hi];
  const f = b.d > a.d ? (s - a.d) / (b.d - a.d) : 0;
  return { lat: a.lat + (b.lat - a.lat) * f, lon: a.lon + (b.lon - a.lon) * f, h: a.h + (b.h - a.h) * f, phase: f < 0.5 ? a.phase : b.phase, i: lo };
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** How far the camera stays behind the point, how far it looks ahead and how high it hovers (m): grows a little with the length of the tour. */
export function lensOf(total) {
  const back = clamp(total * 0.015, 280, 900);
  return { back, ahead: back * 0.9, hover: clamp(back * 0.55, 150, 520) };
}

/** One camera of a single way: { pos: { lat, lon, alt }, look: { lat, lon, alt }, here, bearing, pitch }. */
function singleCamera(path, s, lens) {
  const cam = pointAtS(path, s - lens.back);
  const here = pointAtS(path, s);
  const look = pointAtS(path, s + lens.ahead);
  if (!cam || !here || !look) return null;
  const alt = Math.max(cam.h, here.h) + lens.hover;
  const horizontal = Math.max(1, distM(cam, look));
  const bearing = bearingOf(cam, look);
  const pitch = clamp((Math.atan2(horizontal, Math.max(30, alt - look.h)) * 180) / Math.PI, 25, 80);
  return { pos: { lat: cam.lat, lon: cam.lon, alt }, look: { lat: look.lat, lon: look.lon, alt: look.h }, here, bearing, pitch, horizontal };
}
const smoothstep = (f) => f * f * (3 - 2 * f);

/**
 * The camera when the flight is at distance s: { pos, look, here, bearing, pitch }.
 * The camera stays behind the point (on the line, smoothed by the distance), above the highest ground of the stretch behind it, and looks at
 * the ground ahead; pitch 0 is straight down, 90 the horizon (kept between 25° and 80°). A ski tour has two ways: around the summit the camera of
 * the climb turns into the camera of the descent in one smooth swing (the view turns clockwise by the angle between them), it never jumps.
 */
export function cameraAt(path, s, lens = lensOf(path.total)) {
  if (!path.legs) return singleCamera(path, s, lens);
  const [up, down] = path.legs;
  const w = lens.back * 0.8;
  const here = pointAtS(path, s);
  if (s <= path.turn - w) return { ...singleCamera(up, s, lens), here };
  if (s >= path.turn + w) return { ...singleCamera(down, s - path.turn, lens), here };
  const a = singleCamera(up, s, lens);
  const b = singleCamera(down, s - path.turn, lens);
  if (!a || !b) return a ?? b;
  const f = smoothstep((s - (path.turn - w)) / (2 * w));
  const mix = (x, y) => x + (y - x) * f;
  const turnBy = (((b.bearing - a.bearing) % 360) + 360) % 360;
  const bearing = (a.bearing + turnBy * f) % 360;
  const pos = { lat: mix(a.pos.lat, b.pos.lat), lon: mix(a.pos.lon, b.pos.lon), alt: mix(a.pos.alt, b.pos.alt) };
  const horizontal = mix(a.horizontal, b.horizontal);
  const lookAt = moveBy(pos, bearing, horizontal);
  return { pos, look: { ...lookAt, alt: mix(a.look.alt, b.look.alt) }, here, bearing, pitch: mix(a.pitch, b.pitch), horizontal };
}

/** Seconds a whole flight takes at normal speed: about 40 s for a short tour, up to 2 minutes for a long one. */
export const durationS = (total) => clamp(total / 50, 40, 120);
export const TEMPOS = [1, 2, 4];

/** The share (0…1) of the flight a distance is at; and back. */
export const shareOf = (path, s) => (path.total > 0 ? clamp(s / path.total, 0, 1) : 0);
