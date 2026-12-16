/**
 * «Tour-Karte mit Symbol» (Noah «1-5a» 13.12.2026, Idee 4): which small picture a planned trip's card gets.
 * One word per trip: ski (area ski), event (a race or event with prep), hike (hiking), trip (travel/weekend or several days),
 * ride (a day ride). Only decoration; the name and the numbers next to it say the same.
 */
import { isEvent } from '../care.js';

export function tourArt(trip, days = 1) {
  const d = trip?.domain;
  if (d === 'ski') return 'ski';
  if (isEvent(trip)) return 'event';
  if (d === 'hiking') return 'hike';
  if (d === 'travel' || d === 'weekend') return 'trip';
  return days > 1 ? 'trip' : 'ride';
}

/** The ring of «ready»: share of the packed things in 0..1 (no entries: null, no ring). */
export function bereit(entries) {
  const list = Array.isArray(entries) ? entries : [];
  if (!list.length) return null;
  return list.filter((e) => e.packed).length / list.length;
}
