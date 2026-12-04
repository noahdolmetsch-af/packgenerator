/**
 * «Draussen» reads its minutes from Strava AND from the watch (Noah 29.11.2026 «1a»): the Strava rows of the days plus the
 * outdoor workouts of the watch that Strava does not have (outdoor.js `watchActs`). One reader for every place that counts the
 * challenge (Heute, the card, the week, the phone reminder), so they all show the same minutes. Only reads.
 */
import { readLite } from './actlite.js';
import { withWatch, outdoorOf, OUTDOOR_KEY } from './outdoor.js';
import { outdoorDays } from './tageszeile.js';

/** from, to: first and last day (inclusive); without them all days. → the list for `dayOf` / `standing` / `remindDays`. */
export async function outdoorActs(db, from = null, to = null) {
  const acts = await readLite(db, (T) => (from ? T.where('day').between(from, to ?? from, true, true).toArray() : T.toArray()));
  const health = db.healthDays ? await (from ? db.healthDays.where('date').between(from, to ?? from, true, true) : db.healthDays).toArray().catch(() => []) : [];
  return withWatch(acts, health);
}

/**
 * The column «Draussen» of the Tageszeile (tageszeile.js): the minutes of every finished challenge day of `days`, read from the same
 * record and the same sources as the card on Heute. {} without a challenge.
 */
export async function outdoorDayMinutes(db, days, today) {
  const rec = outdoorOf((await db.settings.get(OUTDOOR_KEY))?.value);
  if (!rec?.from) return {};
  return outdoorDays(rec, await outdoorActs(db, rec.from, rec.until || today), days, today);
}
