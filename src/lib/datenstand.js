/**
 * «Stand» of the data (Noah 30.11.2026 «1-5a», Datenanalyse T-B «Datenbasis»): how far the data of a source reach.
 * Before, every card of «Frag deine Daten» guessed it from the last day on which ONE signal had a value, so a week without a ride
 * looked like old data («bis 16. Nov.» although Strava had been fetched on 27 Nov.). Now a source says when it was last fetched,
 * and the line under an answer never reaches back further than that. Pure rules: no database, no clock (days 'YYYY-MM-DD').
 *
 * Where the fetch times live: Fitbit/Google `settings.health.lastSync`, Strava `settings.strava.lastSync` (both ISO text).
 */

/** The sources whose fetch time is known. */
export const SOURCES = ['fitbit', 'strava'];

const isDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const dayOfStamp = (s) => (typeof s === 'string' && isDay(s.slice(0, 10)) ? s.slice(0, 10) : null);

/**
 * The day up to which a source is known: the later of the day it was last fetched and the last day with a value (a file import
 * brings values without a fetch). `lastSync`: ISO text or null; `lastValueDay`: the last day with a value of the signal or null.
 * The fetch day counts only when the source is connected, i.e. when it has a fetch time at all. → 'YYYY-MM-DD' or null.
 */
export function standDay({ lastSync = null, lastValueDay = null } = {}) {
  const a = dayOfStamp(lastSync);
  const b = isDay(lastValueDay) ? lastValueDay : null;
  if (a && b) return a > b ? a : b;
  return a ?? b;
}

/**
 * The line under an answer: 'today' (nothing is known), 'up to today', 'up to yesterday' or the day itself.
 * → { kind: 'none' | 'today' | 'yesterday' | 'day', day }.
 */
export function standKind(day, today, addDays) {
  if (!isDay(day) || !isDay(today)) return { kind: 'none', day: null };
  if (day >= today) return { kind: 'today', day: today };
  if (day === addDays(today, -1)) return { kind: 'yesterday', day };
  return { kind: 'day', day };
}
