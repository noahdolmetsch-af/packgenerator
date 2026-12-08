/**
 * «Tempo nach Steigung» (Noah 07.12.2026 «1a», Lernprojekt): your pace is not one number. On a descent you ride
 * 35 km/h, on the flat 22, on 10 % maybe 7. The old rule (pace.js) knows two numbers; this module learns one speed
 * per kind of slope from your own recorded rides and guesses a new route piece by piece.
 *
 * The idea in four steps (every step can be checked by hand, see tests/tempo-steigung.test.js):
 *  1. A ride is cut into pieces of PIECE_KM (250 m) along the way. Standing still (pauses) does not count as way or time.
 *  2. Each piece gets its slope in percent (height gained over the length of the piece) and the seconds it took.
 *     The heights are smoothed like the fine profile (map/fineprofile.js), so one wrong GPS height is no mountain.
 *  3. The pieces go into slope classes (CLASSES). Per class a ride stores only { km, seconds } (gradeTable), so the
 *     ride row stays small. Speed of a class = all its km / all its hours, over all rides: long pieces count more.
 *  4. A route is cut the same way (routeClasses); its hours = for each class, its km divided by your speed there.
 * A fair test (backtest): leave one ride out, learn from the others, guess the left-out ride, compare with the real
 * moving time, and do the same with the two-number rule. Only the kind that guessed better is shown as better.
 *
 * Pure functions, no browser. Stored on a pace ride (settings 'pace'): grades = { d2: [km, s], d1: …, f, u1, u2, u3, u4 }.
 */
import { distKm } from './route.js';
import { fineFromSeries, decode, heightAt, fineOf } from './map/fineprofile.js';
import { learnPace, guessFor, uniqueRides, startKey } from './pace.js';

/** Length of one piece in km. Short enough to follow a ramp, long enough that a height error of ±2 m is under 1 %. */
export const PIECE_KM = 0.25;

/** The slope classes in percent, from steep downhill to steep uphill (from inclusive, to exclusive). */
export const CLASSES = [
  { key: 'd2', from: -Infinity, to: -6 },
  { key: 'd1', from: -6, to: -2 },
  { key: 'f', from: -2, to: 2 },
  { key: 'u1', from: 2, to: 5 },
  { key: 'u2', from: 5, to: 8 },
  { key: 'u3', from: 8, to: 12 },
  { key: 'u4', from: 12, to: Infinity },
];
export const KEYS = CLASSES.map((c) => c.key);
export const classOf = (pct) => CLASSES.find((c) => pct >= c.from && pct < c.to)?.key ?? 'f';

/** The slope guess counts as better only when it misses by at least this many percentage points less (one point is noise). */
export const BETTER_BY = 1;

/** A ride needs at least this many km on a slope class before its own speed is used (else the nearest class is used). */
export const MIN_CLASS_KM = 5;
/** From this many rides with slope data the curve is shown (the same number as the two-number rule, PACE_MIN). */
export const SLOPE_MIN = 5;
/** A piece faster than this is a recording error (km/h) and does not count. */
const MAX_KMH = 90;
/** A recording shorter than this has too little to learn from (km). */
const MIN_RIDE_KM = 5;

const r3 = (v) => Math.round(v * 1000) / 1000;

/**
 * One ride's table: { d2: [km, seconds], d1: …, u4: … } or null (no heights, too short).
 * points: [{ lat, lon, ele, t (ms) }] oldest first; still[k]: the way from point k-1 to k was standing (pause).
 */
