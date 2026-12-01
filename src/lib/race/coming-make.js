/**
 * «Kommende Rennen» (Noah 29.11.2026 «3a»): «Vorbereiten» makes a race of your race list a race of the app: a trip with a packing
 * list (from the last trip on the bike) and the small record of the list. A trip of the same name and day that is not a race yet is only
 * marked. Nothing is made before the tap. Returns { id, undo } (undo puts back what was before).
 */
import { db } from '../db.js';
import { newTrip } from '../trips.js';
import { saveRace, putRace } from './store.js';
import { atlasOf } from './atlas.js';

export async function prepareRace(row, { bikes = [], trip = null } = {}) {
  const record = { createdAt: new Date().toISOString(), atlas: atlasOf(row) };
  if (trip) {
    const before = await saveRace(trip.id, record);
    return { id: trip.id, undo: () => putRace(trip.id, before) };
  }
  const trips = await db.trips.toArray();
  const items = await db.items.toArray();
  const bike = bikes[0] ?? { id: '', name: '', setup: {} };
  const made = newTrip({ title: row.name, startDate: row.date || null, days: row.days, bike }, trips, items);
  await db.trips.add(made);
  await saveRace(made.id, record);
  return {
    id: made.id,
    undo: async () => {
      await db.trips.delete(made.id);
      await putRace(made.id, null);
    },
  };
}
