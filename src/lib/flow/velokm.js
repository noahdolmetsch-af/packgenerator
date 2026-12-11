/**
 * «Welches Velo, wie viele Kilometer?» (Noah 07.12.2026 «1-5a», 10.12.2026 «1-7 alle umsetzen», Thread «App reagiert auf jeden Haken»):
 * after a tick of «Velo draussen» by hand the page «Geschafft» asks, freely and skippable, which bike and how many km. The answer is ONE
 * entry in the ride ledger (kmBook: source hand, kind ride, with `tickId` = the tick); the tick keeps `kmId`. Undo of the answer or of the
 * tick takes the entry back. A ride that Strava brings is never touched by this: the import finds a same-day ride within 1 km as known.
 * Pure rules; the database side is velokmdb.js, the page part is VeloKm.svelte.
 */
import { makeEntry } from '../kmbook.js';

/** The longest ride that can be typed, in km. */
export const MAX_KM = 1000;

/** The km typed by hand: «32», «32.5», «32,5», «32 km»; 0.1 to 1000, one decimal. Anything else is null. */
export function parseKm(text) {
  const m = /^\s*(\d{1,4}(?:[.,]\d{1,2})?)\s*(?:km)?\s*$/i.exec(String(text ?? ''));
  if (!m) return null;
  const n = Math.round(Number(m[1].replace(',', '.')) * 10) / 10;
  return n >= 0.1 && n <= MAX_KM ? n : null;
}

/** The sport asks only for a ride on the bike: «Velo draussen». */
export const isRide = (act) => !!act && (act.id === 'bike' || act.icon === 'bike');

/** Whether the question is offered for this tick: a ride ticked by hand or with the stopwatch, not yet answered. */
export const canAskKm = (entry, act) => !!entry && isRide(act) && !entry.kmId && !['strava', 'commute', 'fitbit'].includes(entry.via);

/** The bike that is offered first: the one of the last answer (id), else the only bike, else none. */
export function firstBike(bikes = [], lastId = null) {
  if (lastId && bikes.some((b) => b.id === lastId)) return lastId;
  return bikes.length === 1 ? bikes[0].id : null;
}

/** The ledger entry for a tick: a ride by hand on the day of the tick. null when the bike or the km are missing. */
export function kmEntryFor({ entry, bikeId, km, name = '' }, now = new Date()) {
  const n = typeof km === 'number' ? km : parseKm(km);
  if (!entry || !bikeId || n == null) return null;
  return makeEntry({ bikeId, date: entry.day, km: n, kind: 'ride', source: 'hand', by: 'user', sure: 'user', name, tickId: entry.id }, now);
}
