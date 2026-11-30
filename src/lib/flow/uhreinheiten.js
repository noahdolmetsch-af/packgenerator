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
import { fitFamily, isWalk, joinPieces, coveredBy } from './dieselbe.js';
import { exKey, wordOfEx } from './healthfeel.js';

const KIND = { bike: 'bike', run: 'run' };

/**
 * The workouts of the watch as entries like activities.
 * rows: [{ date, exercises }]; acts: the Strava activities; value: the setting training.healthfeel.
 */
export function watchActs(rows = [], acts = [], value = null) {
  const out = [];
  for (const r of rows) {
    if (!r?.date || !Array.isArray(r.exercises)) continue;
    for (const e of joinPieces(r.exercises)) {
      if (!e || !(e.min > 0) || isWalk(e) || coveredBy(r.date, e, acts)) continue;
      const word = wordOfEx(value, r.date, e);
      out.push({
        id: `watch|${exKey(r.date, e)}`,
        day: r.date,
        time: e.start ?? null,
        name: e.name ?? '',
        kind: KIND[fitFamily(e)] ?? 'other',
        movingS: Math.round(e.min * 60),
        elapsedS: Math.round(e.min * 60),
        hrAvg: Number.isFinite(e.hr) ? e.hr : undefined,
        ...(word ? { feelWord: word } : {}),
        fromWatch: true,
      });
    }
  }
  return out;
}

/** The activities and the workouts of the watch together, for the plan comparison. */
export const withWatch = (acts = [], rows = [], value = null) => (rows?.length ? [...acts, ...watchActs(rows, acts, value)] : acts);
