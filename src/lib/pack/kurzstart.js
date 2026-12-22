/**
 * Klicktest Tour-Reise 3.3 (Noah «a», dann «c» 21.12.2026): a tour of up to 4 hours that starts as a copy of a long last trip
 * comes with 50 items. The «Tagestour» start is the standard list plus the weather, the one a day ride has (dayride.js).
 * Pure helpers; the swap itself is in Pack.svelte (shortStart), with Undo.
 */
export const SHORT_HOURS = 4;
export const LONG_LIST = 30;

/** One day, riding up to 4 hours (no hours given: not short). */
export const isShortTour = (days, hours) => (Number(days) || 1) <= 1 && Number(hours) > 0 && Number(hours) <= SHORT_HOURS;

/** A short tour that took a long list from the last trip, nothing packed yet: the swap is offered. */
export function longListOnShortTour(trip) {
  if (!trip || trip.templateId || !trip.copiedFrom) return false;
  if (!isShortTour(trip.days, trip.hours) || (trip.overnight && trip.overnight !== 'none')) return false;
  const entries = trip.entries ?? [];
  return entries.length > LONG_LIST && !entries.some((e) => e.packed);
}