export function gradeTable(points = [], still = []) {
  const ks = [];
  const es = [];
  const ts = [];
  let km = 0;
  let sec = 0;
  for (let k = 0; k < points.length; k++) {
    const p = points[k];
    if (k && !still[k]) {
      km += distKm(points[k - 1], p);
      sec += (p.t - points[k - 1].t) / 1000;
    }
    if (p.ele != null && Number.isFinite(Number(p.ele))) {
      ks.push(km);
      es.push(Number(p.ele));
      ts.push(sec);
    }
  }
  if (es.length < 2 || km < MIN_RIDE_KM) return null;
  const fine = decode(fineFromSeries(ks, es, km));
  if (!fine) return null;
  // seconds at a km: straight between the two nearest points (km and seconds stand still together in a pause)
  let j = 0;
  const timeAt = (x) => {
    while (j > 0 && ks[j] > x) j--;
    while (j < ks.length - 2 && ks[j + 1] < x) j++;
    const [a, b] = [ks[j], ks[j + 1]];
    return x <= a ? ts[j] : x >= b ? ts[j + 1] : ts[j] + ((ts[j + 1] - ts[j]) * (x - a)) / (b - a || 1);
  };
  const table = Object.fromEntries(KEYS.map((key) => [key, [0, 0]]));
  let counted = 0;
  for (let a = 0; a + PIECE_KM <= km + 1e-9; a += PIECE_KM) {
    const b = a + PIECE_KM;
    const s = timeAt(b) - timeAt(a);
    if (!(s > 0) || (PIECE_KM / s) * 3600 > MAX_KMH) continue;
    const pct = ((heightAt(fine, b) - heightAt(fine, a)) / (PIECE_KM * 1000)) * 100;
    const c = table[classOf(pct)];
    c[0] += PIECE_KM;
    c[1] += s;
    counted += PIECE_KM;
  }
  if (counted < MIN_RIDE_KM) return null;
  return Object.fromEntries(KEYS.map((key) => [key, [r3(table[key][0]), Math.round(table[key][1])]]));
}

/** The km per class of a table ({ key: km }) and their sum. */
export function kmOf(grades) {
  const byClass = Object.fromEntries(KEYS.map((key) => [key, grades?.[key]?.[0] ?? 0]));
  return { byClass, km: KEYS.reduce((sum, key) => sum + byClass[key], 0) };
}

/**
 * The same cut for a route: how many km lie in each slope class. fine: the fine profile of the route (map/fineprofile.js)
 * or the coarse [[km, m]] profile; both work (fineOf). → { byClass: { key: km }, km } or null without heights.
 */
export function routeClasses(fine, profile = []) {
  const f = fineOf(fine, profile);
  if (!f || !(f.km > PIECE_KM)) return null;
  const byClass = Object.fromEntries(KEYS.map((key) => [key, 0]));
  let km = 0;
  for (let a = 0; a + PIECE_KM <= f.km + 1e-9; a += PIECE_KM) {
    const pct = ((heightAt(f, a + PIECE_KM) - heightAt(f, a)) / (PIECE_KM * 1000)) * 100;
    byClass[classOf(pct)] += PIECE_KM;
    km += PIECE_KM;
  }
  return { byClass, km };
}

/** The rides that teach the curve: with a table, not left out. */
const teachers = (rides) => uniqueRides(rides).filter((r) => r.use !== false && r.grades && kmOf(r.grades).km >= MIN_RIDE_KM);

/**
 * Your speed per slope class from the rides with slope data.
 * → { n, km, ready, classes: [{ key, km, s, kmh, own }] } or null without such a ride.
 * kmh: all km of the class over all its hours. own = false: too little way there (under MIN_CLASS_KM), the speed is the
 * one of the nearest class that has enough, so a route with one steep wall is not guessed with a speed of nothing.
 */
export function learnCurve(rides = []) {
  const rs = teachers(rides);
  if (!rs.length) return null;
  const sum = Object.fromEntries(KEYS.map((key) => [key, { km: 0, s: 0 }]));
  for (const r of rs) for (const key of KEYS) (sum[key].km += r.grades[key]?.[0] ?? 0), (sum[key].s += r.grades[key]?.[1] ?? 0);
  const classes = KEYS.map((key) => {
    const { km, s } = sum[key];
    const own = km >= MIN_CLASS_KM && s > 0;
    return { key, km: r3(km), s: Math.round(s), kmh: own ? km / (s / 3600) : null, own };
  });
  if (!classes.some((c) => c.own)) return null;
  classes.forEach((c, i) => {
    if (c.own) return;
    let best = null;
    for (let d = 1; d < classes.length && !best; d++) best = [classes[i - d], classes[i + d]].find((x) => x?.own) ?? null;
    c.kmh = best.kmh;
  });
  return { n: rs.length, km: r3(classes.reduce((t, c) => t + c.km, 0)), ready: rs.length >= SLOPE_MIN, classes };
}

