/**
 * The reading for «Zählen?» (Noah 27.11.2026 «2a»): the card on Aktiv and the quiet line on Heute need the same list, and Heute starts
 * on every visit, so only the last WINDOW_DAYS are read (by day index), never the whole of healthDays, flowLog and the Strava summary.
 * The rules are flow/fitbittraining.js suggestions(); tests/zaehlenlese.test.js.
 */
import { readLite } from '../actlite.js';
import { addDays } from '../flow.js';
import { HANDLED_KEY, WINDOW_DAYS } from './fitbittraining.js';

/** → { health, acts, log, activities, handled } of the last WINDOW_DAYS days, to give to suggestions(). */
export async function readZaehlen(db, today) {
  const from = addDays(today, -WINDOW_DAYS);
  const [health, acts, log, activities, handled] = await Promise.all([
    db.healthDays.where('date').aboveOrEqual(from).toArray(),
    db.flowActs.toArray(),
    db.flowLog.where('day').aboveOrEqual(from).toArray(),
    readLite(db, (T) => T.where('day').aboveOrEqual(addDays(from, -1)).toArray()),
    db.settings.get(HANDLED_KEY),
  ]);
  return { health, acts, log, activities, handled: handled?.value ?? [] };
}
