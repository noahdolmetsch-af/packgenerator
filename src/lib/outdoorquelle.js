/**
 * «Draussen» reads its minutes from Strava AND from the watch (Noah 29.11.2026 «1a»): the Strava rows of the days plus the
 * outdoor workouts of the watch that Strava does not have (outdoor.js `watchActs`). One reader for every place that counts the
 * challenge (Heute, the card, the week, the phone reminder), so they all show the same minutes. Only reads.
 */
import { readLite } from './actlite.js';
import { withWatch, outdoorOf, minutesByDay, OUTDOOR_KEY, runningToday } from './outdoor.js';

/**
 * «One Draussen value» (Noah 03.12.2026 «1-5a»): the minutes outdoors per day of the challenge, for «Was mir gut tut», «Deine Balance» and the
 * connections. Without a challenge an empty list, so the answers of «Wi gaht's?» speak as before. → { 'YYYY-MM-DD': minutes }
 */
export async function outdoorMinutes(db, today) {
  const rec = outdoorOf((await db.settings.get(OUTDOOR_KEY))?.value);
  if (!rec?.from) return {};
  const acts = await outdoorActs(db, rec.from, rec.until);
  return minutesByDay(rec, acts, today);
}
/** Whether the challenge runs today: «How long outdoors?» is then not asked, the minutes of the challenge are the answer. */
export async function outdoorRunning(db, today) {
  return runningToday(outdoorOf((await db.settings.get(OUTDOOR_KEY))?.value), today);
}

/** from, to: first and last day (inclusive); without them all days. → the list for `dayOf` / `standing` / `remindDays`. */
export async function outdoorActs(db, from = null, to = null) {
  const acts = await readLite(db, (T) => (from ? T.where('day').between(from, to ?? from, true, true).toArray() : T.toArray()));
  const health = db.healthDays ? await (from ? db.healthDays.where('date').between(from, to ?? from, true, true) : db.healthDays).toArray().catch(() => []) : [];
  return withWatch(acts, health);
}