/**
 * The hours for a piece of way: for each class its km over your speed there. byClass: { key: km }; totalKm: the real length
 * (the classified km can be a little shorter than the route, the rest is spread like the rest); null without a curve.
 */
export function predictHours(curve, byClass, totalKm = null) {
  if (!curve || !byClass) return null;
  let h = 0;
  let km = 0;
  for (const c of curve.classes) {
    const k = byClass[c.key] ?? 0;
    if (k > 0) (h += k / c.kmh), (km += k);
  }
  if (!(km > 0)) return null;
  return h * (totalKm && totalKm > km ? totalKm / km : 1);
}

/** Hours of a whole route with your curve ({ hours, byClass }), or null (no curve, no heights). */
export function routeHours(curve, fine, profile = [], totalKm = null) {
  const rc = routeClasses(fine, profile);
  const hours = rc ? predictHours(curve, rc.byClass, totalKm ?? rc.km) : null;
  return hours == null ? null : { hours, byClass: rc.byClass };
}

/**
 * The fair test. For every ride that has a table: learn from all the OTHER rides, guess this ride with the curve and
 * with the two-number rule (pace.js learnPace), compare with the real moving hours.
 * → { n, simple, slope, better, rows } or null (fewer than 3 testable rides, or too few others to learn from).
 * simple / slope: the average miss in percent of the real time (smaller is better). rows: one line per ride.
 */
export function backtest(rides = []) {
  const all = uniqueRides(rides).filter((r) => r.use !== false && r.km >= 20 && r.movingH > 0.5);
  const rows = [];
  for (const r of all) {
    if (!r.grades || kmOf(r.grades).km < MIN_RIDE_KM) continue;
    const others = all.filter((x) => startKey(x.id) !== startKey(r.id));
    const curve = learnCurve(others);
    const rule = learnPace(others);
    if (!curve?.ready || !rule) continue;
    const byClass = kmOf(r.grades).byClass;
    const slope = predictHours(curve, byClass, r.km);
    const simple = guessFor(r, rule);
    const level = predictLevelHours(learnModel(others), byClass, { km: r.km, bikeId: r.bikeId ?? null, surface: r.surface ?? null, totalKm: r.km });
    const miss = (h) => Math.abs(h - r.movingH) / r.movingH;
    rows.push({ id: r.id, name: r.name, date: r.date, real: r.movingH, simple, slope, level, simpleMiss: miss(simple), slopeMiss: miss(slope), levelMiss: level == null ? null : miss(level) });
  }
  if (rows.length < 3) return null;
  const mean = (key) => (rows.reduce((t, x) => t + x[key], 0) / rows.length) * 100;
  const simple = mean('simpleMiss');
  const slope = mean('slopeMiss');
  const level = rows.every((x) => x.levelMiss != null) ? mean('levelMiss') : null;
  return { n: rows.length, simple, slope, level, better: slope <= simple - BETTER_BY, levelBetter: level != null && level <= Math.min(simple, slope) - BETTER_BY, rows };
}

/* ---------- shape and level (step 2) ---------- */

/** From this many rides on the same bike and surface its own level is used. */
export const CELL_N = 3;
/** A day this long counts as a long day (the same as pace-muede.js). */
export const LONG_KM = 80;
/** Long days need this many rides, shorter ones this many, before a slowdown is believed. */
const FATIGUE_LONG = 2;
const FATIGUE_SHORT = 3;
/** Under 5 % is noise; over 50 % is not believed. */
const FATIGUE_MIN = 1.05;
const FATIGUE_MAX = 1.5;

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/**
 * The shape of your curve: each class's speed as a share of the speed on the flat (the «reference»; the class with the most way
 * when there is too little flat). 1 = as fast as there, 0.5 = half as fast. → { ref, shape: { key: share } } or null.
 */
export function shapeOf(curve) {
  if (!curve) return null;
  const own = curve.classes.filter((c) => c.own);
  // the flat if you have enough way there (levels read as «km/h on the flat»), else the class with the most way
  const ref = own.find((c) => c.key === 'f') ?? [...own].sort((a, b) => b.km - a.km)[0];
  if (!ref) return null;
  return { ref: ref.key, shape: Object.fromEntries(curve.classes.map((c) => [c.key, c.kmh / ref.kmh])) };
}

