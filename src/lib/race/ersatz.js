/**
 * «Ersatzplan» in race mode (Noah «1a 2a 3a 4b 5b» 20.12.2026, `docs/decisions/ersatzplan-nacht.md`): what helps when «Hotels for tonight» finds no bed in reach.
 * Step 1 looks further (the known places around the evening target, then a live search around your position), step 2 is the nearest station with the next
 * train home, step 3 are two links that open a search of beds in the browser (Booking.com and Google Maps). Pure parts here, tested in tests/ersatz.test.js.
 */
import { distKm } from '../route.js';
import { buildStayQuery, parseStays } from '../vorschlaege/unterkunft.js';
import { fetchOverpass, overpassUrls } from '../route/pois.js';
import { exitStations } from './outside.js';

export const WIDE_KM = 60; // the known places around the evening target
export const LIVE_M = 30000; // the live search around your position

/** The nearest places to sleep around the evening target, before or after it (hotels, guest houses, hostels, campsites of the race's own list), nearest first. */
export function bedsAround({ pois = [], target, km = 0, rangeKm = WIDE_KM, n = 3 } = {}) {
  if (!target) return [];
  return pois
    .filter((p) => p.kind === 'sleep' && Number.isFinite(p.km) && p.km > km - 25 && Math.abs(p.km - target.km) <= rangeKm)
    .map((p) => ({ ...p, away: Math.round((p.km - target.km) * 10) / 10 }))
    .sort((a, b) => Math.abs(a.away) - Math.abs(b.away))
    .slice(0, n);
}

/** The station nearest to where you are (before or behind) → { ...station, off } with off = km along the route from you, or null. */
export function nearestStation(pois = [], km = 0) {
  const all = exitStations(pois, 3);
  if (!all.length) return null;
  const s = all.reduce((best, p) => (Math.abs(p.km - km) < Math.abs(best.km - km) ? p : best), all[0]);
  return { ...s, off: Math.round((s.km - km) * 10) / 10 };
}

const r3 = (x) => Math.round(Number(x) * 1000) / 1000; // about 100 m: enough to search, not an exact spot
const dayPlus = (day, n) => new Date(Date.parse(`${day}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);

/** A search of beds around a point on Booking.com for tonight (opens in the browser, only on a tap). */
export function bookingUrl({ lat, lon, day }) {
  const q = new URLSearchParams({ latitude: String(r3(lat)), longitude: String(r3(lon)), checkin: day, checkout: dayPlus(day, 1), group_adults: '1', no_rooms: '1' });
  return `https://www.booking.com/searchresults.html?${q}`;
}

/** The same on Google Maps: hotels around the point. */
export const mapsUrl = ({ lat, lon }) => `https://www.google.com/maps/search/hotel/@${r3(lat)},${r3(lon)},13z`;

/** Live search: the places to sleep within `around` metres of a point (the free Overpass servers) → [{ id, kind, name, lat, lon, phone, km }] nearest first, km as the crow flies. Throws a { why } error. */
export async function liveBeds(point, { around = LIVE_M, fetcher, n = 5 } = {}) {
  const a = [{ key: 'here', lat: point.lat, lon: point.lon }];
  const json = await fetchOverpass(buildStayQuery(a, { around }), { ...(fetcher ? { fetcher } : {}), urls: overpassUrls(a) });
  return parseStays(json)
    .map((s) => ({ ...s, km: Math.round(distKm(point, s) * 10) / 10 }))
    .sort((x, y) => x.km - y.km)
    .slice(0, n);
}
