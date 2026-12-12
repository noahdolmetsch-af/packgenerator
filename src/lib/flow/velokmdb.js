/**
 * Database side of «Welches Velo, wie viele Kilometer?» (rules: velokm.js). Writes one ride-ledger entry and marks the tick with `kmId`;
 * everything goes through kmbookdb.js, so bike.km follows the ledger. The last bike is kept on this device (meta), not in the backup.
 */
import { addEntries, deleteEntries, restoreEntries } from '../kmbookdb.js';
import { kmEntryFor } from './velokm.js';

export const LAST_BIKE_KEY = 'velokm.lastBike';

/** Book the km of a tick on a bike. Returns { kmId } or null (nothing written). */
export async function bookTickKm(db, { entry, bikeId, km, name }) {
  const e = kmEntryFor({ entry, bikeId, km, name });
  if (!e) return null;
  await addEntries(db, [e]);
  await db.flowLog.update(entry.id, { kmId: e.id });
  await db.meta.put({ key: LAST_BIKE_KEY, value: bikeId }).catch(() => {});
  return { kmId: e.id };
}

/** Take the km of a tick back (the entry goes, the tick loses `kmId`). Returns the entries that went, for Undo. */
export async function removeTickKm(db, entryId) {
  const tickRow = await db.flowLog.get(entryId);
  const ids = [];
  if (tickRow?.kmId) ids.push(tickRow.kmId);
  for (const k of await db.kmBook.where('date').equals(tickRow?.day ?? '').toArray().catch(() => [])) if (k.tickId === entryId && !ids.includes(k.id)) ids.push(k.id);
  const gone = ids.length ? await deleteEntries(db, ids) : [];
  if (tickRow?.kmId) {
    const { kmId, ...rest } = tickRow;
    await db.flowLog.put(rest);
  }
  return gone;
}

/** Put the km back (Undo of a take-back). */
export async function restoreTickKm(db, entryId, gone) {
  if (!gone?.length) return;
  await restoreEntries(db, { put: gone });
  await db.flowLog.update(entryId, { kmId: gone[0].id });
}
