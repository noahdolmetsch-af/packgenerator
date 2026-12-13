/**
 * The keeping of the stars (orte/sterne.js) in the settings table: one reading query for a page, one function that changes the value
 * (it reads the current value right before it writes, so two quick taps never undo each other).
 */
import { liveQuery } from 'dexie';
import { db } from '../db.js';
import { STARS_KEY } from './sterne.js';

/** A live query of the stored value (null while nothing is kept). */
export const starsQuery = () => liveQuery(async () => (await db.settings.get(STARS_KEY))?.value ?? null);

/** Change the stored value: `fn(current)` returns the new value. */
export async function updateStars(fn) {
  const cur = (await db.settings.get(STARS_KEY))?.value ?? null;
  const next = fn(cur);
  await db.settings.put({ key: STARS_KEY, value: next });
  return next;
}
