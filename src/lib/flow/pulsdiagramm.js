/**
 * Pure parts of the pulse chart (Noah 08.12.2026 «Diagramm antippbar», «Erholung am Ende», «Höchstpuls markiert», «Zonenzeile färbt», «Letztes Mal»):
 * the curve [[minute, bpm], …] of a workout, where `endMin` is the minute the workout ended (the points after it are the recovery, only when the
 * watch kept measuring). Nothing is rated; the numbers are the watch's. tests/pulsdiagramm.test.js.
 */
import { zoneOf } from '../training.js';

/** The points of the workout itself (the recovery after `endMin` cut off). Without `endMin` the curve as it is. */
export const untilEnd = (curve, endMin = null) => (Array.isArray(curve) ? (endMin > 0 ? curve.filter((p) => p[0] <= endMin) : curve) : []);

/** The highest point of the workout: [minute, bpm] or null. The first one when several are equal. */
export function peakOf(curve, endMin = null) {
  let best = null;
  for (const p of untilEnd(curve, endMin)) if (!best || p[1] > best[1]) best = p;
  return best;
}

/** The lowest point between two minutes of the curve (the stretch of the session itself): [minute, bpm] or null. The first one when several are equal. */
export function lowOf(curve, fromMin = 0, toMin = null) {
  let best = null;
  for (const p of Array.isArray(curve) ? curve : []) {
    if (p[0] < fromMin || (toMin > 0 && p[0] > toMin)) continue;
    if (!best || p[1] < best[1]) best = p;
  }
  return best;
}

const near = (curve, m) => curve.reduce((b, p) => (Math.abs(p[0] - m) < Math.abs(b[0] - m) ? p : b));

/**
 * The pulse drop after the end: { e: pulse at the end, rows: [{ k: minutes after the end, b: pulse then, d: b − e }] } for 1 and 2 minutes after,
 * only those the curve really reaches (a point within 45 seconds of the moment). null when the watch measured nothing after the end.
 */
export function recoveryOf(curve, endMin) {
  if (!Array.isArray(curve) || !(endMin > 0)) return null;
  const inside = untilEnd(curve, endMin);
  if (!inside.length) return null;
  const e = inside.at(-1)[1];
  const after = curve.filter((p) => p[0] > endMin);
  if (!after.length) return null;
  const rows = [];
  for (const k of [1, 2]) {
    const p = near(after, endMin + k);
    if (Math.abs(p[0] - (endMin + k)) <= 0.75) rows.push({ k, b: p[1], d: p[1] - e });
  }
  return rows.length ? { e, rows } : null;
}

/** The stretches of the workout in one zone (1–5): arrays of consecutive points, for colouring them in the chart. */
export function zoneRuns(curve, bounds, zone, endMin = null) {
  const runs = [];
  let cur = null;
  for (const p of untilEnd(curve, endMin)) {
    if (zoneOf(p[1], bounds) === zone - 1) {
      (cur ??= []).push(p);
    } else if (cur) {
      runs.push(cur);
      cur = null;
    }
  }
  if (cur) runs.push(cur);
  return runs.filter((r) => r.length > 0);
}

/** The value of a curve at a minute: the nearest point when it is within `tol` minutes, else null. */
export function valueAt(curve, m, tol = 1) {
  if (!Array.isArray(curve) || !curve.length) return null;
  const p = near(curve, m);
  return Math.abs(p[0] - m) <= tol ? p[1] : null;
}

/** A hole in the pulse longer than this is a pause (the watch wrote no points), not a line to draw across (Noah «alle lösen» 02.01.2027, R10). */
export const PAUSE_MIN = 4;

/**
 * The pauses of a curve: the stretches between two points that are further apart than `gap` minutes (and at least 4 times the usual step).
 * → [{ from, to, min }] with the minute the last point before and the first point after stand at. The pulse line is cut there and the
 * page draws the stretch grey, so a 22-minute stop is not shown as a straight line of pulse.
 */
export function pausesOf(curve, gap = PAUSE_MIN) {
  const pts = Array.isArray(curve) ? curve : [];
  if (pts.length < 3) return [];
  const steps = [];
  for (let i = 1; i < pts.length; i++) steps.push(pts[i][0] - pts[i - 1][0]);
  const sorted = [...steps].sort((a, b) => a - b);
  const usual = sorted[sorted.length >> 1] || 0;
  const limit = Math.max(gap, usual * 4);
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    const d = pts[i][0] - pts[i - 1][0];
    if (d > limit) out.push({ from: pts[i - 1][0], to: pts[i][0], min: Math.round(d) });
  }
  return out;
}

/** The curve as separate stretches, cut at its pauses: [[points…], …]. */
export function stretchesOf(curve, gap = PAUSE_MIN) {
  const pts = Array.isArray(curve) ? curve : [];
  const cuts = pausesOf(pts, gap);
  if (!cuts.length) return pts.length ? [pts] : [];
  const out = [];
  let cur = [];
  for (let i = 0; i < pts.length; i++) {
    if (i > 0 && cuts.some((c) => c.to === pts[i][0] && c.from === pts[i - 1][0])) {
      out.push(cur);
      cur = [];
    }
    cur.push(pts[i]);
  }
  if (cur.length) out.push(cur);
  return out;
}
