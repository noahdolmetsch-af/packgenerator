/**
 * «Tourenvorschläge»: tours from OpenStreetMap (Noah 29.11.2026 «1a» first Thurgau, «2a» the fitness level is estimated and says so).
 * The pure parts of scripts/vorschlaege/build-osm.mjs: ways of a route relation → one line, the line → 140 points, the climb from the heights,
 * the ground from the tags of the way, and the estimated fitness level («geschätzt»: climb and length, calibrated on the official stages).
 * Tested in tests/vorschlaege.test.js.
 */
import { crowKm } from './anreise.js';

const key = (p) => `${p.lat.toFixed(6)},${p.lon.toFixed(6)}`;
const metres = (a, b) => crowKm([a.lat, a.lon], [b.lat, b.lon]) * 1000;
export const STITCH_GAP_M = 60;

/** The effort in «km»: the length plus 1 km for every 100 m of climb. The official stages: easy about 24, medium about 39, difficult about 56. */
export const effortKm = (km, up) => km + up / 100;
/** The estimated fitness level: 'easy' below 32 effort-km, 'medium' below 48, else 'difficult'. */
export const condEstimate = (km, up) => (effortKm(km, up) >= 48 ? 'difficult' : effortKm(km, up) >= 32 ? 'medium' : 'easy');

const SKIP_ROLE = /^(alternative|excursion|approach|connection)$/;
const waysOfMembers = (members) =>
  members.filter((m) => m?.type === 'way' && Array.isArray(m.geometry) && m.geometry.length > 1 && !SKIP_ROLE.test(m.role ?? '')).map((m) => m.geometry);

/** The pieces in the order of the relation, each turned so that it starts where the line ends. → { line, gapM } (gapM: metres closed by straight pieces). */
function stitchOrdered(ways) {
  const line = [...ways[0]];
  let gapM = 0;
  for (let i = 1; i < ways.length; i++) {
    const end = line.at(-1);
    const w = ways[i];
    const fwd = metres(w[0], end);
    const bwd = metres(w.at(-1), end);
    const piece = bwd < fwd ? [...w].reverse() : w;
    const d = Math.min(fwd, bwd);
    gapM += d > 1 ? d : 0;
    line.push(...(d <= 1 ? piece.slice(1) : piece));
  }
  // the first piece may point the wrong way: turn it if its far end meets the second piece
  if (ways.length > 1) {
    const [a, b] = [ways[0], ways[1]];
    const ends = [a[0], a.at(-1)];
    const near = (p) => Math.min(metres(p, b[0]), metres(p, b.at(-1)));
    if (near(ends[0]) < near(ends[1])) return stitchOrdered([[...a].reverse(), ...ways.slice(1)]);
  }
  return { line, gapM };
}

/** Greedy: from a loose end, always the unused piece that starts where the line ends (turned if needed); a gap up to STITCH_GAP_M is closed. */
function stitchGreedy(ways) {
  const deg = new Map();
  for (const w of ways) for (const p of [w[0], w.at(-1)]) deg.set(key(p), (deg.get(key(p)) ?? 0) + 1);
  let start = ways.findIndex((w) => deg.get(key(w[0])) === 1 || deg.get(key(w.at(-1))) === 1);
  if (start < 0) start = 0;
  const free = new Set(ways.keys());
  let first = ways[start];
  if (deg.get(key(first[0])) !== 1 && deg.get(key(first.at(-1))) === 1) first = [...first].reverse();
  free.delete(start);
  const line = [...first];
  for (;;) {
    const end = line.at(-1);
    let pick = null;
    for (const i of free) {
      for (const rev of [false, true]) {
        const head = rev ? ways[i].at(-1) : ways[i][0];
        const d = key(head) === key(end) ? 0 : metres(head, end);
        if (d <= STITCH_GAP_M && (!pick || d < pick.d)) pick = { i, rev, d };
      }
    }
    if (!pick) break;
    free.delete(pick.i);
    const w = pick.rev ? [...ways[pick.i]].reverse() : ways[pick.i];
    line.push(...(pick.d === 0 ? w.slice(1) : w));
  }
  return { line, used: ways.length - free.size };
}

/**
 * The way members of a route relation ([{ type, role, geometry: [{ lat, lon }] }], as Overpass «out geom» gives them) joined into one line [{ lat, lon }].
 * First in the order of the relation (most are ordered); when that leaves gaps of more than 10 % of the length, the greedy way. Variants (roles
 * «alternative», «excursion») stay out. → { line, used, total, how } (how: 'ordered' | 'greedy').
 */
export function stitch(members = []) {
  const ways = waysOfMembers(members);
  if (!ways.length) return { line: [], used: 0, total: 0, how: 'ordered' };
  const o = stitchOrdered(ways);
  if (o.gapM <= 0.1 * lengthM(o.line)) return { line: o.line, used: ways.length, total: ways.length, how: 'ordered' };
  const g = stitchGreedy(ways);
  return { line: g.line, used: g.used, total: ways.length, how: 'greedy' };
}

/** The length of a line [{ lat, lon }] in metres. */
export const lengthM = (line) => line.reduce((s, p, i) => (i ? s + metres(line[i - 1], p) : 0), 0);

