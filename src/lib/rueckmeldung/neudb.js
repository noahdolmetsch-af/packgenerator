/**
 * Database side of «Neu für dich» (rules: neu.js): which evaluation was announced with which row. Lives in `meta` of this device, never in the backup.
 */
import { NEU_KEY } from './neu.js';

/** What was announced: { <id>: <row id> }. */
export async function loadSeen(db) {
  const v = (await db.meta.get(NEU_KEY).catch(() => null))?.value;
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
}

/** Remember that `id` was announced with this row (the first time only). Returns true when it wrote. */
export async function markSeen(db, id, rowId) {
  const cur = await loadSeen(db);
  if (cur[id] != null) return false;
  await db.meta.put({ key: NEU_KEY, value: { ...cur, [id]: rowId } });
  return true;
}
