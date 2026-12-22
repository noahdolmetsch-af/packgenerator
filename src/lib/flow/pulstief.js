/**
 * The low point of a meditation's pulse as the pages show and count it (Noah «1b» 21.12.2026, «tiefster Puls intelligenter»): the QUIET low point
 * (`low2`: the lowest average over 2 minutes, flow/medpuls.js lowCalmOf), else the single lowest stretch of the watch (`low`, rows without a curve).
 * Kept apart from medpuls.js so that small libraries can read it without loading the whole pulse code.
 */
export const tiefOf = (r) => r?.low2 ?? r?.low ?? null;
/** The minute (counted from the start of the session) of tiefOf. */
export const tiefAtOf = (r) => (r?.low2 != null ? r.low2At : r?.lowAt) ?? null;

/** The minute at which a curve starts counting as «in the session» (the curve starts 10 minutes before the start, flow/medpuls.js LEAD_MIN). */
const LEAD = 10;
/** Beats above the quiet low point that still count as «near» it, and the longest stretch one point may stand for (minutes). */
export const NEAR_BEATS = 3;
const MAX_GAP = 1;

/**
 * «Zeit im Tief» (Noah «4a» 21.12.2026): the minutes of the session in which the pulse stayed near the quiet low point (at most NEAR_BEATS above it), in half
 * minutes, from the curve of the row. null without a curve or low point. A point stands for the time to the next one (at most MAX_GAP).
 */
export function zeitImTief(r) {
  const low = tiefOf(r);
  if (low == null || !Array.isArray(r?.curve)) return null;
  const end = r.endMin ?? Infinity;
  const pts = r.curve.filter((p) => Array.isArray(p) && p[1] > 0 && p[0] >= LEAD && p[0] <= end);
  if (pts.length < 3) return null;
  let min = 0;
  for (let i = 0; i < pts.length; i++) {
    if (pts[i][1] > low + NEAR_BEATS) continue;
    const next = pts[i + 1] ? pts[i + 1][0] : Math.min(end, pts[i][0] + MAX_GAP);
    min += Math.min(MAX_GAP, Math.max(0, next - pts[i][0]));
  }
  return Math.round(min * 2) / 2;
}
