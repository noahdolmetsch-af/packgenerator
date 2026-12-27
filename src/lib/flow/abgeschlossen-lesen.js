/**
 * The tables behind `abgeschlossen` (abgeschlossen.js): the rows of the days from `from` on (`from` empty: all days), as a live query for Training › Aktivitäten
 * (a long window) and for the card «Letzte Aktivität» on Heute (a few days). The Strava rows are the slim ones (no raw curves, actlite.js). Only reading.
 */
import { liveQuery } from 'dexie';
import { db } from '../db.js';
import { readLite } from '../actlite.js';
import { declinedIds } from './uhrquelle.js';
import { USUAL_KEY } from './usualmin.js';
import { TICKS_KEY } from '../stravaticks.js';
import { HEALTH_FEEL_KEY } from './healthfeel.js';
import { abgeschlossen } from './abgeschlossen.js';
import { alleZeilen } from './alle-aktivitaeten.js';

/** → the input of `abgeschlossen` for the days from `from` on. */
export async function readAbgeschlossen(from = '') {
  const [activities, acts, log, health, sets, declined] = await Promise.all([
    readLite(db, (T) => (from ? T.where('day').aboveOrEqual(from).toArray() : T.toArray())),
    db.flowActs.toArray(),
    from ? db.flowLog.where('day').aboveOrEqual(from).toArray() : db.flowLog.toArray(),
    from ? db.healthDays.where('date').aboveOrEqual(from).toArray() : db.healthDays.toArray(),
    db.settings.where('key').anyOf([USUAL_KEY, TICKS_KEY, HEALTH_FEEL_KEY]).toArray(),
    declinedIds(),
  ]);
  return { activities, acts, log, health, declined, set: Object.fromEntries(sets.map((s) => [s.key, s.value])) };
}

/** A live store of the rows (newest first) of the days from `from` on. */
export const abgeschlossenQ = (from = '') => liveQuery(async () => abgeschlossen(await readAbgeschlossen(from)));

/** «Alle Aktivitäten» (Noah 23.12.2026): every day, with the quiet things, the resting pulse and the sleep before, the note — a live store, newest first. */
export const alleQ = () => liveQuery(async () => alleZeilen(await readAbgeschlossen('')));
