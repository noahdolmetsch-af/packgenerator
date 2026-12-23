/**
 * Training of the watch in the plan comparison «Plan erfüllt?» (Noah «a» 27.11.2026 «Fitbit-Antworten auch in den Wochenplan-Vergleich», drafted
 * and answered «aaa» on 29.11.2026): until now a unit that only the Fitbit watch recorded stood as «not done», and the answers
 * light / good / hard to it counted nowhere in the plan. Now such a workout is one more entry next to the Strava activities
 * (same fields as an activity, so inhalt-woche.js needs no new rule) when
 *   • it is no plain walk (dieselbe.js isWalk), the pieces the watch cut it into are one (joinPieces),
 *   • Strava does not have the same session (dieselbe.js coveredBy: Garmin via Strava wins, nothing counts twice),
 *   • and it counts also without an answer (the zone then stays unknown; an answer stands in for the heart-rate zone, like Strava without a pulse).
 * An entry has `fromWatch: true`; the list shows «from the watch» and has no activity page to link to.
 * Pure; tests/uhreinheiten.test.js.
 */
import { fitFamily, isWalk, joinPieces, coveredBy, tooLong } from './dieselbe.js';
import { exKey, wordOfEx, noteOfEx, saneExercises } from './healthfeel.js';
import { idOf, typeOf, actFor, zurichAt } from './fitbittraining.js';
import { normAct } from '../flow.js';
import { isIndoorText } from './innen.js';

const KIND = { bike: 'bike', run: 'run' };

/**
 * «Uhr länger als dein Haken» (Noah «1a» 10.12.2026, Datenprüfung mit seinem Backup): a workout of the watch and ONE hand tick of the same sport on
 * the same day are the same session. Until now the tick always won, even when the watch measured far longer (Spinning: watch 129 min, tick 30).
 * Now the watch's minutes count when it is clearly longer: more than UHR_MEHR_MIN minutes AND more than UHR_MEHR_TEIL times the tick.
 * Not clear (several workouts of the sport that day, or the tick has a Strava activity): the tick counts as before and the case stands in
 * «Nicht gezählt» (weekcalc.js `dropped`) with its reason.
 */
export const UHR_MEHR_MIN = 15;
export const UHR_MEHR_TEIL = 1.25;
export const clearlyLonger = (watchMin, tickMin) => Number(watchMin) > (Number(tickMin) || 0) + UHR_MEHR_MIN && Number(watchMin) > (Number(tickMin) || 0) * UHR_MEHR_TEIL;
/** Far longer than the tick (more than UHR_ZWEIFEL_TEIL times and more than UHR_ZWEIFEL_MIN minutes more): perhaps the watch was not stopped. Such a case is
 * not taken on its own; the tick counts and «Nicht gezählt» names it (Datenprüfung 10.12.2026: Tennis 252 min on the watch against a tick of 60). */
export const UHR_ZWEIFEL_TEIL = 3;
export const UHR_ZWEIFEL_MIN = 120;
export const doubtful = (watchMin, tickMin) => Number(watchMin) > (Number(tickMin) || 0) * UHR_ZWEIFEL_TEIL && Number(watchMin) - (Number(tickMin) || 0) > UHR_ZWEIFEL_MIN;

/**
 * The workouts of the watch as entries like activities.
 * rows: [{ date, exercises }]; acts: the Strava activities; value: the setting training.healthfeel; declined: the ids of workouts left out
 * with «Nicht zählen» in «Zählen?» (uhrquelle.js): such a workout stays out everywhere, as the person decided. A ticked one is not in it (it is a tick).
 */
export function watchActs(rows = [], acts = [], value = null, declined = []) {
  const done = new Set((declined ?? []).map(String));
  const out = [];
  for (const r of rows) {
    if (!r?.date || !Array.isArray(r.exercises)) continue;
    for (const e of joinPieces(saneExercises(r.date, r.exercises, value))) {
      if (!e || !(e.min > 0) || isWalk(e) || coveredBy(r.date, e, acts) || done.has(idOf(r.date, e))) continue;
      const word = wordOfEx(value, r.date, e);
      out.push({
        id: `watch|${exKey(r.date, e)}`,
        day: r.date,
        time: e.start ?? null,
        name: e.name ?? '',
        exType: e.type ?? '',
        ...(Number.isFinite(e.km) ? { exKm: e.km } : {}),
        kind: KIND[fitFamily(e)] ?? 'other',
        movingS: Math.round(e.min * 60),
        elapsedS: Math.round(e.min * 60),
        hrAvg: Number.isFinite(e.hr) ? e.hr : undefined,
        ...(word ? { feelWord: word } : {}),
        ...(noteOfEx(value, r.date, e) ? { note: noteOfEx(value, r.date, e) } : {}), // «Notiz zu jedem Haken» (Noah 23.12.2026 «3a»)
        fromWatch: true,
      });
    }
  }
  return out;
}

/** The activities and the workouts of the watch together, for the plan comparison. */
export const withWatch = (acts = [], rows = [], value = null, declined = []) => (rows?.length ? [...acts, ...watchActs(rows, acts, value, declined)] : acts);

