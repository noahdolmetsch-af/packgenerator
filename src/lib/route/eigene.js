/**
 * «Meine Route wie ein Vorschlag» (Noah «1 2 4 5» 16.12.2026, Idee 1): the route of a trip opens on the page of the tour suggestions, with
 * everything a suggestion has: the best start by weather, the slippery kilometres after rain, «Take a light», the places to eat for each day,
 * «doable on Sunday», snow, height and ground. For that the route of the trip is shaped like a tour of the suggestions (`tourOfTrip`).
 * The ground and the technique come from OpenStreetMap (one question, kept a month, as for a suggestion); until they are there the tour
 * has no `single` and says nothing about them. Pure; tested in tests/route-eigene.test.js.
 */
import { thinLine } from './pois.js';
import { condEstimate } from '../vorschlaege/osmtour.js';
import { crowKm } from '../vorschlaege/anreise.js';
import { stageDays, stageCuts } from '../stages.js';
import { sourceOfRoute } from './quelle.js';

export const OWN_PREFIX = 'own-';
/** The most points of the line on the page (the trip keeps up to 3000 bends; the page needs a shape, not every bend). */
export const OWN_LINE_MAX = 400;
/** The most heights of the profile (as a suggestion has about 330). */
export const OWN_ELE_N = 300;
/** The most letters of the ground strip (as a suggestion has about 60). */
export const OWN_CLS_N = 80;
/** A route that ends this close (km) to its start is a round trip. */
export const LOOP_KM = 1;

export const isOwnId = (id) => typeof id === 'string' && id.startsWith(OWN_PREFIX);
export const tripIdOf = (id) => (isOwnId(id) ? id.slice(OWN_PREFIX.length) : null);
export const ownIdOf = (trip) => `${OWN_PREFIX}${trip?.id}`;

/** The heights of the stored profile [[km, m], …] at n evenly spread places, [] without a usable profile. */
export function eleSeries(profile = [], km = 0, n = OWN_ELE_N) {
  const p = (Array.isArray(profile) ? profile : []).filter((x) => Array.isArray(x) && Number.isFinite(x[0]) && Number.isFinite(x[1]));
  if (p.length < 2 || !(km > 0)) return [];
  const last = p.at(-1)[0];
  if (!(last > 0)) return [];
  const out = [];
  let j = 0;
  for (let i = 0; i < n; i++) {
    const at = (last * i) / (n - 1);
    while (j < p.length - 2 && p[j + 1][0] < at) j++;
    const [a, ea] = p[j];
    const [b, eb] = p[j + 1];
    const f = b > a ? Math.max(0, Math.min(1, (at - a) / (b - a))) : 0;
    out.push(Math.round(ea + (eb - ea) * f));
  }
  return out;
}

/** The ground letters of OpenStreetMap (s, u, p, - for no way) shrunk to at most n letters; a gap takes the letter before it. */
export function clsOf(ground = '', n = OWN_CLS_N) {
  const g = String(ground);
  if (!g) return '';
  const size = Math.min(n, g.length);
  let out = '';
  let prev = 'p';
  for (let i = 0; i < size; i++) {
    const from = Math.floor((i * g.length) / size);
    const to = Math.max(from + 1, Math.floor(((i + 1) * g.length) / size));
    const cut = g.slice(from, to).replace(/-/g, '');
    const count = (c) => cut.split(c).length - 1;
    const best = ['s', 'u', 'p'].sort((a, b) => count(b) - count(a))[0];
    prev = cut ? best : prev;
    out += prev;
  }
  return out;
}

/** The technical level as a suggestion names it, from the hardest S entered in OpenStreetMap: ≤1 easy, 2 medium, 3 and more difficult; null when nothing is entered. */
export const techOf = (scaleMax) => (scaleMax == null ? null : scaleMax <= 1 ? 'easy' : scaleMax === 2 ? 'medium' : 'difficult');

/** Does the trip have a route the page can show? (a bicycle route with a line and a length) */
export const hasOwnRoute = (trip) => !!trip && Array.isArray(trip.route?.line) && trip.route.line.length > 1 && Number(trip.route.km) > 0;

/**
 * The route of a trip shaped like a tour of the suggestions; null when the trip has no usable route.
 * rec: the stored answer of OpenStreetMap (technik.js technikOf) or null while it is not there.
 */
export function tourOfTrip(trip, rec = null) {
  if (!hasOwnRoute(trip)) return null;
  const r = trip.route;
  const km = Math.round(Number(r.km) * 10) / 10;
  const up = Math.max(0, Math.round(Number(r.gainM) || 0));
  const down = Math.max(0, Math.round(Number(r.lossM) || up));
  const ele = eleSeries(r.profile, km);
  const line = thinLine(r.line, OWN_LINE_MAX);
  const first = line[0];
  const last = line.at(-1);
  const loop = !!first && !!last && crowKm(first, last) < LOOP_KM;
  const heights = ele.length ? ele : null;
  const peaks = (Array.isArray(r.profile) ? r.profile : []).map((x) => x?.[1]).filter(Number.isFinite); // the highest and lowest point of the stored profile, not of the evenly spread heights
  const known = rec && typeof rec.ground === 'string' && rec.ground.length > 0;
  return {
    id: ownIdOf(trip),
    src: 'own',
    tripId: trip.id,
    title: String(r.name || trip.title || trip.name || '').trim() || '–',
    km,
    up,
    down,
    lenM: Math.round(km * 1000),
    max: peaks.length ? Math.max(...peaks) : Number.isFinite(r.maxM) ? r.maxM : null,
    min: peaks.length ? Math.min(...peaks) : Number.isFinite(r.minM) ? r.minM : null,
    days: Math.max(1, Number(trip.days) || 1),
    // where the days of the trip end (km): the places to sleep are looked for there, not only at the start and the end (Noah 18.12.2026, Etappen)
    ...(stageDays(trip) > 1 ? { cuts: stageCuts({ ...trip, route: { ...r, km } }).slice(0, -1).filter((c) => Number.isFinite(c)) } : {}),
    kind: loop ? 'loop' : 'line',
    source: sourceOfRoute(r), // where the route came from (a Ride with GPS link, komoot), or null
    cond: condEstimate(km, up),
    est: true,
    tech: known ? techOf(rec.scaleMax) : null,
    region: null,
    line,
    ele: heights ?? [],
    ...(known ? { single: rec.single, unpaved: rec.unpaved, paved: rec.paved, cls: clsOf(rec.ground) } : {}),
  };
}
