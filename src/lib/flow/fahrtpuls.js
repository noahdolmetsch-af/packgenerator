/**
 * «Garmin gegen Fitbit» auf der Seite der Fahrt (Noah 27.11.2026 «1a 2a 3a 4a», Ergänzung «unterschiede was die herzfrequenzaufzeichnung angeht spannend zu
 * sehen»): when the same session was recorded twice, once by a Garmin device (Strava) and once by the Fitbit, a quiet line under the values of the ride
 * shows the two side by side: mean pulse, length and start of the watch. The pairing is the one rule of the app (dieselbe.js coveredBy, Garmin wins),
 * so the Garmin values stay the ones that count everywhere; this only looks. Pure; tests/fahrtpuls.test.js.
 * act: the Strava row (day, time, device, hrAvg, movingS, elapsedS, type); row: the healthDays row of that day ({ date, exercises }) or null.
 */
import { coveredBy, joinPieces, isWalk, tooLong } from './dieselbe.js';
import { saneExercises } from './healthfeel.js';

const toMin = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm ?? ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
const bpm = (v) => (Number.isFinite(Number(v)) && Number(v) > 30 ? Math.round(Number(v)) : null);
export const isGarmin = (a) => /garmin/i.test(String(a?.device ?? ''));

/**
 * The watch's recording of the same ride, or null (the ride is not from a Garmin, the watch has no workout of it, nothing to compare).
 * → { garmin: bpm|null, fitbit: bpm|null, diff (fitbit − garmin)|null, startDiff (minutes, + = the watch started later)|null, minDiff (minutes, − = the watch recorded less)|null, name }
 */
export function rideCompare(act, row) {
  if (!act || !isGarmin(act) || !row || !Array.isArray(row.exercises)) return null;
  let best = null;
  for (const ex of joinPieces(row.exercises)) {
    if (isWalk(ex) || coveredBy(act.day, ex, [act]) == null) continue;
    if (!best || Number(ex.min) > Number(best.min)) best = ex; // the longest piece of the session
  }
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
 * «Puls von der Fitbit» (Noah 07.12.2026 «ja»: a Zwift ride without a chest strap, the Fitbit recorded the same session as «Spinning»): a ride
 * without its own pulse borrows the pulse of the watch's recording of the same session, for the page of the ride only (looking, nothing is written).
 * The pairing is the one rule of the app (dieselbe.js coveredBy): among the activities of the day the workout must belong to this one.
 * act: the Strava row; row: the healthDays row of that day; acts: the activities of that day (act included); value: the setting training.healthfeel.
 * → the joined workout of the watch ({ type, name, start, end, min, hr, … }, the longest when several fit) or null (the ride has its own pulse,
 * the watch has no workout of it, or the workout is a walk, too long to be real, or belongs to another activity).
 */
export function watchStandIn(act, row, acts = [], value = null) {
  if (!act?.day || act.hrAvg != null || !row || !Array.isArray(row.exercises)) return null;
  if (row.date && row.date !== act.day) return null;
  const list = acts?.length ? acts : [act];
  let best = null;
  for (const ex of joinPieces(saneExercises(act.day, row.exercises, value))) {
    if (!ex || isWalk(ex) || tooLong(ex)) continue;
    if (coveredBy(act.day, ex, list)?.id !== act.id) continue;
    if (!best || Number(ex.min) > Number(best.min)) best = ex;
  }
  return best;
}
