/**
 * «Neue Tour» asks for the route under the sport (Noah 05.12.2026 «1a 2a 3a 4a 5a»): the suggestions of the app that fit the chosen sport.
 * Pure; tested in tests/routenblock.test.js. The kinds of a tour are the ones of the page «Tour suggestions» (regeln.js artsOf).
 *   Cycling: all · Gravel: gravel and paths · Cross country: single trail · Downhill: downhill · Bikepacking: tours of several days.
 * The other sports (ski touring, hiking) have no bike routes here: their own sources plug into the same block (RouteBlock.svelte).
 */
import { artsOf } from '../vorschlaege/regeln.js';

/** The bike sports with routes, and the kind of route each one wants (null = all, 'multi' = several days). */
export const ROUTE_KIND = { cycling: null, gravel: 'gravel', xc: 'trail', downhill: 'downhill', bikepacking: 'multi' };

/** Does this sport get the route block with bike routes? (A sport of the bike area without a sport, e.g. from a template, counts as cycling.) */
export const hasBikeRoutes = (sport) => sport == null || sport in ROUTE_KIND;

/** The tours that fit a sport, in the order they came (the caller sorts: nearest first). */
export function routesForSport(tours = [], sport = 'cycling') {
  const kind = ROUTE_KIND[sport] ?? null;
  if (kind === null) return tours;
  if (kind === 'multi') return tours.filter((x) => (Number(x?.days) || 1) >= 2);
  // downhill: the one tour kind «descent» and the one-way tours that mostly go down (at least 2.5 times the climb, at least 300 m)
  if (kind === 'downhill') return tours.filter((x) => (Number(x?.days) || 1) < 2 && (artsOf(x).includes('downhill') || ((x?.down ?? 0) >= 300 && (x?.down ?? 0) >= 2.5 * Math.max(x?.up ?? 0, 1))));
  return tours.filter((x) => (Number(x?.days) || 1) < 2 && artsOf(x).includes(kind));
}

/**
 * The order of the routes of a sport: what Noah's page «Tour suggestions» prefers first (fitness «difficult», no snow likely), then the rest,
 * snow-bound ones last; inside a group the order stays (the caller sorted nearest first). snowLikely(tour) tells the snow rule.
 */
export function orderRoutes(tours = [], snowLikely = () => false) {
  const rank = (x) => (snowLikely(x) ? 2 : 0) + (x?.cond === 'difficult' ? 0 : 1);
  return tours.map((x, i) => [x, rank(x), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map((e) => e[0]);
}

/** «3 h 10» from hours: minutes in steps of ten, like the riding time on the tour page. Returns { h, min }. */
export function hoursParts(hours) {
  const total = Math.max(10, Math.round((hours * 60) / 10) * 10);
  return { h: Math.floor(total / 60), min: total % 60 };
}

/**
 * What a tap on «Take this route» puts into the window: { route, name, start, days, hours, fromTour, note }.
 * own = a route of your own trips (src 'own'), else a tour of the suggestions (planDefaults gives the best weather day).
 * The pure parts come in as functions so this file stays free of the data and the weather: pick = { route, name, start, days } of the row.
 */
export function chosenOf(row, { route, name, start, days, hours = null }) {
  const own = row?.src === 'own';
  return {
    route,
    name: String(name ?? '').trim(),
    start: start || '',
    days: Math.max(1, Number(days) || 1),
    hours: Number.isFinite(hours) && hours > 0 ? Math.round(hours * 10) / 10 : null,
    fromTour: own ? null : row?.id ?? null,
    id: row?.id ?? null,
    src: row?.src ?? 'app',
  };
}

/**
 * The fields of a trip that come from the chosen route (ctxFields of the window): the route itself, the start as the weather place,
 * the tour it comes from. Nothing when no route is chosen.
 */
export function routeFields(chosen, startName = (n) => n) {
  const r = chosen?.route;
  if (!r) return {};
  return {
    route: r,
    ...(r.start ? { place: { name: startName(r.name || chosen.name || ''), ...r.start } } : {}),
    ...(chosen.fromTour ? { fromTour: chosen.fromTour } : {}),
  };
}
