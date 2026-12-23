/**
 * «Runde für mich»: measuring and choosing. Every loop the router made is measured on the device (length, climb, the share of
 * field and forest ways, the share of the same way ridden twice, the highest point); a score says how well it fits the wish; the
 * three best that are clearly different are shown. A lower score is better. Only hints from map data (belag.js says the same).
 * Pure functions, tested in tests/runde.test.js.
 */

const fin = (v) => Number.isFinite(Number(v));

/** The size of a grid cell in degrees: about 110 m north-south and 80 m east-west at 47°. */
const CELL = { lat: 0.001, lon: 0.0015 };
const cellOf = (p, c = CELL, k = 1) => `${Math.round(p[0] / (c.lat * k))}:${Math.round(p[1] / (c.lon * k))}`;

/** The line thinned to about one point in every `stepM` metres (a line from the router has a point every 10 to 30 m). */
export function sampled(line = [], stepM = 100) {
  const out = [];
  let acc = stepM;
  let prev = null;
  for (const p of line) {
    if (!Array.isArray(p) || !fin(p[0]) || !fin(p[1])) continue;
    if (prev) {
      const dy = (p[0] - prev[0]) * 111320;
      const dx = (p[1] - prev[1]) * 111320 * Math.cos((p[0] * Math.PI) / 180);
      acc += Math.hypot(dx, dy);
    }
    if (acc >= stepM) {
      out.push(p);
      acc = 0;
    }
    prev = p;
  }
  return out;
}

/** The share (0…1) of the loop that runs over the same ground twice (out and back, or the same lane in two places). */
export function doubleShare(line = []) {
  const pts = sampled(line, 100);
  if (pts.length < 10) return 0;
  const seen = new Map();
  let twice = 0;
  const counted = new Set();
  pts.forEach((p, i) => {
    const k = cellOf(p);
    // the cell and the neighbours: a way ridden back on the other side of the road is not one cell further
    const first = seen.get(k);
    if (first === undefined) seen.set(k, i);
    else if (i - first > 12 && !counted.has(k)) {
      counted.add(k);
      twice++;
    }
  });
  return Math.min(1, twice / seen.size);
}

/** The cells (about 400 m) a line passes, as a set. */
export const cellsOf = (line = []) => new Set(sampled(line, 200).map((p) => cellOf(p, CELL, 4)));

/** How much two loops share (0…1): the common cells over the cells of the smaller loop. */
export function overlap(a, b) {
  if (!a.size || !b.size) return 0;
  let n = 0;
  for (const k of a) if (b.has(k)) n++;
  return n / Math.min(a.size, b.size);
}

/**
 * What the app knows about a round: { km, gainM, maxEle, track (0…1 or null: share of field and forest ways), paved (0…1 or null),
 * unpaved (0…1 or null), twice (0…1), steps (m), reserve (a reserve router made it) }.
 */
export function measure(round) {
  const s = round?.surface;
  const km = Number(round?.km) || 0;
  const share = (x) => (s && s.km > 0 && fin(x) ? Math.min(1, x / s.km) : null);
  return {
    km,
    gainM: fin(round?.gainM) ? Number(round.gainM) : null,
    maxEle: fin(round?.maxEle) ? Number(round.maxEle) : null,
    track: share(s?.track),
    paved: share(s?.paved),
    unpaved: share(s?.unpaved),
    twice: doubleShare(round?.line),
    steps: Number(s?.stepsM) || 0,
    reserve: !!round?.via,
  };
}

/**
 * The score of a measured round against the wish { km, maxGain (m or null), maxEle (m or null), road (true: asphalt counts, not tracks) }. Lower is better.
 * The length counts up to 12 % off lightly and beyond that heavily; asphalt, the same way twice, too much climb, a high point in
 * winter, steps and a reserve router (which hardly looks for tracks) all cost points.
 */
export function score(m, want) {
  let s = 0;
  const miss = want.km > 0 ? Math.abs(m.km - want.km) / want.km : 0;
  s += miss > 0.12 ? 0.36 + (miss - 0.12) * 20 : miss * 3;
  // a road bike wants asphalt (the share of paved ways), every other ride wants tracks (Noah 23.12.2026 «c Beides nacheinander»)
  const off = want.road ? (m.paved ?? (m.unpaved !== null ? 1 - m.unpaved : 0.7)) : (m.track ?? (m.unpaved !== null ? m.unpaved : 0.3));
  s += (1 - off) * 2.5;
  s += m.twice * 3;
  if (want.maxGain && m.gainM !== null && m.gainM > want.maxGain) s += ((m.gainM - want.maxGain) / want.maxGain) * 4;
  if (want.maxEle && m.maxEle !== null && m.maxEle > want.maxEle) s += 1.5;
  if (m.steps > 50) s += 1;
  if (m.reserve) s += 2;
  return Math.round(s * 100) / 100;
}

/**
 * The best `n` rounds that are clearly different: [{ round, score, measure, cells }] sorted by score, each next one sharing at most
 * `maxOverlap` of its cells with a round already taken. Fewer than n come back when there are fewer different ones.
 */
export function pickBest(rounds = [], want, n = 3, maxOverlap = 0.5) {
  const scored = rounds
    .filter((r) => r?.line?.length > 1)
    .map((round) => {
      const m = measure(round);
      return { round, measure: m, score: score(m, want), cells: cellsOf(round.line) };
    })
    .sort((a, b) => a.score - b.score);
  const out = [];
  for (const c of scored) {
    if (out.length >= n) break;
    if (out.every((o) => overlap(o.cells, c.cells) <= maxOverlap)) out.push(c);
  }
  return out;
}

/** The riding time of a round in minutes in winter: the length at `kmh` plus 1 h for 600 m of climb, and a tenth for stops. */
export function winterMinutes(km, gainM, kmh = 15) {
  const up = fin(gainM) ? Number(gainM) : km * 12;
  return Math.round(((km / kmh + up / 600) * 60) * 1.1);
}
