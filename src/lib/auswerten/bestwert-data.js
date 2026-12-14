/**
 * «Neue Bestwerte» (Noah 13.12.2026): the days with a resting pulse or an HFV, read from the database for bestwert.js (the in-app sentence) and for
 * the numbers of the phone message (push/schedule.js). Only the two values per day; the whole history, because a record needs all of it.
 */

import { bestsToday } from './bestwert.js';
import { shiftDays } from '../daymath.js';

const fin = (v) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);

/** → [{ date, rhr, hrv }] oldest first, only days with at least one of the two values. d: the database (db.js). */
export async function loadBestRows(d) {
  if (!d?.healthDays) return [];
  const rows = await d.healthDays.toArray();
  return rows
    .filter((r) => r?.date)
    .map((r) => ({ date: r.date, rhr: fin(r.restingHr), hrv: fin(r.hrvMs) }))
    .filter((r) => r.rhr != null || r.hrv != null)
    .sort((a, b) => (a.date < b.date ? -1 : 1));
}

/** The rows as the day table bestwert.js reads: Map day → { rhr, hrv }. */
export const bestTable = (rows) => new Map((rows ?? []).filter((r) => r?.date).map((r) => [r.date, { rhr: r.rhr, hrv: r.hrv }]));

/** How far back the hint on Heute looks (13 months: the start of the app stays light; a «never before» there says «for over a year»). */
export const HINT_LOOK_DAYS = 400;

/**
 * The best of today for the hint line on Heute (Noah 13.12.2026), or null: { kind: 'best', key, value, day, since, record }.
 * The days are read only when today has a resting pulse or an HFV.
 */
export async function loadBestHint(d, today) {
  if (!d?.healthDays) return null;
  const row = await d.healthDays.where('date').equals(today).first();
  if (!fin(row?.restingHr) && !fin(row?.hrvMs)) return null;
  const rows = await d.healthDays.where('date').between(shiftDays(today, -HINT_LOOK_DAYS), today, true, true).toArray();
  const table = bestTable(
    rows.map((r) => ({ date: r.date, rhr: fin(r.restingHr), hrv: fin(r.hrvMs) })),
  );
  const b = bestsToday(table, today, 0)[0];
  return b ? { kind: 'best', ...b } : null;
}
