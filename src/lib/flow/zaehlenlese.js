/**
 * The reading for «Zählen?» (Noah 27.11.2026 «2a»): the card on Aktiv and the quiet line on Heute need the same list, and Heute starts
 * on every visit, so only the last WINDOW_DAYS are read (by day index), never the whole of healthDays, flowLog and the Strava summary.
 * The rules are flow/fitbittraining.js suggestions(); tests/zaehlenlese.test.js.
 */
import { readLite } from '../actlite.js';
import { addDays } from '../flow.js';
import { HANDLED_KEY, AUTO_KEY, AUTO_FROM_KEY, WINDOW_DAYS } from './fitbittraining.js';
import { HEALTH_FEEL_KEY, applyCuts } from './healthfeel.js';

/** → { health, acts, log, activities, handled, saved, from } of the last WINDOW_DAYS days, to give to suggestions(); saved: the rules of the person, from: the first day counted by itself (or null). */
export async function readZaehlen(db, today) {
  const from = addDays(today, -WINDOW_DAYS);
  const [healthRaw, acts, log, activities, handled, rules, autoFrom, feel] = await Promise.all([
    db.healthDays.where('date').aboveOrEqual(from).toArray(),
    db.flowActs.toArray(),
    db.flowLog.where('day').aboveOrEqual(from).toArray(),
    readLite(db, (T) => T.where('day').aboveOrEqual(addDays(from, -1)).toArray()),
    db.settings.get(HANDLED_KEY),
    db.settings.get(AUTO_KEY),
    db.settings.get(AUTO_FROM_KEY),
    db.settings.get(HEALTH_FEEL_KEY),
  ]);
  // a workout the person shortened («Kürzen», 01.01.2027) is suggested and counted with the minutes of the part that counts
  const health = healthRaw.map((r) => (Array.isArray(r?.exercises) ? { ...r, exercises: applyCuts(r.date, r.exercises, feel?.value ?? null) } : r));
  const saved = rules?.value && typeof rules.value === 'object' && !Array.isArray(rules.value) ? rules.value : {};
  return { health, acts, log, activities, handled: handled?.value ?? [], saved, from: typeof autoFrom?.value === 'string' ? autoFrom.value : null };
}
