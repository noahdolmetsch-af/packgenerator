/**
 * «Tageszeile» (Noah 03.12.2026 «1-5a» und 04.12.2026, Datenfluss): one value per day for the whole app, always computed from the raw
 * data and never stored (so backup and device sync stay as they are). Each source delivers raw data, one calculation makes the day,
 * and every page reads that day. Step by step: the first column is «Draussen» (the minutes of the challenge: Strava, the watch and
 * what you added by hand, the same minutes the card on Heute counts, `outdoor.js` dayOf). «Was mir gut tut» reads it instead of
 * the four rough stages of the question «Wie lange draussen?». More columns follow page by page.
 * Pure rules: no database, no clock.
 */
import { dayOf } from './outdoor.js';

/**
 * The minutes outdoors of each finished day of `days` that lies inside the challenge (from the first to the last day of the record).
 * rec: the stored record (`outdoorOf`), acts: Strava rows plus watch workouts (`outdoorActs`), days: 'YYYY-MM-DD' list.
 * Today is left out (its minutes are not final), and so is every day outside the challenge: those days keep the old answer.
 * → { 'YYYY-MM-DD': minutes }
 */
export function outdoorDays(rec, acts = [], days = [], today) {
  const out = {};
  if (!rec?.from) return out;
  const until = rec.until || '9999-12-31';
  for (const day of days) {
    if (day < rec.from || day > until || day >= today) continue;
    out[day] = dayOf(rec, acts, day).total;
  }
  return out;
}
