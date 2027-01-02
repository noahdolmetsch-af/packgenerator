/**
 * «Eine Fahrt = ein Eintrag» (Noah 27.11.2026, Thread «Wie war's? nach Fitbit-Aktivität reparieren»): the watch (Fitbit) recognises
 * workouts by itself, and the same ride may also come from Garmin via Strava. One rule says when both are the SAME session, so no card,
 * suggestion or sum counts it twice. Until now three places had three rules (20 minutes after the start, overlap ±30 minutes, one tick a day).
 *
 * Rule (Noah «a» 27.11.2026: Strava/Garmin wins, Fitbit stays a second measurement):
 *   • same day;
 *   • the time of the Fitbit workout lies inside the Strava activity (the watch started late or ended early), or – with the same sport
 *     (a sport the app cannot sort, like Tennis, counts as one sport of its own) – within NEAR_MIN minutes of it; without a time on either side the same length (within 10 %) counts;
 *   • the sport fits: the same family (ride, run, walk), or one of them is «other» (Fitbit says Sport, Aerobic workout …).
 * A Fitbit workout that the watch cut into pieces (same sport, a gap of 15 minutes at most) is one workout (joinPieces).
 * «Walk» on the watch is not a workout for the app (WALK_OFF, Noah «a» 27.11.2026: «ich habe noch nie einen Spaziergang geloggt»).
 * Pure; tests/dieselbe.test.js.
 */

/** How far outside the Strava activity a workout of the same sport still counts as the same, in minutes. */
export const NEAR_MIN = 30;
/** A gap up to this many minutes between two pieces of the same sport makes them one workout. */
export const PIECE_GAP = 15;
/**
 * A recording of the watch longer than this many minutes is no workout (Noah 30.11.2026 «1a»: a Fitbit «Laufband» from 08:32 to 06:29 the next
 * morning stood as 22 hours and made one week 34 hours). It stays out of every count until the person says how long it really was
 * (healthfeel.js `withFix`; such a corrected workout has `fixed: true` and its own minutes).
 */
export const LONG_MIN = 480;
/** Whether a workout of the watch is too long to be real (and not corrected). */
export const tooLong = (e) => !!e && !e.fixed && Number(e.min) > LONG_MIN;

/** The watch's automatic walks are never asked and never suggested. */
export const WALK_OFF = true;

const toMin = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm ?? ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/** The clock minute a workout of the watch really begins: its start plus the minutes the person cut off at the front (healthfeel.js `cut`, `off`). */
const beginMin = (ex) => {
  const s = toMin(ex?.start);
  return s == null ? null : s + (Number(ex?.off) > 0 ? Number(ex.off) : 0);
};

/** The sport family of a Fitbit workout (healthDays.exercises: type like OUTDOOR_BIKE, WALKING): bike, run, walk or other. */
export function fitFamily(ex) {
  const s = `${ex?.type ?? ''} ${ex?.name ?? ''}`.toUpperCase();
  if (/BIK|CYCL|SPINN/.test(s)) return 'bike';
  if (/RUN|JOG/.test(s)) return 'run';
  if (/WALK|HIK|GEHEN/.test(s)) return 'walk';
  return 'other';
}

/** The sport family of a Strava activity (type like Ride, GravelRide, Run, Walk, Hike): bike, run, walk or other. */
export function stravaFamily(a) {
  const t = String(a?.type ?? '');
  if (/(Ride|Velomobile|Handcycle)$/.test(t)) return 'bike';
  if (/Run$/.test(t)) return 'run';
  if (/^(Hike|Walk)$/.test(t)) return 'walk';
  return 'other';
}

/** True for a workout of the watch that is a plain walk. */
export const isWalk = (ex) => fitFamily(ex) === 'walk';

/** How long a Strava activity lasted, in minutes (elapsed time first), or 0. */
export const stravaMin = (a) => Math.max(0, Math.round((Number(a?.elapsedS) || Number(a?.movingS) || 0) / 60));

/**
 * Is this Fitbit workout the same session as this Strava activity?
 * date: the day of the workout (the row of healthDays); ex: { type, name, start, min }; a: { day, time, elapsedS, movingS, type }.
 */
export function sameSession(date, ex, a) {
  if (!a || a.day !== date) return false;
  const f = fitFamily(ex);
  const s = stravaFamily(a);
  const fits = f === s || f === 'other' || s === 'other';
  if (!fits) return false;
  const fs = beginMin(ex);
  const as = toMin(a.time);
  const dur = stravaMin(a);
  if (fs != null && as != null) {
    const fe = fs + Math.max(1, Number(ex?.min) || 1);
    const ae = as + Math.max(1, dur);
    if (fs < ae && as < fe) return true; // the two times touch: the same session, the watch only started late or ended early
    return f === s && fs < ae + NEAR_MIN && as - NEAR_MIN < fe; // the same sport a little before or after
  }
  const am = dur;
  return am > 0 && Number(ex?.min) > 0 && Math.abs(am - ex.min) / ex.min <= 0.1;
}

/**
 * Is this tick (made from a workout of the watch: `at` = the start, `min` = the minutes) the same session as this Strava activity
 * (a: { start, elapsedS, movingS })? The times touch, or lie at most NEAR_MIN minutes apart. Used when Strava arrives after the watch
 * (Noah 30.11.2026 «3a»: the tick of the watch gives way to the tick of Strava).
 */
