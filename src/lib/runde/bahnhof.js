/**
 * «Runde für mich», start at the station (Noah «1 2 4 5» 16.12.2026, Idee 4: «Zug hin, Velo heim»): you take the train out, the round is a ride
 * from a railway station back home, not a loop. The stations around home come from OpenStreetMap through the free Overpass servers (one question
 * for the whole area, kept on this device for 60 days in db.meta `runde.bahnhof.<place>`, not in backups). The ride is station → a point beside
 * the straight way → home, so it is not the way the train goes. The stations that fit the wanted length are tried, a direction at most twice.
 * The train itself comes from the public timetable by names only (fahrplan.js, the home station you chose once). Pure functions plus
 * loadStations and trainTo (take a fetcher for tests). Tested in tests/runde-bahnhof.test.js.
 */
import { fetchOverpass, overpassUrls } from '../route/pois.js';
import { bearing, destination, sectorOf } from '../ueberraschung.js';
import { distKm } from '../route.js';
import { FACTOR_START, FACTOR_MIN, FACTOR_MAX } from './kandidaten.js';
import { connectionsUrl, parseConnections } from '../vorschlaege/fahrplan.js';

export const FRESH_DAYS = 60;
export const TIMEOUT_MS = 30000;
/** The point beside the way: this share of the distance, at this angle from the straight line (degrees), the side alternates. */
export const SIDE_SHARE = 0.5;
export const SIDE_DEG = 28;
/** The ride bends away from the straight line: its length is about this much longer than the straight way times the road factor. */
export const BEND = 1.12;
export const FIT = 0.3;
export const MIN_KM = 5;
export const PER_SECTOR = 2;
export const APART_KM = 3;
export const KEY = (home, radiusKm) => `runde.bahnhof.${(Math.round(home.lat * 20) / 20).toFixed(2)},${(Math.round(home.lon * 20) / 20).toFixed(2)}.${radiusKm}`;

const fin = (v) => Number.isFinite(Number(v));

/** The search radius (km) for a wanted length: the farthest station whose ride could still be that long, rounded up to 10 km. */
export const radiusOf = (km) => Math.min(80, Math.max(20, Math.ceil(km / (FACTOR_MIN * BEND) / 10) * 10));

/** The Overpass question for the named railway stations and halts within radiusKm of home. */
export function stationQuery(home, radiusKm, { timeout = Math.round(TIMEOUT_MS / 1000) } = {}) {
  if (!fin(home?.lat) || !fin(home?.lon)) return null;
  const at = `around:${Math.round(radiusKm * 1000)},${Number(home.lat).toFixed(5)},${Number(home.lon).toFixed(5)}`;
  return `[out:json][timeout:${timeout}];(node(${at})["railway"="station"]["name"];node(${at})["railway"="halt"]["name"];);out;`;
}

/** Overpass answer → [{ id, name, lat, lon }], a station once (the same name within 1 km is one). Underground and tram stops are left out. */
export function parseStations(json) {
  const out = [];
  for (const el of Array.isArray(json?.elements) ? json.elements : []) {
    const name = String(el?.tags?.name ?? '').trim();
    const tags = el?.tags ?? {};
    if (el?.type !== 'node' || !name || !fin(el.lat) || !fin(el.lon)) continue;
    if (['subway', 'light_rail', 'monorail', 'tram'].includes(tags.station) || tags.subway === 'yes' || tags.tram === 'yes') continue;
    const s = { id: String(el.id ?? name), name, lat: Number(el.lat), lon: Number(el.lon) };
    if (out.some((o) => o.name.toLowerCase() === name.toLowerCase() && distKm(o, s) < 1)) continue;
    out.push(s);
  }
  return out;
}

/** The via point of the ride from a station home: beside the straight way; `side` (1 or -1) says which side. */
export function viaHome(home, station, side = 1) {
  const d = distKm(home, station);
  return destination(station, bearing(station, home) + side * SIDE_DEG, d * SIDE_SHARE);
}

/** The crow-flight length of the ride from a station through its via point home (km). */
export const rideOf = (home, station, side = 1) => {
  const v = viaHome(home, station, side);
  return distKm(station, v) + distKm(v, home);
};

