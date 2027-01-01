/**
 * The three quick taps «Chain lubed», «Bike washed», «Tyres pumped» (Noah «5a» 01.01.2027): one tap writes the job for today at once, with the
 * calm toast and Undo. On Heute the bike is the one ridden last (bikeChoices), on a bike's own page it is that bike. A value («2 bar»)
 * or another day goes through the window «Done on the bike» (it stays the way to choose another bike or day).
 */
import { db as appDb } from '../db.js';
import { localDay } from '../localday.js';
import { bikeChoices } from './jobs.js';
import { recordJob, toastJob } from './record.js';

export const QUICK_JOBS = ['chain', 'wash', 'pressure'];

/** One tap: write the job on a bike and show the toast. → the record (or null: no such bike). */
export async function quickJob(job, bikeId, db = appDb) {
  const r = bikeId ? await recordJob({ bikeId, job }, db) : null;
  if (r) toastJob(r);
  return r;
}

/** One tap on Heute: the bike ridden last. → the record, or null when there is no bike. */
export async function quickJobLast(job, db = appDb) {
  const choices = bikeChoices(await db.bikes.toArray(), await db.trips.toArray(), localDay());
  return choices.length ? quickJob(job, choices[0].bike.id, db) : null;
}
