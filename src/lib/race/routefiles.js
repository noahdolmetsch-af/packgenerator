/**
 * Keeps the route files of a race (the result of `readSectorFiles`, files.js): the route and its sectors as checkpoints in the race,
 * the line of the route in the trip. One place for «Prepare › Route and stops» and the window «New race» (Noah 14.12.2026 «ok so»:
 * «Rennen anlegen, Strecke laden»). Returns a function that puts everything back as it was (Undo).
 */
import { db } from '../db.js';
import { sectorCheckpoints, tripRouteOf } from './files.js';
import { saveRace, putRace } from './store.js';

/** A checkpoint the person added (not one made from a sector end). */
export const isUserCheckpoint = (c) => !String(c?.id ?? '').startsWith('sec');

export async function keepRouteFiles(id, title, res) {
  const oldTrip = (await db.trips.get(id))?.route ?? null;
  const before = await saveRace(id, (s) => ({ ...s, route: res.route, checkpoints: [...sectorCheckpoints(res.route), ...(s.checkpoints ?? []).filter(isUserCheckpoint)] }));
  await db.trips.update(id, { route: tripRouteOf(res.route, title) });
  return async () => {
    await putRace(id, before);
    await db.trips.update(id, { route: oldTrip });
  };
}