/** The plan of a ride from a station, like planOf: { id, sector, shape: 'train', via: [point], plannedKm, station: { name, lat, lon }, start }. */
export function planOfStation(home, station, km, side = 1) {
  if (!fin(home?.lat) || !fin(home?.lon) || !station) return null;
  return { id: `train-${station.id}`, sector: sectorOf(bearing(home, station)), shape: 'train', via: [viaHome(home, station, side)], plannedKm: km, station: { name: station.name, lat: station.lat, lon: station.lon }, start: { lat: station.lat, lon: station.lon } };
}

/**
 * The stations to try, best first: [{ sector, shape: 'train', station, side }], at most `tries`. A station fits when its ride (crow-flight
 * length times `factor`) is within FIT of the wanted km; a direction has at most PER_SECTOR, no two stations within APART_KM; the stations
 * shown before (skip: ids) come last; rnd (0…1) turns the order. The side of the bend alternates so that neighbours differ.
 */
export function stationSlots(home, stations = [], km, { factor = FACTOR_START, tries = 6, skip = [], rnd = 0 } = {}) {
  const f = Math.min(FACTOR_MAX, Math.max(FACTOR_MIN, factor));
  const fits = (s) => distKm(home, s) >= MIN_KM && Math.abs(rideOf(home, s) * f - km) / km <= FIT;
  const tie = (s) => ((Number(String(s.id).replace(/\D/g, '')) || 0) * 9301 + Math.round(rnd * 1000)) % 97;
  const order = (list) => [...list].sort((a, b) => Math.abs(rideOf(home, a) * f - km) - Math.abs(rideOf(home, b) * f - km) || tie(a) - tie(b));
  const all = stations.filter(fits);
  const fresh = order(all.filter((s) => !skip.includes(`train-${s.id}`)));
  const old = order(all.filter((s) => skip.includes(`train-${s.id}`)));
  const out = [];
  const perSector = new Map();
  for (const s of [...fresh, ...old]) {
    if (out.length >= tries) break;
    const sector = sectorOf(bearing(home, s));
    if ((perSector.get(sector) ?? 0) >= PER_SECTOR) continue;
    if (out.some((o) => distKm(o.station, s) < APART_KM)) continue;
    perSector.set(sector, (perSector.get(sector) ?? 0) + 1);
    out.push({ sector, shape: 'train', station: s, side: out.length % 2 ? -1 : 1 });
  }
  return out;
}

/** The stations around home for a wanted length. → { stations, at } or { stations: null } when no Overpass server answered. Kept on this device. opts: { fetcher, now, force, urls } */
export async function loadStations(db, home, km, { fetcher, now = Date.now(), force = false, urls } = {}) {
  const radius = radiusOf(km);
  const key = KEY(home, radius);
  const kept = (await db?.meta?.get(key))?.value;
  if (kept && !force && now - kept.at < FRESH_DAYS * 864e5) return kept;
  const q = stationQuery(home, radius);
  if (!q) return { stations: null, at: now };
  try {
    const json = await fetchOverpass(q, { ...(fetcher ? { fetcher } : {}), urls: urls ?? overpassUrls([home]), timeout: TIMEOUT_MS });
    const next = { stations: parseStations(json), at: now };
    await db?.meta?.put({ key, value: next });
    return next;
  } catch {
    return { stations: null, at: now };
  }
}

/**
 * The first trains from your home station to the station where the ride starts, on a day at a time. → { connections: [{ dep, arr, min, changes }] (at most 2) }
 * or { connections: null } when the timetable did not answer; { connections: [] } when there is none or home station and station are the same place.
 * Only names go to the timetable. opts: { fetcher }
 */
export async function trainTo(homeStation, station, date, time = '08:00', { fetcher = (...a) => fetch(...a) } = {}) {
  if (!homeStation || !station || !date) return { connections: null };
  if (homeStation.toLowerCase() === station.toLowerCase()) return { connections: [] };
  const ctl = typeof AbortController === 'undefined' ? null : new AbortController();
  const timer = ctl ? setTimeout(() => ctl.abort(), 12000) : null;
  try {
    const res = await fetcher(connectionsUrl(homeStation, station, date, time, 2), ctl ? { signal: ctl.signal } : undefined);
    if (!res?.ok) return { connections: null };
    return { connections: parseConnections(await res.json()).slice(0, 2) };
  } catch {
    return { connections: null };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