/** At most n points [[lat, lon]] (5 decimals), evenly along the length, first and last kept. */
export function resample(line, n = 140) {
  const total = lengthM(line);
  if (line.length <= n || !(total > 0)) return line.map((p) => [Math.round(p.lat * 1e5) / 1e5, Math.round(p.lon * 1e5) / 1e5]);
  const out = [];
  let run = 0;
  let next = 0;
  const step = total / (n - 1);
  for (let i = 0; i < line.length; i++) {
    if (i) run += metres(line[i - 1], line[i]);
    if (i === 0 || run >= next || i === line.length - 1) {
      out.push([Math.round(line[i].lat * 1e5) / 1e5, Math.round(line[i].lon * 1e5) / 1e5]);
      next = run + step;
    }
  }
  return out;
}

/** Climb and descent in metres from a series of heights; a change counts once it passes `threshold` m (small wobbles do not add up). */
export function climbOf(ele, threshold = 3) {
  let up = 0;
  let down = 0;
  let ref = ele[0];
  for (const e of ele) {
    if (e - ref >= threshold) (up += e - ref), (ref = e);
    else if (ref - e >= threshold) (down += ref - e), (ref = e);
  }
  return { up: Math.round(up), down: Math.round(down) };
}

const PAVED = /^(asphalt|paved|concrete|concrete:plates|concrete:lanes|paving_stones|sett|cobblestone|metal|bricks)$/;
const UNPAVED = /^(unpaved|gravel|fine_gravel|compacted|ground|dirt|earth|grass|sand|mud|pebblestone|rock|woodchips)$/;
const ROADS = /^(residential|service|unclassified|tertiary|secondary|primary|living_street|road|tertiary_link|secondary_link|cycleway)$/;

/** The ground of a way by its tags: 's' single trail, 'u' gravel or path, 'p' asphalt. */
export function surfaceClass(tags = {}) {
  const sf = String(tags.surface ?? '');
  const hw = tags.highway;
  if (PAVED.test(sf)) return 'p';
  if (hw === 'path' || hw === 'footway' || hw === 'bridleway' || hw === 'steps' || tags['mtb:scale'] != null) return hw === 'footway' && sf === '' && !tags['mtb:scale'] ? 'u' : 's';
  if (UNPAVED.test(sf)) return 'u';
  if (hw === 'track') return tags.tracktype === 'grade1' ? 'p' : 'u';
  if (ROADS.test(hw ?? '')) return 'p';
  return 'p';
}

/**
 * The shares of a ground string (one letter per cut: s single trail, u gravel or path, p paved, - no way found) in %:
 * single, unpaved, paved of the cuts with a way, known = cuts with a way of all cuts. The one place for these numbers
 * (the strip of a suggestion, technik.js technikOf, and the strip under the profile of your own tour, route/pois.js).
 */
export function groundParts(ground = '') {
  const g = String(ground ?? '');
  const known = g.replace(/-/g, '').length;
  const part = (c) => (known ? Math.round((100 * (g.split(c).length - 1)) / known) : 0);
  return { single: part('s'), unpaved: part('u'), paved: part('p'), known: g.length ? Math.round((100 * known) / g.length) : 0 };
}

const SURF_A = /^(asphalt|paved|concrete|concrete:plates|concrete:lanes|paving_stones|bricks|metal)$/;
const SURF_G = /^(gravel|fine_gravel|compacted|pebblestone|unpaved)$/;
const SURF_E = /^(ground|dirt|earth|grass|sand|mud|woodchips)$/;
const SURF_R = /^(rock|stone)$/;
const SURF_C = /^(sett|cobblestone)$/;

/**
 * The surface a way says it has («Belag», Noah 22.12.2026 «a»), only from the tag `surface` and never guessed from the kind of way:
 * 'a' asphalt or concrete, 'g' gravel, 'e' earth, grass or sand, 'r' rock, 'c' cobbles, '-' nothing entered or not known.
 */
export function surfaceLetter(tags = {}) {
  const sf = String(tags.surface ?? '').split(';')[0].trim();
  if (SURF_A.test(sf)) return 'a';
  if (SURF_G.test(sf)) return 'g';
  if (SURF_E.test(sf)) return 'e';
  if (SURF_R.test(sf)) return 'r';
  if (SURF_C.test(sf)) return 'c';
  return '-';
}

/** Metres between a point and a stretch (flat plane around the point, good for 30 m). */
function awayM(p, a, b) {
  const k = Math.cos((p[0] * Math.PI) / 180);
  const px = 0;
  const py = 0;
  const ax = (a.lon - p[1]) * k * 111320 - px;
  const ay = (a.lat - p[0]) * 110570 - py;
  const bx = (b.lon - p[1]) * k * 111320 - px;
  const by = (b.lat - p[0]) * 110570 - py;
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const f = len2 > 0 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
  return Math.hypot(ax + dx * f, ay + dy * f);
}

/** The ways of an Overpass answer: [{ tags, geom }]. */
export const waysOf = (json) =>
  (json?.elements ?? [])
    .filter((e) => e?.type === 'way' && Array.isArray(e.geometry) && e.geometry.length > 1)
    .map((e) => ({ tags: e.tags ?? {}, geom: e.geometry }));

/** The nearest way to a point [lat, lon] within `within` m: { d, tags } or null. */
export function nearestWay(ways, p, within = 30) {
  let best = null;
  for (const w of ways) {
    for (let j = 1; j < w.geom.length; j++) {
      const d = awayM(p, w.geom[j - 1], w.geom[j]);
      if (d <= within && (!best || d < best.d)) best = { d, tags: w.tags };
    }
  }
  return best;
}

