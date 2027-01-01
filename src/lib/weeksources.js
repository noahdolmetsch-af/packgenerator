/**
 * What the shared week calculation (weekcalc.js) reads besides the activities, the ticks and the Aktiv list: the rides of
 * the files and the ledger, the usual durations, the Strava table choice, the ignored Strava bikes and the Fitbit days.
 * One place, so the card on Heute, the review and the comparisons all read the same (Noah 22.11.2026 «1a-5a», Schritt B).
 * Only reading; `db` is passed in like in kmbook.js, so this stays free of Svelte.
 */
import { USUAL_KEY, usualMap } from './flow/usualmin.js';
import { HANDLED_KEY } from './flow/fitbittraining.js';
import { HEALTH_FEEL_KEY } from './flow/healthfeel.js';
import { TICKS_KEY, prefsOf } from './stravaticks.js';
import { shiftDay } from './training.js';
import { PAUSE_KEY, pausesOf } from './weekrhythm.js';
import { WEEKLOG_KEY } from './training/wochenlog.js';

/** The Strava prefs key (strava/client.svelte.js PREFS_KEY, as in kmbook.js). */
const STRAVA_PREFS = 'strava';
/** The Fitbit days read: the watch's workouts count in the weeks (weekcalc.js) and the comparison with the same week a year ago reaches 364 days back. */
const HEALTH_DAYS = 400;

/** → { rides, book, usual, map, ignore, health, handled, pauses, feel, weeklog } for weekCalc / weekSums. */
export async function weekSources(db, today) {
  const from = shiftDay(today, -HEALTH_DAYS);
  const [rides, book, usual, ticks, prefs, health, handled, pauses, feel, weeklog] = await Promise.all([
    db.rides.toArray(),
    db.kmBook.toArray(),
    db.settings.get(USUAL_KEY),
    db.settings.get(TICKS_KEY),
    db.settings.get(STRAVA_PREFS),
    db.healthDays ? db.healthDays.where('date').aboveOrEqual(from).toArray() : [],
    db.settings.get(HANDLED_KEY),
    db.settings.get(PAUSE_KEY),
    db.settings.get(HEALTH_FEEL_KEY),
    db.settings.get(WEEKLOG_KEY), // the ticked units of the weekly plan: meditation and stretching count in the hours (weekcalc.js quietDone)
  ]);
  return {
    rides,
    book,
    usual: usualMap(usual?.value),
    map: prefsOf(ticks?.value).map,
    ignore: Array.isArray(prefs?.value?.ignore) ? prefs.value.ignore : [],
    health,
    handled: Array.isArray(handled?.value) ? handled.value : [],
    pauses: pausesOf(pauses?.value),
    feel: feel?.value ?? null,
    weeklog: weeklog?.value ?? null,
  };
}
