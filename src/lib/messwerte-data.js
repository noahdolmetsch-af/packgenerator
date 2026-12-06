/**
 * «Aktiv neu» (20.10.2026): the live day table of messwerte.js, from the database. Without the tables
 * (an old database in tests) the parts are empty.
 */
import { liveQuery } from 'dexie';
import { db } from './db.js';
import { dayTable } from './messwerte.js';
import { withStravaRides, bikeActs, notIgnored } from './kmbook.js';
import { liteAll } from './actlite.js';
import { readAll } from './sharedread.js';

export async function loadTable(d = db) {
  const [health, acts, rides, kmBook, bikes, prefs] = await Promise.all([
    d.healthDays ? readAll(d, 'healthDays') : [],
    d.activities ? liteAll(d) : [],
    d.rides ? d.rides.toArray() : [],
    d.kmBook ? readAll(d, 'kmBook') : [],
    bikeActs(d),
    d.settings.get('strava'),
  ]);
  const ok = notIgnored(acts, prefs?.value?.ignore);
  return dayTable({ health, acts: ok, bikeRides: withStravaRides(rides, kmBook, bikes) });
}
/** A Svelte store: the day table, again after every change of the tables it reads. */
export const tableQuery = () => liveQuery(() => loadTable());
