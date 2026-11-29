/**
 * «Gemeinden abhaken» Paket 4 (Noah 27.11.2026 «4a»): the journey of a tour from the real timetable, on a tap. The list shows an estimate
 * (anreise.js: a rough guess); a tap on «Show the timetable» asks the free timetable (transport.opendata.ch, no account) once for the next trains:
 *   - there: from the station nearest home to the station nearest the start of the tour;
 *   - back:  for a tour that ends elsewhere, from the station nearest its end to the station nearest home (a loop ends where it started).
 * Only the places of home, start and end leave the device, nothing in the background. The answers are kept per day in memory.
 * Pure helpers plus askTourTrains (a fetcher is passed in). Tested in tests/fahrplan.test.js.
 */
import { stationsUrl, connectionsUrl, nearestStation, parseConnections, TRAINS } from '../unterwegs/heimweg.js';

const fin = (v) => Number.isFinite(Number(v));
const ok = (p) => !!p && fin(p.lat) && fin(p.lon);
const pt = (p) => ({ lat: Number(p.lat), lon: Number(p.lon) });

async function getJson(fetcher, url) {
  let res;
  try {
    res = await fetcher(url);
  } catch {
    throw new Error('failed');
  }
  if (res.status === 429 || res.status === 503) throw new Error('busy');
  if (!res.ok) throw new Error('failed');
  try {
    return await res.json();
  } catch {
    throw new Error('failed');
  }
}

/**
 * The next trains between the stations nearest to two places { lat, lon }.
 * → { from, to, trains: [connection], same } (same: both places share a station, no train needed); throws 'nostation', 'busy', 'failed'.
 */
export async function trainsBetween(a, b, { fetcher = fetch } = {}) {
  if (!ok(a) || !ok(b)) throw new Error('nostation');
  const [x, y] = await Promise.all([getJson(fetcher, stationsUrl(pt(a))), getJson(fetcher, stationsUrl(pt(b)))]);
  const from = nearestStation(x);
  const to = nearestStation(y);
  if (!from || !to) throw new Error('nostation');
  if ((from.id && from.id === to.id) || (!from.id && from.name === to.name)) return { from, to, trains: [], same: true };
  const trains = parseConnections(await getJson(fetcher, connectionsUrl(from.id ?? from.name, to.id ?? to.name))).slice(0, TRAINS);
  return { from, to, trains, same: false };
}

/** The start and the end of a tour line as { lat, lon }, and whether you need a way back from another place. */
export function endsOfTour(tour) {
  const line = tour?.line ?? [];
  if (line.length < 2) return null;
  const start = { lat: line[0][0], lon: line[0][1] };
  const end = { lat: line.at(-1)[0], lon: line.at(-1)[1] };
  return { start, end, oneWay: tour.kind === 'oneway' || tour.kind === 'descent' };
}

const KEPT = new Map();
export const clearFahrplan = () => KEPT.clear();

/**
 * The trains for a tour from home: { out, back } with out = trainsBetween(home, start) and back = trainsBetween(end, home) for a one-way tour
 * (null for a loop). The same question on the same day is answered from memory. Throws like trainsBetween.
 */
export async function askTourTrains(tour, home, { fetcher = fetch, day = '' } = {}) {
  const e = endsOfTour(tour);
  if (!e || !ok(home)) throw new Error('nostation');
  const key = `${day}|${home.lat},${home.lon}|${tour.id}`;
  if (day && KEPT.has(key)) return KEPT.get(key);
  const [out, back] = await Promise.all([trainsBetween(home, e.start, { fetcher }), e.oneWay ? trainsBetween(e.end, home, { fetcher }) : Promise.resolve(null)]);
  const r = { out, back };
  if (day) KEPT.set(key, r);
  return r;
}
