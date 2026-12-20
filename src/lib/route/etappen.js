/**
 * «Etappen planen» (Noah «1-5a» 18.12.2026, `docs/decisions/etappen-karte-schlafen.md`): where a day should end on a tour of several days.
 * The days are shared out by effort, not by km: the riding time of a day is its km at your pace plus its climbing at your climbing rate,
 * the same two numbers the riding time of the route card uses (route.js SPEED_KMH / CLIMB_MH, or your own pace). So a day with a big
 * climb gets fewer km. Nothing is stored here: the window shows the plan and «Übernehmen» writes it as trip.stages (stages.js).
 * Pure functions, tested in tests/etappen.test.js.
 */
import { SPEED_KMH, CLIMB_MH, distKm } from '../route.js';
import { gainBetween } from '../stages.js';

/** The most days the window offers (a tour of more days is planned by hand with «Einteilen»). */
export const MAX_DAYS = 14;
const r1 = (v) => Math.round(v * 10) / 10;

/** Riding hours between two km of the route: km at the pace plus climbing at the climbing rate. */
export function hoursBetween(route, fromKm, toKm, pace = null) {
  const kmh = pace?.kmh || SPEED_KMH;
  const climbMh = pace?.climbMh || CLIMB_MH;
  const gain = gainBetween(route, fromKm, toKm) ?? 0;
  return (toKm - fromKm) / kmh + gain / climbMh;
}

/**
 * The climbing made up to a km: a function km → metres, from the profile (the same way the app counts climbing, route.js `climb`) and scaled
 * to the climbing of the route; a straight share of it without a profile. (A profile has fewer points than the half-km steps of suggestCuts,
 * so the climbing is summed along the profile once instead of asked for every step.)
 */
function gainCurve(route) {
  const total = route?.km;
  const gain = route?.gainM;
  const prof = Array.isArray(route?.profile) ? route.profile : [];
  const straight = (km) => (gain && total ? (gain * Math.min(km, total)) / total : 0);
  if (!gain || prof.length < 2) return straight;
  const end = prof.at(-1)[0] || 1;
  const pts = [[0, 0]];
  let ref = null;
  let sum = 0;
  for (const [pk, ele] of prof) {
    if (ele == null) continue;
    if (ref == null) ref = ele;
    const d = ele - ref;
    if (d >= 3) (sum += d), (ref = ele);
    else if (d <= -3) ref = ele;
    pts.push([(pk / end) * total, sum]);
  }
  if (!sum) return straight;
  return (km) => {
    let i = 1;
    while (i < pts.length - 1 && pts[i][0] < km) i++;
    const [k0, g0] = pts[i - 1];
    const [k1, g1] = pts[i];
    const f = k1 > k0 ? Math.min(1, Math.max(0, (km - k0) / (k1 - k0))) : 1;
    return ((g0 + (g1 - g0) * f) * gain) / sum;
  };
}

/**
 * Where each day but the last ends (km from the start), shared out so that every day takes about the same riding time.
 * [] for one day or without a route. The cuts rise and lie inside the route.
 */
export function suggestCuts(route, days, pace = null) {
  const total = route?.km;
  const n = Math.min(MAX_DAYS, Math.floor(Number(days)) || 1);
  if (!(total > 0) || n < 2) return [];
  // the effort up to a km, sampled about every half km (at least 40 steps, at most 600): km at the pace plus the climbing so far at the climbing rate
  const steps = Math.min(600, Math.max(40, Math.ceil(total * 2)));
  const at = (i) => (total * i) / steps;
  const kmh = pace?.kmh || SPEED_KMH;
  const climbMh = pace?.climbMh || CLIMB_MH;
  const gainTo = gainCurve(route);
  const eff = Array.from({ length: steps + 1 }, (_, i) => at(i) / kmh + gainTo(at(i)) / climbMh);
  const sum = eff[steps];
  const out = [];
  let prev = 0;
  for (let d = 1; d < n; d++) {
    const want = (sum * d) / n;
    let i = 1;
    while (i < steps && eff[i] < want) i++;
    const span = eff[i] - eff[i - 1];
    const km = span > 0 ? at(i - 1) + ((want - eff[i - 1]) / span) * (at(i) - at(i - 1)) : at(i);
    const cut = Math.min(r1(total - 0.1 * (n - d)), Math.max(r1(prev + 0.1), r1(km)));
    out.push(cut);
    prev = cut;
  }
  return out;
}

/** Stops (food, water, photos) on top of the riding time of a day: the same standard as the race plan (race/strategy.js `pausePct`). */
export const PAUSE_PCT = 25;

/**
 * About when a day ends: the start (minutes after midnight) plus the riding hours plus the stops. `null` without a start or hours.
 * Past midnight the minutes pass 1440 (the caller shows the clock time with `clockOf`).
 */
export function arriveMin(startMin, hours, pausePct = PAUSE_PCT) {
  if (!Number.isFinite(startMin) || !Number.isFinite(hours)) return null;
  return Math.round(startMin + hours * 60 * (1 + Math.max(0, pausePct) / 100));
}

/** «08:30» → 510 (minutes after midnight); `null` for anything else. */
export function minOf(hhmm) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm ?? '').trim());
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

/** 915 → «15:15» (the clock time; the day after midnight wraps round). */
export function clockOf(min) {
  const v = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
}

/** The days of a plan: [{ day, fromKm, toKm, km, gainM, hours }] (hours unrounded; `null` for climbing without a profile). */
export function dayFacts(route, cuts = [], pace = null) {
  const total = route?.km;
  if (!(total > 0)) return [];
  const ends = [...cuts, total];
  let from = 0;
  return ends.map((to, day) => {
    const row = { day, fromKm: from, toKm: to, km: r1(to - from), gainM: gainBetween(route, from, to), hours: hoursBetween(route, from, to, pace) };
    from = to;
    return row;
  });
}

/** The line of one day: the points of the route line between two km (the line is thinned; its own length is scaled to the route's km). */
export function sliceLine(line = [], totalKm, fromKm, toKm) {
  if (!Array.isArray(line) || line.length < 2 || !(totalKm > 0)) return [];
  const cum = [0];
  for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + distKm({ lat: line[i - 1][0], lon: line[i - 1][1] }, { lat: line[i][0], lon: line[i][1] }));
  const scale = cum.at(-1) > 0 ? totalKm / cum.at(-1) : 1;
  const pointAt = (km) => {
    const want = km / scale;
    let i = 1;
    while (i < cum.length - 1 && cum[i] < want) i++;
    const span = cum[i] - cum[i - 1];
    const f = span > 0 ? Math.min(1, Math.max(0, (want - cum[i - 1]) / span)) : 0;
    return [line[i - 1][0] + (line[i][0] - line[i - 1][0]) * f, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * f];
  };
  const out = [pointAt(fromKm)];
  for (let i = 0; i < line.length; i++) if (cum[i] * scale > fromKm && cum[i] * scale < toKm) out.push(line[i]);
  out.push(pointAt(toKm));
  return out;
}

/** The days of the route as map lines: [{ id, pts, n }], n = the day (the map colours each day). */
export function dayLines(route, cuts = []) {
  const total = route?.km;
  if (!(total > 0)) return [];
  const ends = [...cuts, total];
  let from = 0;
  return ends.map((to, i) => {
    const pts = sliceLine(route.line, total, from, to);
    from = to;
    return { id: `day-${i + 1}`, pts, n: i + 1 };
  });
}
