/**
 * The workouts of the watch and their answers, live, for the plan comparison (uhreinheiten.js). Reads the day rows of healthDays from a day on
 * and the setting training.healthfeel; nothing is written.
 */
import { liveQuery } from 'dexie';
import { db } from '../db.js';
import { HEALTH_FEEL_KEY } from './healthfeel.js';
import { HANDLED_KEY } from './fitbittraining.js';

/** The workouts left out with «Nicht zählen» (ids of «Zählen?» without a tick), for every count of the watch. */
export async function declinedIds() {
  const handled = ((await db.settings.get(HANDLED_KEY))?.value ?? []).map(String); // ticked or declined in «Zählen?»
  const ticked = new Set((await db.flowLog.where('id').anyOf(handled).toArray()).map((e) => e.id));
  return handled.filter((id) => !ticked.has(id));
}

/** The watch's own workouts for the evaluations of Auswerten: the day rows with workouts and the declined ids. → { health, declined } */
export async function watchInput() {
  const all = await db.healthDays.toArray();
  return { health: all.filter((h) => Array.isArray(h?.exercises) && h.exercises.length), declined: await declinedIds(), value: (await db.settings.get(HEALTH_FEEL_KEY))?.value ?? null };
}

/** from: the first day (YYYY-MM-DD) to read. → a store of { rows, value, declined }. */
export const watchQ = (from) =>
  liveQuery(async () => {
    return {
      rows: await db.healthDays.where('date').aboveOrEqual(from).toArray(),
      value: (await db.settings.get(HEALTH_FEEL_KEY))?.value ?? null,
      declined: await declinedIds(), // «Nicht zählen»: left out for good, in every count
    };
  });
