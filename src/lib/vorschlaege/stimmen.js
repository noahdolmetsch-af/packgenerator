/**
 * «Weitere Stimmen» (Noah 17.12.2026 «1a und b 2a 3a 4b ja 5a», Baustein E «Quellen» der Tourenplanung): other places that know the same
 * ground. Only links, nothing is read from them and nothing is stored (Komoot, Ride with GPS and Outdooractive have no free interface).
 * The place in a link is the start of the tour, rounded to two places (about 1 km), so an own route that starts at home does not give its door away.
 * Pure functions, tested in tests/vorschlaege-stimmen.test.js.
 */
import { komootFindUrl } from '../komoot.js';

/** A position as [lat, lon] rounded to two places, or null. */
export function startOf(tour) {
  const p = tour?.line?.[0];
  const lat = Number(p?.[0]);
  const lon = Number(p?.[1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return [Math.round(lat * 100) / 100, Math.round(lon * 100) / 100];
}

/**
 * The links for an open tour: [{ id, name, sub, href }]. The original of a catalogue tour has its own button («View original»), so it is not repeated here.
 * name and sub are English texts for t(); the order is stable.
 * sport 'ski' (ski tour suggestions, Noah 20.12.2026 «ich sehe weitere stimmen nicht»): Komoot for ski tours and the map; the swisstopo map,
 * the SAC portal and White Risk stand on the ski route page already, and Waymarked Trails has no ski tours.
 */
export function stimmenOf(tour, sport = 'mtb') {
  const at = startOf(tour);
  if (!at) return [];
  const [lat, lon] = at;
  const out = [];
  if (sport === 'ski') {
    out.push({ id: 'komoot', name: 'Komoot', sub: 'Ski tours that others made near the start', href: komootFindUrl({ lat, lon }, { key: 'skitour' }) });
    out.push({ id: 'osmmap', name: 'OpenStreetMap map', sub: 'The map around the start', href: `https://www.openstreetmap.org/#map=13/${lat}/${lon}` });
    return out;
  }
  out.push({ id: 'komoot', name: 'Komoot', sub: 'Tours that other riders made near the start', href: komootFindUrl({ lat, lon }, { key: 'mtb' }) });
  out.push({ id: 'waymarked', name: 'Waymarked Trails', sub: 'Marked mountain bike routes around the start', href: `https://mtb.waymarkedtrails.org/#?map=13!${lat}!${lon}` });
  out.push({ id: 'osmmap', name: 'OpenStreetMap map', sub: 'The map around the start', href: `https://www.openstreetmap.org/#map=13/${lat}/${lon}` });
  return out;
}
