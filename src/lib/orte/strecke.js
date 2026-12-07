/**
 * «Orte an der Strecke»: the ONE place where the app keeps the places along a route (Noah «1b» 06.12.2026,
 * `docs/decisions/orte-an-der-strecke.md`): restaurants, cafés, huts, shops, fountains. The tour suggestions find them,
 * the live map, «Rast suchen», the fuel plan and the race page read them. So a place found once is there everywhere,
 * also offline, and nothing is asked or shown twice.
 *
 * The place is the record the live map and the race page already keep: `race-poi:<route id>` in the meta table of this
 * device (not in the backup), a list of { id, kind, name, lat, lon, km, offKm, hours, sub, … } by km. Before a tour is
 * planned its id is the tour's, afterwards the trip's. A place that a person planned or chose carries `planned: true`:
 * a later request to the free servers never removes it.
 * Pure parts (tested in tests/orte.test.js): the translation of kinds and the merge; the keeping goes through the meta table.
 */
import { POI_CACHE } from '../race/outside.js';
import { cacheGet, cacheSet } from '../race/store.js';

/** The kinds a person chooses on the tour page; each one is a kind of the shared list plus its sub kind. */
export const EINKEHR_KINDS = ['restaurant', 'cafe', 'hut', 'shop', 'fountain'];
const AS_PLACE = {
  restaurant: { kind: 'food', sub: 'restaurant' },
  cafe: { kind: 'food', sub: 'cafe' },
  hut: { kind: 'food', sub: 'alpine_hut' },
  shop: { kind: 'shop', sub: '' },
  fountain: { kind: 'water', sub: 'drinking_water' },
};

/** A stop of the tour page (km, off in metres, open = the opening hours text) → a place of the shared list. */
export function toPlace(stop, { planned = true } = {}) {
  const as = AS_PLACE[stop?.kind] ?? AS_PLACE.restaurant;
  return {
    id: String(stop.id),
    kind: as.kind,
    sub: as.sub || stop.sub || '',
    name: stop.name ?? '',
    lat: stop.lat,
    lon: stop.lon,
    km: stop.km,
    offKm: Math.round(((Number(stop.off) || 0) / 1000) * 100) / 100,
    hours: stop.open ?? stop.hours ?? '',
    phone: stop.phone ?? '',
    ...(stop.web ? { web: stop.web } : {}),
    ...(Number.isFinite(stop.alt) ? { alt: stop.alt } : {}),
    ...(stop.sac ? { sac: true } : {}),
    src: stop.src ?? 'osm',
    ...(planned ? { planned: true } : {}),
  };
}

/** The kind a person sees for a place of the shared list: 'restaurant' | 'cafe' | 'hut' | 'shop' | 'fountain' | null (not a place to stop). */
export function kindOfPlace(p) {
  if (!p) return null;
  if (p.kind === 'food') return p.sub === 'cafe' ? 'cafe' : p.sub === 'alpine_hut' || p.sub === 'hut' ? 'hut' : 'restaurant';
  if (p.kind === 'shop') return 'shop';
  if (p.kind === 'water') return 'fountain';
  return null;
}

/** The places that kept the sign «planned» (what a person chose stays when the servers answer again). */
export const plannedOf = (list = []) => (Array.isArray(list) ? list.filter((p) => p?.planned) : []);

/**
 * Put new places into a kept list: the same id is replaced (and keeps «planned» when it had it), the rest stays, by km.
 * `replaceKm: [a, b]` first drops the kept places of that stretch that were not planned (a new answer for the stretch replaces the old one).
 */
export function mergePlaces(kept = [], add = [], { replaceKm = null } = {}) {
  const old = Array.isArray(kept) ? kept : [];
  const ids = new Map(old.map((p) => [p.id, p]));
  const incoming = add.map((p) => (ids.get(p.id)?.planned && !p.planned ? { ...p, planned: true } : p));
  const taken = new Set(incoming.map((p) => p.id));
  const rest = old.filter((p) => !taken.has(p.id) && !(replaceKm && !p.planned && p.km >= replaceKm[0] && p.km <= replaceKm[1]));
  return [...rest, ...incoming].sort((x, y) => x.km - y.km || String(x.id).localeCompare(String(y.id)));
}

/** `replaceKm` for a whole new answer: it replaces every place that was not planned. */
export const ALL_KM = [-1, 1e9];

export const keyOf = (routeId) => POI_CACHE + routeId;

/** The kept places of a route (a tour id or a trip id): a list, empty without. */
export async function readRoute(routeId) {
  const rec = await cacheGet(keyOf(routeId));
  return Array.isArray(rec?.data) ? rec.data : [];
}

/** Keep places for a route: merged into what is there. Returns the new list. */
export async function keepRoute(routeId, add = [], opts = {}) {
  const list = mergePlaces(await readRoute(routeId), add, opts);
  await cacheSet(keyOf(routeId), list);
  return list;
}

/**
 * Hand the places of the tour page to a new trip (up to `maxKm`, a short variant turns round earlier). `picked` (a Set of ids, Noah «1a» 07.12.2026
 * «Wo willst du einkehren?»): only those carry «planned»; the others stay in the place without it, so the fuel plan and the live map still know them.
 * Without `picked` every place counts as planned (the old way).
 */
export async function keepForTrip(tripId, stops = [], { maxKm = Infinity, picked = null } = {}) {
  const add = stops
    .filter((s) => s && Number.isFinite(s.km) && s.km <= maxKm + 0.01 && Number.isFinite(s.lat) && Number.isFinite(s.lon))
    .map((s) => toPlace(s, { planned: picked ? picked.has(s.id) : true }));
  return add.length ? keepRoute(tripId, add) : readRoute(tripId);
}

/** Change which places of a route carry «planned»: the ids in `ids` get it, the other places for a bite lose it (what the servers found stays). */
export async function setPlanned(routeId, ids = []) {
  const on = new Set(ids);
  const list = (await readRoute(routeId)).map((p) => {
    if (!['restaurant', 'cafe', 'hut', 'shop'].includes(kindOfPlace(p))) return p;
    const { planned, ...rest } = p;
    return on.has(p.id) ? { ...rest, planned: true } : rest;
  });
  await cacheSet(keyOf(routeId), list);
  return list;
}

const R = 6371000;
const metres = (a, b) => {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

/**
 * Two lists of places of one route in one: the places of `base` stay, a place of `extra` is added unless the base has one of the
 * same group (water or not water) within `nearM` metres (the same shop found twice). Used by the fuel plan, which has
 * its own searches (the place search of the live map, the fountains of the route card) next to the shared place.
 */
export function joinPlaces(base = [], extra = [], nearM = 80) {
  const out = [...base];
  for (const p of extra) {
    if (!Number.isFinite(p?.lat) || !Number.isFinite(p?.lon)) continue;
    const water = p.kind === 'water';
    if (base.some((q) => Number.isFinite(q?.lat) && Number.isFinite(q?.lon) && (q.kind === 'water') === water && metres(p, q) < nearM)) continue;
    out.push(p);
  }
  return out.sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
}
