/**
 * «Passt die Tour zu mir?» of the tour suggestions (Noah 06.12.2026): the tour next to your own last rides and your own pace.
 * Only what the app already knows is read (the rides of the pace setting with km, climb and moving time); nothing new is kept or sent.
 * The verdict is a word, never a block: a tour that is much more than your longest ride is «a big step», and every number stays visible.
 * Pure, tested in tests/passtmir.test.js.
 */
import { uniqueRides } from '../pace.js';
import { hoursOf } from './regeln.js';

export const DAYS = 90; // the rides of these last days
export const MIN_RIDES = 2; // fewer rides say too little
export const MIN_KM = 10; // a short trip around the corner is no measure

/** The calendar day n days before an ISO day (UTC noon, no summer-time slip). */
export const dayBefore = (day, n) => new Date(Date.parse(`${day}T12:00:00Z`) - n * 864e5).toISOString().slice(0, 10);

const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : 0;
};

/** The rides that count: of the last DAYS days, at least MIN_KM, the ones you did not switch off. */
export function lastRides(rides = [], today) {
  const from = dayBefore(today, DAYS);
  return uniqueRides(rides).filter((r) => r.use !== false && r.km >= MIN_KM && r.date && r.date >= from && r.date <= today);
}

/**
 * The tour next to you: { hours, stdHours, mine, n, longest: { km, gainM }, typical: { km, gainM }, ratio, verdict }.
 * verdict: 'none' (too few rides) | 'less' (clearly less than your longest) | 'fits' | 'more' (up to half more) | 'big' (over half more).
 * ratio: the bigger of km and climb against your longest ride (1 = as long as your longest).
 */
export function passtMir(tour, { rides = [], pace = null, today }) {
  const hours = hoursOf(tour, pace);
  const stdHours = hoursOf(tour, null);
  const base = { hours, stdHours, mine: !!pace?.mine, n: 0, longest: null, typical: null, ratio: null, verdict: 'none' };
  const list = lastRides(rides, today);
  if (list.length < MIN_RIDES) return { ...base, n: list.length };
  const km = list.map((r) => r.km);
  const gain = list.map((r) => Number(r.gainM) || 0);
  const longestKm = Math.max(...km);
  const longestGain = Math.max(...gain, 0);
  const longest = { km: Math.round(longestKm), gainM: Math.round(longestGain) };
  const typical = { km: Math.round(median(km)), gainM: Math.round(median(gain)) };
  const ratio = Math.max(tour.km / longestKm, longestGain > 100 ? (tour.up ?? 0) / longestGain : 0);
  const verdict = ratio <= 0.8 ? 'less' : ratio <= 1.15 ? 'fits' : ratio <= 1.5 ? 'more' : 'big';
  return { ...base, n: list.length, longest, typical, ratio: Math.round(ratio * 100) / 100, verdict };
}
