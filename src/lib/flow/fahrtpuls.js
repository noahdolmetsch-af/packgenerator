/**
 * «Garmin gegen Fitbit» auf der Seite der Fahrt (Noah 27.11.2026 «1a 2a 3a 4a», Ergänzung «unterschiede was die herzfrequenzaufzeichnung angeht spannend zu
 * sehen»): when the same session was recorded twice, once by a Garmin device (Strava) and once by the Fitbit, a quiet line under the values of the ride
 * shows the two side by side: mean pulse, length and start of the watch. The pairing is the one rule of the app (dieselbe.js coveredBy, Garmin wins),
 * so the Garmin values stay the ones that count everywhere; this only looks. Pure; tests/fahrtpuls.test.js.
 * act: the Strava row (day, time, device, hrAvg, movingS, elapsedS, type); row: the healthDays row of that day ({ date, exercises }) or null.
 */
import { coveredBy, joinPieces, isWalk, ownPieces } from './dieselbe.js';

const toMin = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm ?? ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const bpm = (v) => (Number.isFinite(Number(v)) && Number(v) > 30 ? Math.round(Number(v)) : null);
export const isGarmin = (a) => /garmin/i.test(String(a?.device ?? ''));

/**
 * The recording of the watch that is compared with this Garmin ride: the watch's OWN workout of the session (the longest piece), not the ride that Google Health
 * holds again as a workout (dieselbe.js mirrorsStrava); only when nothing else exists the mirrored row. null without a Garmin ride or a workout of the same session.
 */
export function compareWatch(act, row) {
  if (!act || !isGarmin(act) || !row || !Array.isArray(row.exercises)) return null;
  const same = joinPieces(row.exercises).filter((ex) => !isWalk(ex) && coveredBy(act.day, ex, [act]) != null);
  let best = null;
  for (const ex of ownPieces(same, act)) if (!best || Number(ex.min) > Number(best.min)) best = ex; // the longest piece of the session
  return best;
}

/**
 * The watch's recording of the same ride, or null (the ride is not from a Garmin, the watch has no workout of it, nothing to compare).
 * → { garmin: bpm|null, fitbit: bpm|null, diff (fitbit − garmin)|null, startDiff (minutes, + = the watch started later)|null, minDiff (minutes, − = the watch recorded less)|null, name }
 */
export function rideCompare(act, row) {
  const best = compareWatch(act, row);
  if (!best) return null;
  const garmin = bpm(act.hrAvg);
  const fitbit = bpm(best.hr);
  const a = toMin(act.time);
  const f = toMin(best.start);
  const startDiff = a != null && f != null ? f - a : null;
  const dur = Math.round((Number(act.elapsedS) || Number(act.movingS) || 0) / 60);
  const minDiff = dur > 0 && Number(best.min) > 0 ? Math.round(best.min) - dur : null;
  if (garmin == null && fitbit == null && startDiff == null && minDiff == null) return null;
  return { garmin, fitbit, diff: garmin != null && fitbit != null ? fitbit - garmin : null, startDiff, minDiff, name: String(best.name ?? '') };
}

/**
 * The minutes (after the start of the ride) in which the recorder of the ride ran: the stretches of its pulse curve between the holes (a stop of the timer leaves a hole,
 * api/strava.js pausesOf). Holes are the same as in pulsquelle.js checkCurve (longer than 1.5 minutes and three steps). → [[from, to]…], [] for a curve that is too short.
 */
export function runsOf(curve) {
  const pts = (Array.isArray(curve) ? curve : []).filter((p) => Array.isArray(p) && Number.isFinite(p[0]));
  if (pts.length < 8) return [];
  const diffs = pts.slice(1).map((p, i) => p[0] - pts[i][0]).sort((a, b) => a - b);
  const step = diffs[Math.floor(diffs.length / 2)] || 0;
  const hole = Math.max(1.5, step * 3);
  const runs = [];
  let from = pts[0][0];
  for (let i = 1; i < pts.length; i++) {
    if (pts[i][0] - pts[i - 1][0] > hole) {
      runs.push([from, pts[i - 1][0]]);
      from = pts[i][0];
    }
  }
  runs.push([from, pts.at(-1)[0]]);
  return runs;
}

/**
 * «Nur die Zeit der Fahrt» (Noah «2a» 29.12.2026): the mean pulse of the watch only for the minutes in which the ride's recorder ran AND the watch recorded
 * (the minutes before the start, the stop and the recovery after the end do not count).
 * watch: { curve: [[minute after the watch's start, bpm]…], endMin?, tailS? }; offsetMin: how many minutes the watch started after the ride (negative: before);
 * runs: runsOf(the ride's curve). → { avg, covered (minutes of the ride's running time the watch has), of (minutes the ride's recorder ran) } or null (no overlap).
 */
export function sameTimeAvg(watch, offsetMin, runs) {
  const pts = (Array.isArray(watch?.curve) ? watch.curve : []).filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]) && (!(watch?.endMin > 0) || p[0] <= watch.endMin));
  if (pts.length < 4 || !runs?.length || !Number.isFinite(offsetMin)) return null;
  const diffs = pts.slice(1).map((p, i) => p[0] - pts[i][0]).sort((a, b) => a - b);
  const step = diffs[Math.floor(diffs.length / 2)] || 0.4;
  const inside = pts.filter((p) => runs.some(([a, b]) => p[0] + offsetMin >= a && p[0] + offsetMin <= b));
  if (inside.length < 4) return null;
  const sum = inside.reduce((s, p) => s + p[1], 0);
  const of = runs.reduce((s, [a, b]) => s + (b - a), 0);
  return { avg: Math.round(sum / inside.length), covered: Math.min(Math.round(inside.length * step), Math.round(of)), of: Math.round(of) };
}
