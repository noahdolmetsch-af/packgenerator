import { readLite } from '../actlite.js';
/**
 * The data the observations are worked out from, read once for a page (used by «Alle Beobachtungen»):
 * the same rows as the card on the week review (Beobachtungen.svelte), also for the detail page (ObsDetail.svelte), so that a
 * week is the same number everywhere.
 */
import { db } from '../db.js';
import { SLEEP_Q, MOOD_Q } from '../weekreview.js';
import { normAct } from '../flow.js';
import { loadDayData } from '../daydata.js';
import { weekSources } from '../weeksources.js';
import { OBS_KEY } from './beobachtungen.js';

/** today: the day (localDay()). → { data, value } with value = the stored record of db.settings 'beobachtungen'. */
export async function readObsData(today) {
  const [acts, rides, trips, health, answers, checks, log, flowActs, rec] = await Promise.all([
    readLite(db, (T) => T.toArray()),
    db.rides.toArray(),
    db.trips.toArray(),
    db.healthDays.toArray(),
    db.abAnswers.where('qid').anyOf([SLEEP_Q, MOOD_Q]).toArray(),
    db.flowChecks.toArray(),
    db.flowLog.toArray(),
    db.flowActs.toArray(),
    db.settings.get(OBS_KEY),
  ]);
  const { weather } = await loadDayData(db);
  const more = await weekSources(db, today); // the shared week calculation (weekcalc.js) reads the ledger, usual durations and Fitbit days too
  return { data: { ...more, acts, rides, trips, health, answers, checks, log, flowActs: flowActs.map(normAct), weather }, value: rec?.value ?? null };
}
