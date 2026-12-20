/**
 * «Höhenprofil und Karte gemeinsam bewegen» (Noah 20.12.2026: «wenn ich im Höhenprofil entlang der Strecke
 * die Maus bewege, soll sich auch der Punkt auf der Karte gleichzeitig mit verschieben … überall, auf allen
 * Karten»). The one place that turns the km under the finger or the mouse in a profile into the spot on the
 * map, and a zoomed stretch of the profile into the same stretch of the line. Every map next to a profile
 * reads it (ui/StaticMap, review/TourMap, map/MapView), so the dot looks and sits the same everywhere.
 * The line's own length is scaled to route.km (the GPX distance), so the dot stands where the profile's km says.
 */
import { lineKm } from '../race/race.js';
import { placeAt, stretch } from './maplib.js';

/** The points of a route with their km: [{ lat, lon, km }] ([] without a line). */
export const kmPoints = (route) => lineKm(route);

/** The points of a bare line [[lat, lon], …] scaled to km (the route's distance; null keeps the line's own length). */
export const kmPointsOf = (line, km = null) => lineKm({ line, km });

/** The spot on the map at km of the profile: { lat, lon } or null (no km, no line). */
export function spotAt(pts, km) {
  if (km == null || !Number.isFinite(Number(km)) || !(pts?.length > 1)) return null;
  const p = placeAt(pts, Number(km));
  return p ? { lat: p.lat, lon: p.lon } : null;
}

/** The stretch of the line a zoomed profile shows ({ from, to } in km): [[lat, lon], …], or null for the whole route. */
export function stretchOf(pts, view) {
  if (!view || !(pts?.length > 1) || !(view.to > view.from)) return null;
  const s = stretch(pts, view.from, view.to);
  return s.length > 1 ? s : null;
}
