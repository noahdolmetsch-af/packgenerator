/**
 * «Strecke an den Edge schicken» (Noah «3a» 09.12.2026, Liste nach dem 21.12., aufgehoben 12.12.): the one FIT course of
 * the Live-Karte for the Edge 850 and 1040: the route, the places on the way (shops, food, petrol stations, water) and
 * every turn as a named course point, so the Edge shows an arrow and says «Left turn» with the phone off. The same
 * course the route page writes (GpxStops.svelte, «FIT course»), only without the choices: the standard kinds and the
 * turns always in. Pure, tested in tests/edgecourse.test.js.
 */
import { stopsOf, STOP_KINDS_STD } from '../gpxstops.js';
import { toFit, pointsOf } from '../unterwegs/umwandeln.js';
import { lineKm } from '../race/race.js';
import { turnsOf } from './turns.js';
import { turnPlaces, withTurns, COURSE_ALL_MAX } from './garminturns.js';

/**
 * route: { line [[lat, lon]], name }, points: the places of the page ([{ lat, lon, name, kind, km? }]),
 * kindName(kind) → name for a place without one, text(key, vars) → t() for the turn names.
 * → { bytes, places, turns, cut } or null without a route of two points.
 */
export function edgeCourse(route, points = [], { name = '', kindName = (k) => k, text = (k) => k } = {}) {
  if (!(route?.line?.length > 1)) return null;
  const stops = stopsOf(points, { kinds: STOP_KINDS_STD }).map((p) => ({ ...p, name: p.name || kindName(p.kind) }));
  const course = withTurns(stops, turnPlaces(turnsOf(lineKm(route)), text));
  const bytes = toFit(pointsOf(route), name || route.name || '', { coursePoints: course.places, coursePointsMax: COURSE_ALL_MAX });
  return { bytes, places: Math.min(stops.length, 100), turns: course.turns, cut: course.cut };
}
