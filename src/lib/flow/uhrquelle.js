/**
 * The workouts of the watch and their answers, live, for the plan comparison (uhreinheiten.js). Reads the day rows of healthDays from a day on
 * and the setting training.healthfeel; nothing is written.
 */
import { liveQuery } from 'dexie';
import { db } from '../db.js';
import { HEALTH_FEEL_KEY } from './healthfeel.js';

/** from: the first day (YYYY-MM-DD) to read. → a store of { rows, value }. */
export const watchQ = (from) =>
  liveQuery(async () => ({
    rows: await db.healthDays.where('date').aboveOrEqual(from).toArray(),
    value: (await db.settings.get(HEALTH_FEEL_KEY))?.value ?? null,
  }));
