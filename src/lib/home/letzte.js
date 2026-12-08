/**
 * «Letzte Aktivität» on Heute (Noah 06.12.2026): the rules, pure (no database, no clock). The rows come from flow/abgeschlossen.js (Strava, the watch and the
 * ticked sports in one list, newest first). The newest row of today or before is shown: as a card for today and yesterday, as one quiet line for the days
 * before until a week, after that Heute shows nothing (the list stays under Training › Aktivitäten). Observation only: nothing is graded.
 */
import { daysBetween } from '../flow.js';

/** The card stands for the activity of today and of yesterday. */
export const CARD_DAYS = 1;
/** The quiet line stands up to this many days after the activity. */
export const LINE_DAYS = 7;

/** → { row, age (days), mode: 'card' | 'line' } or null (nothing done lately). */
export function letzte(rows = [], today) {
  const row = rows.find((r) => r?.day && r.day <= today);
  if (!row) return null;
  const age = daysBetween(row.day, today);
  return age <= CARD_DAYS ? { row, age, mode: 'card' } : age <= LINE_DAYS ? { row, age, mode: 'line' } : null;
}

const key = (r) => `${r.day} ${r.time ?? ''}`;
const fin = (v) => (Number.isFinite(v) && v > 0 ? v : null);

const same = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();

/**
 * The time before of the same sport (to look at next to this one), or null. A Strava activity compares with the Strava activity of the same type; a workout
 * of the watch (Noah «4.3» 06.12.2026) with the workout of the watch of the same type and the same name (Gym stays Gym); a tick has nothing to compare.
 */
export function before(rows = [], row) {
  if (!row || row.fromTick) return null;
  if (row.fromWatch) {
    if (!row.exType) return null;
    return rows.find((r) => r.fromWatch && same(r.exType, row.exType) && same(r.name, row.name) && r.id !== row.id && key(r) < key(row) && fin(r.movingS)) ?? null;
  }
  if (!row.type) return null;
  return rows.find((r) => !r.fromWatch && !r.fromTick && r.type === row.type && r.id !== row.id && key(r) < key(row) && fin(r.movingS)) ?? null;
}

/** The numbers of a row for the small tiles, in this order, only those that exist: [{ k: 'time' | 'km' | 'hm' | 'hr', v }]. */
export function tilesOf(row) {
  const out = [];
  if (fin(row.movingS)) out.push({ k: 'time', v: row.movingS });
  // a workout of the watch carries its way as exKm (Noah 07.12.2026: the indoor run showed no distance)
  const km = fin(row.km) ? row.km : row.fromWatch && fin(row.exKm) ? row.exKm : null;
  if (km != null) out.push({ k: 'km', v: km });
  if (row.hm != null && Number.isFinite(row.hm) && row.hm > 0) out.push({ k: 'hm', v: row.hm });
  if (fin(row.hrAvg)) out.push({ k: 'hr', v: row.hrAvg });
  return out.slice(0, 4);
}
