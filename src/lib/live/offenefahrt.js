/**
 * «Angefangene Fahrt»: how old is the open ride, and is it a forgotten one? (Klicktest Tour-Reise 5.1, Noah 21.12.2026)
 * A ride is forgotten when its last sign of life is more than STALE_H hours ago, or when it is hardly a ride at all
 * (under 1 km) and more than an hour old. A forgotten ride keeps its three ways, but «Discard» is the main button,
 * and the line on Today leaves it out. A running recording is never forgotten. Pure, tested in tests/offenefahrt.test.js.
 */
import { localDay } from '../localday.js';

export const STALE_H = 12;
export const TINY_KM = 1;
export const TINY_H = 1;

/** The last sign of life of an open ride (ms): the pause, the last point, or the start. */
export const lastSign = (ride) => Math.max(Number(ride?.parked) || 0, Number(ride?.endAt) || 0, Number(ride?.startAt) || 0);

/** Forgotten? ride: the open recording row; now: ms; running: the recorder is on. */
export function staleRide(ride, now = Date.now(), running = false) {
  if (!ride || running) return false;
  const hours = (now - lastSign(ride)) / 3600e3;
  const km = Number(ride.km) || 0;
  return hours > STALE_H || (km < TINY_KM && hours > TINY_H);
}

/** On which day did the ride start, seen from today: 'today' | 'yesterday' | the day (YYYY-MM-DD). */
export function startDay(ride, now = Date.now()) {
  const d = localDay(new Date(Number(ride?.startAt) || now));
  const today = localDay(new Date(now));
  if (d === today) return 'today';
  return d === localDay(new Date(now - 864e5)) ? 'yesterday' : d;
}
