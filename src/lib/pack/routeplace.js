/**
 * The weather place of a trip that has a route but no place (Noah «a» 29.12.2026, Runde 7, Wetter): the start of the
 * route. A route from a file gives its start as a place on the spot (TripRoute); a route that came another way (a saved
 * tour, a suggestion, a copy) did not, so Pack showed the weather of the month next to a forecast along the route.
 */
import { t } from '../i18n.svelte.js';

/** route → { name, lat, lon } or null without a usable start. */
export function routePlace(route) {
  const s = route?.start;
  if (!s || !Number.isFinite(s.lat) || !Number.isFinite(s.lon)) return null;
  return { name: route.name ? t('Start of {name}', { name: route.name }) : t('Route start'), lat: s.lat, lon: s.lon };
}

/** Does this trip need the place from its route? A route with a start, no place, a start date. */
export const needsRoutePlace = (trip) => !!trip && !trip.place && !!trip.startDate && !!routePlace(trip.route);
