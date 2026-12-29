/**
 * «Eine Pulsquelle pro Training» (Noah 08.12.2026 «Genau. Eine Quelle pro Training jetzt»; on top of the rule of 27.11.2026 «Strava/Garmin gewinnt gegen Fitbit»,
 * dieselbe.js coveredBy): when the same session was recorded twice, ONE source gives the whole pulse (curve, zones, numbers), never a mix of both.
 *   1. The Strava activity (Garmin Edge with the chest strap, Zwift …) when it has a pulse that makes sense.
 *   2. Else the watch (Fitbit) of the same session, when its pulse makes sense.
 *   3. Else what there is (the Strava pulse stays; nothing is invented).
 * «Makes sense» (checkCurve / checkHist): enough points, no long gaps, no flat line (a stuck sensor), no values far above the zones (a spike of the strap).
 * Under the curve one small line says where the pulse comes from (sourceLabel). Observation only: nothing is rated or changed, nothing is saved.
 * Pure; tests/pulsquelle.test.js. curve: [[minute, bpm], …]; hist (Strava): { bpm: seconds }.
 */
import { sameSession, joinPieces, isWalk, ownPieces } from './dieselbe.js';

/** How far above the start of zone 5 a value may lie and still be a pulse (a strap that jumps to 220 is a reading error). */
export const CEILING_PLUS = 15;
/** The share of the points above the ceiling (or below LOW_BPM) that makes a curve unusable. */
export const BAD_SHARE = 0.03;
/** A pulse below this is a dropout of the sensor, not a person. */
export const LOW_BPM = 40;
/** Fewer points than this are no curve (a few samples at the start only). */
export const MIN_POINTS = 8;
/** Longer gaps than this many minutes (and more than three times the usual step) count as holes; holes over this share of the time make the curve unusable. */
export const GAP_MIN = 1.5;
export const GAP_SHARE = 0.2;
/** A curve that stays within this many beats for at least FLAT_MIN minutes is flat (no heart does that). */
export const FLAT_BEATS = 3;
export const FLAT_MIN = 5;

/** The highest value that is still believed: the start of zone 5 plus CEILING_PLUS (bounds: the four zone bounds), or 190 without zones. */
export const ceilingOf = (bounds) => (Array.isArray(bounds) && Number.isFinite(bounds[3]) ? bounds[3] + CEILING_PLUS : 190);

/**
 * Does this curve make sense? → { ok, why } with why: 'none' | 'few' | 'gaps' | 'flat' | 'high' | 'low' | null.
 * endMin: the minute the workout ended (the points after it are the recovery and are not checked).
 * pauseMin: the minutes the recorder stood still on purpose (Strava `pauses.secs`, the Garmin timer stopped at a coffee stop): a hole of that length is no sensor dropout
 * and is taken out of the holes and of the length (29.12.2026, Noah «1a»: a ride with a 20-minute stop counted as «holes» and lost its chest strap).
 */
export function checkCurve(curve, { ceiling = 190, endMin = null, pauseMin = 0 } = {}) {
  const pts = (Array.isArray(curve) ? curve : []).filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]) && (!(endMin > 0) || p[0] <= endMin));
  if (!pts.length) return { ok: false, why: 'none' };
  if (pts.length < MIN_POINTS) return { ok: false, why: 'few' };
  const dur = pts.at(-1)[0] - pts[0][0];
  const diffs = pts.slice(1).map((p, i) => p[0] - pts[i][0]).sort((a, b) => a - b);
  const step = diffs[Math.floor(diffs.length / 2)] || 0;
  const holes = diffs.filter((d) => d > Math.max(GAP_MIN, step * 3)).reduce((s, d) => s + d, 0);
  const credit = Math.min(holes, Math.max(0, Number(pauseMin) || 0));
  if (dur - credit > 0 && (holes - credit) / (dur - credit) > GAP_SHARE) return { ok: false, why: 'gaps' };
  const bpm = pts.map((p) => p[1]);
  if (bpm.filter((b) => b > ceiling).length / bpm.length >= BAD_SHARE) return { ok: false, why: 'high' };
  if (bpm.filter((b) => b < LOW_BPM).length / bpm.length >= BAD_SHARE) return { ok: false, why: 'low' };
  if (dur >= FLAT_MIN && Math.max(...bpm) - Math.min(...bpm) <= FLAT_BEATS) return { ok: false, why: 'flat' };
  return { ok: true, why: null };
}

