/**
 * «Rennen gefahren» (Noah 10.12.2026 «1-7 alle umsetzen», 12.12.2026 «ja», Thread «App reagiert auf jeden Haken»): the one tick of the race itself.
 * It lives in the stored race (`ridden`: the day of the tick, `null` = not ticked), so it is in the backup like every other field of the race and
 * needs no new table. Pure: no database, no clock inside, the texts go through t(). Tested in tests/race-ridden.test.js.
 */
import { t, num } from '../i18n.svelte.js';

/** The tick can be set from the first day of the race on (the start day counts). */
export const canTick = (trip, today) => !!trip?.startDate && !!today && trip.startDate <= today;

/** The day of the tick as stored, '' when there is none (a broken value counts as none). */
export const riddenDay = (stored) => (typeof stored?.ridden === 'string' && /^\d{4}-\d\d-\d\d$/.test(stored.ridden) ? stored.ridden : '');

/** One calm sentence from the own numbers of the race (km of the route, days of the trip); no number, no sentence about numbers. */
export function riddenSatz({ km = 0, days = 1 } = {}) {
  const k = Math.round(Number(km) || 0);
  const d = Math.max(1, Math.round(Number(days) || 1));
  if (k > 0 && d > 1) return t('Race ridden: {km} km in {n} days. Rest well; the look back waits until you feel like it.', { km: num(k), n: d });
  if (k > 0) return t('Race ridden: {km} km in one day. Rest well; the look back waits until you feel like it.', { km: num(k) });
  return t('Race ridden. Rest well; the look back waits until you feel like it.');
}
