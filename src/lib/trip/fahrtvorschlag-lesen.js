/** Reads what `fahrtVorschlag` (fahrtvorschlag.js) needs for ONE trip: only the days of the trip. Only reading, nothing saved. */
import { db } from '../db.js';
import { tripEnd } from '../tripstate.js';
import { readAbgeschlossen } from '../flow/abgeschlossen-lesen.js';
import { abgeschlossen } from '../flow/abgeschlossen.js';
import { fahrtVorschlag } from './fahrtvorschlag.js';

export async function vorschlagFuer(trip) {
  const start = trip?.startDate;
  const end = tripEnd(trip);
  if (!start || !end) return null;
  const [src, rides, tracks] = await Promise.all([
    readAbgeschlossen(start),
    db.rides.where('date').between(start, end, true, true).toArray(),
    db.tracks.where('day').between(start, end, true, true).toArray(),
  ]);
  const rows = abgeschlossen(src).filter((r) => r.day >= start && r.day <= end);
  return fahrtVorschlag(trip, { rows, rides, tracks });
}