/** The minutes a Strava activity stood still on purpose (its breaks of a minute and more, api/strava.js pausesOf), or 0. */
export const pauseMinOf = (act) => (Number(act?.pauses?.secs) > 0 ? Number(act.pauses.secs) / 60 : 0);

/** The same check for what only the seconds per pulse value are known (a Strava activity without its curve): too many seconds far above or below. → { ok, why } */
export function checkHist(hist, { ceiling = 190 } = {}) {
  const e = Object.entries(hist ?? {}).map(([b, s]) => [Number(b), Number(s)]).filter(([b, s]) => Number.isFinite(b) && s > 0);
  const total = e.reduce((s, [, x]) => s + x, 0);
  if (!total) return { ok: false, why: 'none' };
  if (e.filter(([b]) => b > ceiling).reduce((s, [, x]) => s + x, 0) / total >= BAD_SHARE) return { ok: false, why: 'high' };
  if (e.filter(([b]) => b < LOW_BPM).reduce((s, [, x]) => s + x, 0) / total >= BAD_SHARE) return { ok: false, why: 'low' };
  return { ok: true, why: null };
}

/** The Strava activity's pulse says where it comes from: a Garmin Edge has no sensor of its own, so its pulse is the strap («Brustgurt»); other Garmin devices «Garmin»; else «Strava». */
export function stravaKind(act) {
  const d = String(act?.device ?? '');
  if (/edge/i.test(d)) return 'strap';
  if (/garmin/i.test(d)) return 'garmin';
  return 'strava';
}

/**
 * The watch's workout of the same session as this Strava activity (the longest piece), or null.
 * row: the healthDays row of that day ({ date, exercises }).
 */
export function pairedWatch(act, row) {
  if (!act || !row || !Array.isArray(row.exercises)) return null;
  let best = null;
  // the watch's own recording, not the Strava ride that Google Health holds as a workout too (dieselbe.js mirrorsStrava)
  const same = joinPieces(row.exercises).filter((e) => !isWalk(e) && e.min > 0 && sameSession(row.date, e, act));
  for (const e of ownPieces(same, act)) {
    if (!best || Number(e.min) > Number(best.min)) best = e;
  }
  return best;
}

const clockMin = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm ?? ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
/** How far (minutes) the end of the watch's workout may lie from the end of the ride and still count as «the end of the ride» (for the pulse drop after it). */
export const END_NEAR_MIN = 10;
/**
 * Did the watch's workout end about when the ride ended? Only then the drop of the pulse after the workout is the recovery after THIS ride; a workout that ended in the
 * middle of a stop of the ride (a watch workout that ended during a coffee stop while the ride went on for another quarter of an hour) says nothing about it. Unknown times: yes (nothing to judge).
 */
export function endsWithRide(act, w) {
  const a0 = clockMin(act?.time);
  const dur = Math.round((Number(act?.elapsedS) || Number(act?.movingS) || 0) / 60);
  const w0 = clockMin(w?.start);
  if (a0 == null || !(dur > 0) || w0 == null) return true;
  const wEnd = clockMin(w?.end) ?? w0 + Math.round(Number(w?.min) || 0);
  return Math.abs(wEnd - (a0 + dur)) <= END_NEAR_MIN;
}

/**
 * Which source gives the pulse of a Strava activity: 'strava' (its own pulse makes sense, or nothing better exists) or 'watch' (it has none or an unusable one,
 * and the watch of the same session has a usable curve). own: { ok, why } of the Strava pulse (checkCurve or checkHist), null without a pulse;
 * watch: { ok, why } of the watch's curve, null when there is no watch workout or its curve is not here (yet).
 * → { source: 'strava'|'watch', fell: false|'none'|'gaps'|… (why Strava was left) }
 */
export function chooseSource(own, watch) {
  if (own?.ok) return { source: 'strava', fell: false };
  if (watch?.ok) return { source: 'watch', fell: own ? (own.why ?? 'none') : 'none' };
  return { source: 'strava', fell: false };
}
