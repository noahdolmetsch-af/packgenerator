/**
 * «Skitouren-Vorschläge genauer» (Noah 04.12.2026 «1b 2a 3a 4a 5a»): the numbers next to a route that come from you and from the map.
 * Pure functions, tested in tests/vorschlaege-ski-genauer.test.js. The same line as regeln.js: facts and numbers only, never a rating
 * (no traffic light, no «good», «safe» or «ready for it»); the turnaround time stays your own entry in «Plan a ski tour».
 *
 * 1b  the way to the start: still an estimate, a little slower for a start high up the valley (roadExtra, used by regeln.js wayOf).
 * 2a  «at your pace»: the time you were moving per metre climbed on your last ski tours (up and down), next to the SAC figure.
 * 3a  your numbers: readiness of today, hours moving in the last seven days, days since the last session.
 * 4a  on the mountain: the direction of the climb, the heights of start and peak next to the freezing level.
 */

/* ---------- 1b: the way ---------- */

/** A start high up a valley takes longer than the straight line says: 1.2 min per 100 m of start height above 900 m, by car; 0.6 on foot and bus. */
export const ROAD_FROM_M = 900;
export const ROAD_MIN_PER_100M = { car: 1.2, pt: 0.6 };
export const roadExtra = (startM, mode = 'car') => (Number.isFinite(startM) && startM > ROAD_FROM_M ? ((startM - ROAD_FROM_M) / 100) * (ROAD_MIN_PER_100M[mode] ?? 0) : 0);
/** Minutes rounded to 5, like anreise.js travelMin. */
export const round5 = (m) => Math.max(5, Math.round(m / 5) * 5);

/* ---------- 2a: at your pace ---------- */

/** Ski tours of the last seasons that tell us a pace: at least 300 m climbed and at least an hour moving. */
export const PACE_MIN_HM = 300;
export const PACE_MIN_MIN = 60;
export const PACE_TOURS = 8;
export const PACE_NEED = 2;

/**
 * Your pace from your last ski tours: minutes moving (up and down) per 100 m climbed, the middle of the last eight.
 * → { minPer100, n } or null with fewer than two tours. Reads trip.ski.hm (or plan.hm), trip.ski.activeMin.
 */
export function paceOf(skiTrips = []) {
  const rows = skiTrips
    .map((t) => ({ day: String(t?.startDate ?? ''), hm: Number(t?.ski?.hm) || Number(t?.ski?.plan?.hm) || 0, min: Number(t?.ski?.activeMin) || 0 }))
    .filter((x) => x.hm >= PACE_MIN_HM && x.min >= PACE_MIN_MIN)
    .sort((a, b) => b.day.localeCompare(a.day))
    .slice(0, PACE_TOURS)
    .map((x) => (x.min / x.hm) * 100)
    .sort((a, b) => a - b);
  if (rows.length < PACE_NEED) return null;
  const mid = rows.length >> 1;
  const m = rows.length % 2 ? rows[mid] : (rows[mid - 1] + rows[mid]) / 2;
  return { minPer100: Math.round(m * 10) / 10, n: rows.length };
}

/** The time moving, up and down, of a route at your pace (minutes, rounded to 5), or null without a pace. */
export const myMinOf = (r, pace) => (pace && r?.hm > 0 ? round5((r.hm / 100) * pace.minPer100) : null);

/* ---------- 3a: your numbers ---------- */

/**
 * Your numbers of the last days, from the form (lib/form-data.js formOf) and the day table: { score (0–100) or null, hours moving in the
 * last seven days, daysSince: days since the last session of 30 minutes or more, or null }. No word about what to do with them.
 */
export function bodyOf({ ready = null, table = null, today }) {
  const day = (d, n) => {
    const x = new Date(`${d}T12:00:00Z`);
    x.setUTCDate(x.getUTCDate() + n);
    return x.toISOString().slice(0, 10);
  };
  const from = day(today, -6);
  let sec = 0;
  let last = null;
  for (const [d, row] of table ?? []) {
    for (const a of row?.acts ?? []) {
      const s = Number(a?.movingS);
      if (!(s > 0)) continue;
      if (d >= from && d <= today) sec += s;
      if (s >= 1800 && d <= today && (!last || d > last)) last = d;
    }
  }
  const days = last ? Math.round((Date.parse(`${today}T12:00:00Z`) - Date.parse(`${last}T12:00:00Z`)) / 864e5) : null;
  const score = Number.isFinite(ready?.score) ? Math.round(ready.score) : null;
  if (score == null && sec === 0 && days == null) return null;
  return { score, hours: Math.round((sec / 3600) * 10) / 10, daysSince: days };
}

/* ---------- 4a: on the mountain ---------- */

const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
/** The bearing in degrees (0 = north, clockwise) from point a to point b, each [lat, lon]. */
export function bearing(a, b) {
  const dy = b[0] - a[0];
  const dx = (b[1] - a[1]) * Math.cos(((a[0] + b[0]) / 2) * (Math.PI / 180));
  return ((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360;
}
/** The compass direction of a bearing: 'N', 'NE' … 'NW'. */
export const compass = (deg) => DIRS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];

/**
 * The direction of the climb: from the start to the peak, and of the last third of the line (the way to the summit). It is the direction the
 * route runs, not the exposure of the slope: the steepness and the aspect of a slope stay with the swisstopo map. → { climb, summit } or null.
 */
export function directionsOf(r) {
  const line = r?.line ?? [];
  if (line.length < 2) return null;
  const a = line[0];
  const b = line[line.length - 1];
  if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 0.0005) return null;
  const k = Math.max(0, Math.floor(line.length * (2 / 3)) - 1);
  return { climb: compass(bearing(a, b)), summit: compass(bearing(line[k], b)) };
}

/** Where the freezing level stands against the route: 'above' (over the peak), 'between' (between the start and the peak), 'below' (under the start). A fact, no rating. */
export function freezeAgainst(r, freezeM) {
  if (!Number.isFinite(freezeM)) return null;
  if (freezeM >= r.alt) return 'above';
  if (freezeM <= r.startM) return 'below';
  return 'between';
}