/** Way of a ride in «reference km»: a km on a slope where you ride half as fast counts double. Σ km_class / shape_class. */
const equivKm = (byClass, shape) => KEYS.reduce((t, key) => t + (byClass[key] ?? 0) / shape[key], 0);

/**
 * Shape plus level: what you ride on the flat depends on the day (bike, surface, long or short), not on the slope.
 * The model learns three things from the rides with a table: the shape (shapeOf), the level (reference km per hour over all rides,
 * and again for each bike and surface with at least CELL_N rides) and the slowdown of a long day (rides from LONG_KM against shorter ones).
 * → { shape, ref, level, cells: { 'bike|surface': { n, level } }, fatigue: { factor, nLong, nShort } | null, n } or null.
 * Rides may carry bikeId and surface (tempoRides, review/werte.js).
 */
export function learnModel(rides = []) {
  const rs = teachers(rides);
  const curve = learnCurve(rs);
  const sh = shapeOf(curve);
  if (!sh || !rs.length) return null;
  const rows = rs.map((r) => {
    const km = kmOf(r.grades);
    return { r, eq: equivKm(km.byClass, sh.shape) * (r.km > km.km ? r.km / km.km : 1), h: r.movingH };
  });
  const levelOf = (list) => (list.length ? list.reduce((t, x) => t + x.eq, 0) / list.reduce((t, x) => t + x.h, 0) : null);
  // a long day first: its slowdown, then the level from the shorter days so that it is not counted twice
  const long = rows.filter((x) => x.r.km >= LONG_KM);
  const short = rows.filter((x) => x.r.km < LONG_KM);
  let fatigue = null;
  if (long.length >= FATIGUE_LONG && short.length >= FATIGUE_SHORT) {
    const f = median(short.map((x) => x.eq / x.h)) / median(long.map((x) => x.eq / x.h));
    if (Number.isFinite(f) && f >= FATIGUE_MIN) fatigue = { factor: Math.min(FATIGUE_MAX, Math.round(f * 100) / 100), nLong: long.length, nShort: short.length };
  }
  const base = fatigue ? short : rows;
  const cells = {};
  for (const x of base) {
    if (!x.r.bikeId || !x.r.surface) continue;
    (cells[`${x.r.bikeId}|${x.r.surface}`] ??= []).push(x);
  }
  const cellLevels = Object.fromEntries(Object.entries(cells).filter(([, l]) => l.length >= CELL_N).map(([k, l]) => [k, { n: l.length, level: levelOf(l) }]));
  return { shape: sh.shape, ref: sh.ref, level: levelOf(base), cells: cellLevels, fatigue, n: rs.length };
}

/**
 * The hours of a way with the model: Σ km_class / shape_class, over the level of that day (the bike's own level on its surface when
 * there is one), times the slowdown of a long day. byClass: { key: km }; day: { km, bikeId?, surface?, totalKm? } (km: the day's length, for «long»).
 * Pass the length of the whole route as totalKm when byClass leaves out a little.
 */
export function predictLevelHours(model, byClass, { km = 0, bikeId = null, surface = null, totalKm = null } = {}) {
  if (!model || !byClass) return null;
  const sorted = KEYS.reduce((t, key) => t + (byClass[key] ?? 0), 0);
  if (!(sorted > 0)) return null;
  const cell = bikeId && surface ? model.cells[`${bikeId}|${surface}`] : null;
  const level = cell?.level ?? model.level;
  let h = (equivKm(byClass, model.shape) / level) * (totalKm && totalKm > sorted ? totalKm / sorted : 1);
  if (model.fatigue && km >= LONG_KM) h *= model.fatigue.factor;
  return h;
}

/**
 * The pace setting with the table of one ride put on its row (found by its start minute). A ride that is not in
 * «Dein Tempo» is not added here: the upload does that. → { setting, found }.
 */
export function withGrades(setting, ride, now = new Date().toISOString()) {
  if (!ride?.grades || !setting?.rides) return { setting, found: false };
  let found = false;
  const rides = setting.rides.map((r) => (startKey(r.id) === startKey(ride.id) ? ((found = true), { ...r, grades: ride.grades }) : r));
  return { setting: found ? { ...setting, rides, updatedAt: now } : setting, found };
}
