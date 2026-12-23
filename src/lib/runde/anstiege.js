/**
 * «Anstiege» of a round from home (Noah 23.12.2026 «c Beides nacheinander», Gravel step b): the round has the heights of the router in its
 * line ([lat, lon, ele]); they are cut into one height every 100 m, as a suggested tour has them, and the rule of the tour suggestions
 * (vorschlaege/anstiege.js, the same as the plan view) finds the climbs. Nothing is asked, nothing is stored. Pure; tests in tests/runde-anstiege.test.js.
 */
import { anstiegeOfTour, summaryOf } from '../vorschlaege/anstiege.js';

const STEP_M = 100;
const R = 6371000;
const rad = (d) => (d * Math.PI) / 180;
function metres(a, b) {
  const dLat = rad(b[0] - a[0]);
  const dLon = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** The heights of a line [[lat, lon, ele?]] every 100 m, { km, ele } (ele in metres, rounded), or null when the line has no heights. */
export function profileOfLine(line = []) {
  const pts = line.filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
  if (pts.length < 2 || pts.filter((p) => Number.isFinite(p[2])).length < pts.length * 0.9) return null;
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + metres(pts[i - 1], pts[i]));
  const total = cum[cum.length - 1];
  if (!(total >= 1000)) return null;
  const ele = [];
  let j = 0;
  for (let d = 0; d <= total; d += STEP_M) {
    while (j < cum.length - 2 && cum[j + 1] < d) j++;
    const span = cum[j + 1] - cum[j];
    const f = span > 0 ? (d - cum[j]) / span : 0;
    const a = Number.isFinite(pts[j][2]) ? pts[j][2] : pts[j + 1][2];
    const b = Number.isFinite(pts[j + 1][2]) ? pts[j + 1][2] : a;
    ele.push(Math.round(a + (b - a) * f));
  }
  return { km: (ele.length - 1) / 10, ele };
}

/** The climbs of a round and the one line over them: { list, sum } with `sum` { n, gain, longestKm, steepestMax } or null when there is none. */
export function climbsOfRound(round) {
  const p = profileOfLine(round?.line);
  if (!p) return { list: [], sum: null };
  const list = anstiegeOfTour({ km: p.km, ele: p.ele });
  return { list, sum: summaryOf(list) };
}
