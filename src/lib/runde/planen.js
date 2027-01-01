/**
 * «Runde für mich»: «Als Tour planen». Makes a Quick start trip (the bike you rode last, the standard items, the weather) and puts
 * the round on it as its route, then opens the packing list and offers Undo for a moment. Same steps as the surprise round.
 * Needs the database and the app's own helpers, so it is not tested in tests/runde.test.js; the walk is tests/e2e/runde-fuer-mich.spec.js.
 */
import { sortBikes } from '../bikes.js';
import { quickStart } from '../quickstart.js';
import { freeTitle } from '../dayride.js';
import { routeStats } from '../route.js';
import { switchTrip } from '../nav.js';
import { offerDone } from '../ui/rename.svelte.js';
import { homeForecast } from '../home-weather.js';
import { gpxOfRound } from '../ueberraschung.js';
import { ownIdOf } from '../route/eigene.js';

/**
 * opts: { trips (the stored trips), name (the title), note (the sentence of the Undo bar), to ('pack': the packing list, or 'route': the page of the route
 * with everything a tour suggestion has, «Meine Route wie ein Vorschlag», Noah 23.12.2026 «c Beides nacheinander»),
 * day (YYYY-MM-DD: the tour stands on that day and its packing weather is the forecast of that day; default today; «Fenster der Woche», Noah «1-5a» 01.01.2027),
 * hours (riding hours of the tour; default from the round) }.
 * round may be null («Fenster der Woche» when no router answered): the tour is made without a route and keeps its own name.
 * → 'planned', or 'nobike' when no bike exists yet (nothing was made).
 */
export async function planRound(db, round, { trips = [], name, note, to = 'pack', day = null, hours = null }) {
  const all = trips.map((x) => ({ ...x }));
  const bikes = sortBikes((await db.bikes.toArray()).map((b) => ({ ...b })));
  const items = await db.items.toArray();
  const forecast = navigator.onLine ? await homeForecast(db).catch(() => null) : null;
  // a day ahead: «now» is noon of that day, so the trip starts then, is named after it and takes the weather of it
  const trip = await quickStart(db, { trips: all, bikes, items, forecast, ...(day ? { now: new Date(`${day}T12:00:00`) } : {}) });
  if (!trip) return 'nobike';
  const data = round ? gpxOfRound(round, name) : null;
  const route = data ? { ...routeStats(data, 'runde.gpx'), wpts: [] } : null;
  const hrs = hours ?? (round ? Math.max(1, Math.round((round.min || 120) / 30) / 2) : null);
  await db.trips.update(trip.id, { ...(round ? { title: freeTitle(name, all) } : {}), ...(hrs ? { hours: hrs } : {}), ...(route ? { route } : {}) });
  switchTrip(trip.id, to === 'route' && route ? `#/trips/vorschlaege/${ownIdOf(trip)}` : '#/pack');
  offerDone(note, () => db.trips.delete(trip.id));
  return 'planned';
}
