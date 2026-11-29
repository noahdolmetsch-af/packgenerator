/**
 * «Tourenvorschläge»: «Plan as a trip» (Noah 29.11.2026 «4a»): a suggested tour becomes a trip with its route, the best weather day as the
 * start and the packing list ready. Pure parts tested in tests/vorschlaege.test.js; the page does the writes (PlanSheet, db.trips).
 */
import { newTrip } from '../trips.js';
import { kindOf } from '../bikekind.js';
import { activeBikes } from '../bikeretire.js';
import { sortBikes } from '../bikes.js';
import { fineOfTour, coarseOfTour } from './steil.js';
import { bestDay, dateOfChoice } from './wetter.js';

export const sourceUrl = (tour) => (tour?.src === 'osm' ? `https://www.openstreetmap.org/relation/${tour.rel}` : `https://map.schweizmobil.ch/?trackId=${tour?.route}`);
const r5 = (v) => Math.round(v * 1e5) / 1e5;

/** The route of a trip, as a GPX file would give it: { name, km, gainM, lossM, maxM, start, end, line, profile, profileFine, file, source }. */
export function routeOfTour(tour) {
  const line = (tour?.line ?? []).map(([a, b]) => [r5(a), r5(b)]);
  const first = line[0];
  const last = line.at(-1);
  return {
    name: tour.title,
    km: tour.km,
    gainM: tour.up,
    lossM: tour.down,
    maxM: tour.max ?? null,
    start: first ? { lat: first[0], lon: first[1] } : null,
    end: last ? { lat: last[0], lon: last[1] } : null,
    line,
    profile: coarseOfTour(tour).map(([k, m]) => [Math.round(k * 100) / 100, m]),
    profileFine: fineOfTour(tour),
    file: '',
    source: 'schweizmobil',
  };
}

/** The suggestions of the form: { name, start, days, why } — the best weather day of the next days, else the next weekend; days from the tour. */
export function planDefaults(tour, wx, today) {
  const best = bestDay(tour, wx, today);
  const start = best?.date ?? dateOfChoice('weekend', today);
  return { name: tour.title, start, days: Math.max(1, Number(tour.days) || 1), why: best ? best.level : null };
}

/** The trip for a tour: newTrip (bike, bags, packing list) plus the route and a note with the source. fromTour tells a second tap that it is planned. */
export function tripFromTour(tour, { name, start, days, bike }, trips, items, now = Date.now()) {
  const base = newTrip({ title: name || tour.title, startDate: start || null, days, bike }, trips, items, now);
  return { ...base, idea: !start, route: routeOfTour(tour), fromTour: tour.id, note: `${tour.title} ${sourceUrl(tour)}` };
}

/** The open trip made from this tour (not past), or null. */
export const plannedOf = (trips = [], tour, today) =>
  trips.find((x) => x.fromTour === tour?.id && (!x.startDate || x.startDate >= today)) ?? null;

/** The bikes for the form: the active ones, mountain bikes first (the tours are made for one), the first is the one that is chosen. */
export const bikesForTour = (bikes = []) => {
  const act = sortBikes(activeBikes(bikes));
  return [...act.filter((b) => kindOf(b) === 'mtb'), ...act.filter((b) => kindOf(b) !== 'mtb')];
};