export function tickSameSession(e, a) {
  const fs = Date.parse(e?.at);
  const as = Date.parse(a?.start);
  if (!Number.isFinite(fs) || !Number.isFinite(as)) return false;
  const fe = fs + Math.max(1, Number(e?.min) || 1) * 60000;
  const ae = as + Math.max(1, stravaMin(a)) * 60000;
  const near = NEAR_MIN * 60000;
  return fs < ae + near && as - near < fe;
}

/**
 * «Die Uhr, die Strava nur spiegelt» (29.12.2026, Thread «Heutige Doppel-Aufzeichnung genau analysieren», Noah «1a 2a»): Google Health also holds the Strava ride itself
 * as a workout («Radfahren»): it starts in the very minute of the Strava ride and is as long as its moving time (in Noah's backup 52 of 64 days with a ride and
 * workouts of the watch). That row is the ride seen again, not a recording of the watch. True when `ex` looks like that: same start minute, minutes equal to the
 * moving time of `a` (± 2). a: { time, movingS }.
 */
export function mirrorsStrava(ex, a) {
  const fs = toMin(ex?.start);
  const as = toMin(a?.time);
  const mv = Math.round((Number(a?.movingS) || 0) / 60);
  return fs != null && fs === as && mv > 0 && Math.abs(Math.round(Number(ex?.min) || 0) - mv) <= 2;
}

/** Of the workouts of the watch for one Strava activity the ones the watch recorded itself; without such a one (nothing else exists) the list as it is. */
export function ownPieces(pieces = [], a) {
  const own = pieces.filter((e) => !mirrorsStrava(e, a));
  return own.length ? own : pieces;
}

/**
 * The Strava activity that is the same session as a workout of the watch, or null. When several fit, a Garmin recording wins
 * (the chest strap measures better, Noah 27.11.2026), then the one that starts closest.
 */
export function coveredBy(date, ex, activities = []) {
  const fs = beginMin(ex);
  const list = activities.filter((a) => sameSession(date, ex, a));
  if (!list.length) return null;
  const garmin = (a) => (/garmin/i.test(String(a?.device ?? '')) ? 0 : 1);
  const dist = (a) => (fs != null && toMin(a.time) != null ? Math.abs(toMin(a.time) - fs) : 999);
  return [...list].sort((x, y) => garmin(x) - garmin(y) || dist(x) - dist(y))[0];
}

/**
 * Pieces of one sport that follow each other (gap up to PIECE_GAP minutes) become one workout: the first start, the last end,
 * the minutes, km, climb, kcal and zone minutes added, the pulse as the mean weighted by minutes.
 * exercises: one day, any order. → the same list, joined, by start.
 */
export function joinPieces(exercises = []) {
  // the same recording twice (same type, start and minutes: Noah's backup has «Sport» 30 min at 09:30 on 19.10.2026 two times) is one workout (Doppel-Wächter, 16.12.2026)
  const seen = new Set();
  const list = [...exercises]
    .filter((e) => e && Number(e.min) > 0 && !tooLong(e))
    .filter((e) => {
      const k = `${e.type ?? ''}|${e.name ?? ''}|${e.start ?? ''}|${Math.round(e.min)}`;
      if (!e.start || !seen.has(k)) {
        seen.add(k);
        return true;
      }
      return false;
    })
    .sort((a, b) => String(a.start ?? '').localeCompare(String(b.start ?? '')));
  const out = [];
  for (const e of list) {
    const last = out[out.length - 1];
    const gap = last && toMin(last.end) != null && toMin(e.start) != null ? toMin(e.start) - toMin(last.end) : null;
    if (last && last.type === e.type && fitFamily(e) !== 'other' && fitFamily(last) === fitFamily(e) && gap != null && gap >= -2 && gap <= PIECE_GAP) {
      const w = last.min + e.min;
      const sum = (k) => (Number.isFinite(last[k]) || Number.isFinite(e[k]) ? (last[k] || 0) + (e[k] || 0) : undefined);
      const hr = Number.isFinite(last.hr) && Number.isFinite(e.hr) ? Math.round((last.hr * last.min + e.hr * e.min) / w) : (last.hr ?? e.hr);
      const joined = { ...last, end: e.end ?? last.end, min: w, pieces: (last.pieces ?? 1) + 1 };
      for (const k of ['km', 'hm', 'kcal', 'azm']) {
        const v = sum(k);
        if (v !== undefined) joined[k] = Math.round(v * 10) / 10;
      }
      if (hr !== undefined) joined.hr = hr;
      // «Alle Fitbit-Daten» 07.12.2026: the time in the watch's zones adds up, the splits and laps follow each other (never only the first piece)
      if (last.zoneMin || e.zoneMin) {
        const zm = {};
        for (const z of ['light', 'mod', 'vig', 'peak']) if (Number.isFinite(last.zoneMin?.[z]) || Number.isFinite(e.zoneMin?.[z])) zm[z] = Math.round(((last.zoneMin?.[z] || 0) + (e.zoneMin?.[z] || 0)) * 10) / 10;
        joined.zoneMin = zm;
      }
      for (const k of ['splits', 'laps']) {
        const both = [...(last[k] ?? []), ...(e[k] ?? [])].slice(0, 60);
        if (both.length >= 2) joined[k] = both;
        else delete joined[k];
      }
      out[out.length - 1] = joined;
    } else out.push({ ...e });
  }
  return out;
}
