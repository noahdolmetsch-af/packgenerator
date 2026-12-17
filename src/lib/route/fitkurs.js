/**
 * «An den Edge schicken» for every tour (Noah «1 2 4 5» 16.12.2026, Idee 5): the FIT course of a line with the places for a stop and the turns as
 * course points, built the same way as in GpxStops.svelte (route card, Verpflegung, race map) and the live map, so the Edge says «Water in 12 km»
 * and shows an arrow before a turn. Used by the suggestion page (also for an own route) and the cards of «Round for me».
 * Pure; tested in tests/fitkurs.test.js. The file is only made and saved on the device; nothing is sent anywhere.
 */
import { toFit } from '../unterwegs/umwandeln.js';
import { lineKm } from '../race/race.js';
import { turnsOf } from '../live/turns.js';
import { turnPlaces, withTurns, COURSE_ALL_MAX } from '../live/garminturns.js';
import { stopsOf } from '../gpxstops.js';

/** The line [[lat, lon, ele?]] with the heights of a series `ele` laid over it (when the line has none). */
export function pointsWithEle(line = [], ele = null) {
  const n = Array.isArray(ele) ? ele.length : 0;
  return line.map((p, i) => ({ lat: Number(p[0]), lon: Number(p[1]), ele: Number.isFinite(p[2]) ? Number(p[2]) : n ? Number(ele[Math.min(n - 1, Math.round((i / Math.max(1, line.length - 1)) * (n - 1)))]) : null }));
}

/**
 * What goes into the course: { places (the list for toFit), turns, cut, stops }.
 * stops: [{ lat, lon, name, kind }] as stopsOf of gpxstops.js; text(key, vars): the translation of the app for the names of the turns.
 */
export function courseParts({ line = [], km = 0, stops = [], text = (k) => k } = {}) {
  const places = stopsOf(stops);
  const turns = line.length > 1 ? turnPlaces(turnsOf(lineKm({ line, km })), text) : [];
  const course = withTurns(places, turns);
  return { ...course, stops: places.length };
}

/** The FIT bytes of the course, or null when the line is too short. */
export function courseBytes({ line = [], ele = null, km = 0, name = '', stops = [], text } = {}) {
  if (line.length < 2) return null;
  const parts = courseParts({ line, km, stops, text });
  return { bytes: toFit(pointsWithEle(line, ele), name, { coursePoints: parts.places, coursePointsMax: COURSE_ALL_MAX }), ...parts };
}
