/**
 * «Erholung nach einer Minute» keeps its result for good (Noah 09.12.2026, Thread «Alle Auswertungen mit allen Daten sicherstellen»):
 * the pulse curves kept on the device (flow/uhrkurve.js, `watch.curve.<id>`) are 2 KB each and only the newest 60 stay, so the card could never
 * count more than 60 workouts however often it was tapped. The one number the card needs, the beats the pulse fell in the first minute after the end,
 * is a few bytes: it is kept in its own small row `watch.recov.<id>` ({ key, day, drop, at }) that no curve limit touches. The row is device-only
 * like the curves (db.meta, never in a backup or the sync). `drop` is null when the watch measured nothing after the end (asked once, never again).
 * Pure helpers plus two small writers; no texts. tests/erholungspeicher.test.js.
 */
import { recoveryOf } from './pulsdiagramm.js';

export const RECOV_PREFIX = 'watch.recov.';
/** The newest rows kept (one row is about 100 bytes, so this is a few years of workouts). */
export const KEEP_RECOV = 1500;

/** The id of a workout from the key of its row (`watch.recov.<day>|<start>|<TYPE>`). */
export const recovId = (key) => String(key).slice(RECOV_PREFIX.length);

/** The row for one workout from its cleaned curve (uhrkurve.js cleanCurve) that was fetched WITH the time after the end; null without it. */
export function recovRow(id, c, now = new Date()) {
  if (!c || !(c.endMin > 0) || c.tailS == null || !(c.tailS > 0)) return null;
  const day = String(id).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const one = recoveryOf(c.curve, c.endMin)?.rows.find((x) => x.k === 1);
  return { key: RECOV_PREFIX + id, day, drop: one ? -one.d : null, at: now.toISOString() };
}

/** Keeps the row of one workout and drops the oldest days beyond KEEP_RECOV. Does nothing without a usable curve. */
export async function keepRecovery(db, id, c, now = new Date()) {
  const row = recovRow(id, c, now);
  if (!row) return false;
  await db.meta.put(row);
  const all = (await db.meta.where('key').startsWith(RECOV_PREFIX).toArray()).sort((a, b) => String(b.day).localeCompare(String(a.day)));
  for (const old of all.slice(KEEP_RECOV)) await db.meta.delete(old.key);
  return true;
}

/** The ids of the workouts the rows already know. */
export const knownIds = (rows = []) => new Set(rows.filter((r) => typeof r?.key === 'string' && r.key.startsWith(RECOV_PREFIX)).map((r) => recovId(r.key)));
