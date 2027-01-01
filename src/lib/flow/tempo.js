/**
 * «Tempo» auf dem Laufband (Noah 01.01.2027 «1c», «Tempo auf dem Laufband einer Fahrt hinzufügen»): the writing side and the small rules around the speed of a
 * treadmill workout of the watch. The rule for what a speed does to the numbers lives in healthfeel.js (`tempoWorkout`, `applyCuts`): the distance is speed ×
 * time and replaces the guess of the watch; «Rückgängig» brings the guess back. Tests: tests/tempo.test.js.
 */
import { HEALTH_FEEL_KEY, withSegs, withNoTempo, exKey, uncut, cleanSegs, clipSegs } from './healthfeel.js';
import { INDOOR_RUN } from './usualmin.js';

/** Whether a workout of the watch ran on a treadmill: the watch says «Treadmill» or the name says «Laufband», «Rennen indoor» … */
export const isTreadmill = (e) => !!e && (/TREADMILL/i.test(String(e.type ?? '')) || INDOOR_RUN.test(`${e.name ?? ''} ${String(e.type ?? '').replace(/_/g, ' ')}`));

/** The speed a person wrote in a note («Tempo: 10.9 km/h», «10,9 km/h»), in km/h, or null. Only a plausible one (1 to 40). */
export function tempoFromNote(text) {
  const m = /(?:tempo\D{0,3})?(?<![\d.,])(\d{1,2}(?:[.,]\d{1,2})?)\s*km\s*\/?\s*h/i.exec(String(text ?? ''));
  const v = m ? Number(m[1].replace(',', '.')) : NaN;
  return Number.isFinite(v) && v >= 1 && v <= 40 ? Math.round(v * 10) / 10 : null;
}

/** The pace per km for a speed: 10.9 km/h → «5′30″» (minutes and seconds). */
export function paceOf(kmh) {
  const v = Number(kmh);
  if (!(v > 0)) return '';
  const s = Math.round(3600 / v);
  return `${Math.floor(s / 60)}′${String(s % 60).padStart(2, '0')}″`;
}

/**
 * Keeps (or, with null, takes back) the sections of one workout. w: the workout as the page holds it; segs: [{ v }] for the whole time or [{ m, v }, …].
 * → an async function that puts everything back, or null when nothing was written.
 */
export async function setTempo(db, date, w, segs) {
  const c = segs ? cleanSegs(segs) : null;
  if (segs && !c) return null;
  const key = exKey(date, uncut(w));
  const beforeValue = (await db.settings.get(HEALTH_FEEL_KEY))?.value ?? null;
  await db.settings.put({ key: HEALTH_FEEL_KEY, value: withSegs(beforeValue, key, c) });
  return async () => {
    await db.settings.put({ key: HEALTH_FEEL_KEY, value: beforeValue });
  };
}

/** «Nein danke» to «Mit welchem Tempo?»: no more asking for this workout. Returns the undo. */
export async function declineTempo(db, date, w) {
  const key = exKey(date, uncut(w));
  const beforeValue = (await db.settings.get(HEALTH_FEEL_KEY))?.value ?? null;
  await db.settings.put({ key: HEALTH_FEEL_KEY, value: withNoTempo(beforeValue, key, true) });
  return async () => {
    await db.settings.put({ key: HEALTH_FEEL_KEY, value: beforeValue });
  };
}

/** The editor rows for a workout: its sections clipped to the counted minutes, or one row with the whole time and no speed yet. */
export function rowsFor(segs, min) {
  const { parts } = clipSegs(segs, min);
  return parts.length ? parts.map((x) => ({ m: x.m, v: x.v })) : [{ m: Math.round(Number(min)) || 0, v: '' }];
}