/**
 * The workouts of the watch as units for the evaluations in Auswerten (Noah «Auswerten ebenfalls» 30.11.2026): the same rule as `watchActs`
 * (no plain walk, pieces are one, not the same session as a Strava activity, «Nicht zählen» stays out), made into units of einheiten.js
 * (`einheiten({ …, watch })`), so Auswerten › Woche, Sportjahr and the review per sport count the same sessions as the plan comparison.
 * A workout is no unit of its own when it is ticked already (its id is in the log) or when the same activity is ticked that day (the same
 * session once, like «Zählen?» in fitbittraining.js suggestions). Such a workout comes with `zuHaken`: 'eins' (the only workout of the sport that day:
 * einheiten.js gives its minutes to the tick when it is clearly longer, see `clearlyLonger`) or 'mehrere' (never counted, only told in «Nicht gezählt»). Its sport is the app activity of its type (Tennis, Hockey, Gym …); a type
 * without an activity is a sport of its own, named as the watch names it. Time is always measured (the watch knows it), source «fitbit».
 * rows: healthDays; activities: db.activities; acts: flowActs; log: flowLog; declined: see watchActs; value: the setting training.healthfeel (the minutes
 * given to a recording that was too long, healthfeel.js `withFix`). → units.
 */
export function watchUnits({ rows = [], activities = [], acts = [], log = [], declined = [], value = null } = {}) {
  const live = acts.map(normAct);
  const by = new Map(live.map((a) => [a.id, a]));
  const logIds = new Set(log.map((e) => String(e.id)));
  const own = new Set(log.filter((e) => e.via !== 'trip').map((e) => `${e.actId}|${e.day}`));
  const units = [];
  const same = new Map(); // `${actId}|${day}` → the workouts of a sport that is ticked that day
  for (const w of watchActs(rows, activities, value, declined)) {
    const id = idOf(w.day, { start: w.time });
    if (logIds.has(id)) continue;
    const k = typeOf({ name: w.name, type: w.exType, km: w.exKm });
    const actId = k ? actFor(k.key, live, log) : null;
    const slug = String(k?.key ?? (w.name || w.exType || 'workout')).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const sport = actId ?? `watch:${slug}`;
    const u = {
      id: `watch-${id}`,
      day: w.day,
      at: zurichAt(w.day, w.time),
      actId,
      sport,
      ring: actId ? (by.get(actId)?.ring ?? 'move') : 'move',
      name: w.name || undefined,
      min: Math.max(1, Math.round(w.movingS / 60)),
      minQuelle: 'gemessen',
      quelle: 'fitbit',
    };
    if (!actId) u.stravaType = w.name || String(w.exType).replace(/_/g, ' ') || 'Workout';
    if (isIndoorText(`${w.exType ?? ''} ${w.name ?? ''}`)) u.innen = true; // «Treadmill», «Spinning»: indoors (innen.js)
    if (Number.isFinite(w.hrAvg)) u.hr = w.hrAvg;
    const key = `${actId}|${w.day}`;
    if (actId && own.has(key)) {
      if (!same.has(key)) same.set(key, []);
      same.get(key).push(u);
      continue;
    }
    units.push(u);
  }
  for (const list of same.values()) for (const u of list) units.push({ ...u, zuHaken: list.length === 1 ? 'eins' : 'mehrere' });
  return units;
}

/**
 * «Nicht gezählt» (Noah «D2» 10.12.2026): the workouts of the watch that never become a unit, with the reason, so a week can say why its hours
 * are what they are. Only reading. → [{ day, name, exType, min, why: 'walk' | 'declined' | 'toolong' }]
 *   walk      a plain walk (dieselbe.js isWalk): everyday, never a session
 *   declined  «Nicht zählen» in «Zählen?»
 *   toolong   a recording too long to be real (dieselbe.js tooLong) that nobody corrected yet («Uhr-Aufzeichnung» on Auswerten › Woche)
 * A workout that Strava has as well, or that is ticked already, counts there and is not listed.
 */
export function watchSkipped(rows = [], activities = [], value = null, declined = []) {
  const done = new Set((declined ?? []).map(String));
  const out = [];
  for (const r of rows) {
    if (!r?.date || !Array.isArray(r.exercises)) continue;
    const sane = saneExercises(r.date, r.exercises, value);
    for (const e of sane) {
      if (e && e.min > 0 && tooLong(e) && !isWalk(e)) out.push({ day: r.date, name: e.name ?? '', exType: e.type ?? '', min: Math.round(e.min), why: 'toolong' });
    }
    for (const e of joinPieces(sane)) {
      if (!e || !(e.min > 0)) continue;
      if (coveredBy(r.date, e, activities)) continue; // Strava has it: it counts there
      const why = isWalk(e) ? 'walk' : done.has(idOf(r.date, e)) ? 'declined' : null;
      if (why) out.push({ day: r.date, name: e.name ?? '', exType: e.type ?? '', min: Math.round(e.min), why });
    }
  }
  return out;
}
