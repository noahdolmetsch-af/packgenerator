/**
 * «Versorgung an der Strecke» on the tour page (Noah «1d 2d» 29.12.2026, `docs/decisions/versorgung-tour-karte.md`):
 * ONE search along the route, ONE list. The card of the tour page (route/RoutePois.svelte) finds water, shops to eat from, petrol
 * stations, places to sit down and the bike shops and pumps in the same 15 km pieces; what it finds also goes into the shared list of
 * the route (`race-poi:<trip id>`, orte/strecke.js), and what the race page, the stops or «Rast suchen» found there shows on the card.
 * So Einkehr, Rennen and Stopps read the same places, and a place found once is there everywhere.
 *
 * Pure parts (tests/versorgung-karte.test.js): the chips, the translation between the card's places and the shared list, the merge, the
 * opening hours against the planned arrival. The keeping goes through orte/strecke.js.
 */
import { AROUND_M, SUPPLY_KINDS, loadPois } from '../route/pois.js';
import { keepRoute } from './strecke.js';
import { openAt } from '../vorschlaege/oeffnung.js';
import { climbAlong, hoursAlong, etaAlong, dayStartMs, valuesOf, fuelForTrip } from '../fuel.js';
import { hoursOf } from '../situation.js';

/** The chips of the card: key, the kinds of the card's places it holds. Water first, then what you buy and eat, then the bike. */
export const CHIPS = [
  { key: 'water', kinds: ['water'] },
  { key: 'store', kinds: ['store'] },
  { key: 'fuel', kinds: ['fuel'] },
  { key: 'food', kinds: ['food'] },
  { key: 'bike', kinds: ['shop', 'repair'] },
];
export const CHIP_OF = Object.fromEntries(CHIPS.flatMap((c) => c.kinds.map((k) => [k, c.key])));
export const chipOf = (p) => CHIP_OF[p?.kind] ?? null;

/** The name key of a kind of place for the sign on the row: a fine word for what OpenStreetMap says (bakery, supermarket …). */
export function subName(p) {
  if (p?.kind === 'store') return { supermarket: 'Supermarket|poi', bakery: 'Bakery|poi', kiosk: 'Kiosk|poi', convenience: 'Small shop|poi', general: 'Small shop|poi', deli: 'Small shop|poi', farm: 'Farm shop|poi' }[p.sub] ?? 'Small shop|poi';
  if (p?.kind === 'fuel') return p.shop ? 'Petrol station with shop|poi' : 'Petrol station';
  if (p?.kind === 'food') return { cafe: 'Café|poi', fast_food: 'Snack bar|poi', restaurant: 'Restaurant|poi' }[p.sub] ?? 'Restaurant|poi';
  return null;
}

/** A place of the card → a place of the shared list (orte/strecke.js: { id, kind, sub, name, lat, lon, km, offKm, hours }). */
export function toSharedPlace(p) {
  const kind = { water: 'water', shop: 'bike', repair: 'repair', store: 'shop', fuel: 'fuel', food: 'food' }[p?.kind];
  if (!kind) return null;
  const sub = p.kind === 'water' ? 'drinking_water' : p.kind === 'shop' ? 'bicycle' : p.sub ?? '';
  return { id: String(p.id), kind, sub, name: p.name ?? '', lat: p.lat, lon: p.lon, km: p.km, offKm: Math.round(((Number(p.off) || 0) / 1000) * 100) / 100, hours: p.open ?? '', phone: '', ...(p.shop ? { shop: true } : {}), src: 'osm' };
}

/** A place of the shared list → a place of the card, or null when it is none of the card's kinds (a bed, a station, a toilet …). */
export function fromSharedPlace(p) {
  if (!p || !Number.isFinite(p.km) || !Number.isFinite(p.lat) || !Number.isFinite(p.lon)) return null;
  const kind = { water: 'water', bike: 'shop', repair: 'repair', fuel: 'fuel', food: 'food' }[p.kind] ?? (p.kind === 'shop' ? (p.sub === 'bicycle' ? 'shop' : 'store') : null);
  if (!kind) return null;
  const sub = p.kind === 'food' ? (p.sub === 'cafe' ? 'cafe' : p.sub === 'fast_food' ? 'fast_food' : 'restaurant') : p.kind === 'shop' && kind === 'store' ? p.sub || 'general' : p.kind === 'fuel' ? 'fuel' : '';
  return { id: String(p.id), kind, name: p.name ?? '', lat: p.lat, lon: p.lon, km: p.km, off: Math.round((Number(p.offKm) || 0) * 1000), open: p.hours ?? '', ...(SUPPLY_KINDS.includes(kind) ? { sub } : {}), ...(p.shop ? { shop: true } : {}) };
}

const near = (a, b, m = 40) => Math.abs(a.lat - b.lat) * 111000 < m && Math.abs(a.lon - b.lon) * 111000 * Math.cos((a.lat * Math.PI) / 180) < m;

/**
 * The places of the card plus what the shared list knows of this route within `around` metres (found by the race page, the stops or
 * «Rast suchen»): the card's own place stays when both have the same id or lie 40 m apart in the same chip. → by km.
 */
export function withShared(items = [], shared = [], { around = AROUND_M } = {}) {
  const out = [...(items ?? [])];
  for (const q of shared ?? []) {
    const p = fromSharedPlace(q);
    if (!p || p.off > around) continue;
    if (out.some((x) => x.id === p.id || (chipOf(x) === chipOf(p) && near(x, p)))) continue;
    out.push(p);
  }
  return out.sort((a, b) => a.km - b.km || String(a.id).localeCompare(String(b.id)));
}

/** Keep what the card found in the shared list of the route (merged into what is there; «planned» places stay planned). */
export async function mirrorToShared(tripId, items = []) {
  const add = (items ?? []).map(toSharedPlace).filter(Boolean);
  return add.length ? keepRoute(tripId, add) : null;
}

/** The card's one search, and what it found is kept in the shared list too. A failure of the keeping never spoils the answer. */
export async function loadSupply(db, trip, opts = {}) {
  const r = await loadPois(db, trip, opts);
  if (r?.items && !r.error && trip?.id) await mirrorToShared(trip.id, r.items).catch(() => {});
  return r;
}

/**
 * The moment you are expected at a km of a tour (ms), from the start day, the pace and the riding hours (the same sum as the fuel plan):
 * a function km → ms, or null without a start day or a route. setting: the fuel setting; pace: paceOf of the pace setting.
 */
export function arrivalOf(trip, { setting = null, pace = null } = {}) {
  const route = trip?.route;
  const totalKm = Number(route?.km) || 0;
  const startMs = dayStartMs(trip?.startDate);
  if (!(totalKm > 0) || startMs == null) return null;
  const v = valuesOf(fuelForTrip(setting, trip));
  const hoursTo = hoursAlong(pace, climbAlong(route.profile, totalKm, route.gainM));
  return etaAlong({ startMs, startHour: v.startHour, rideH: hoursOf(trip) || 6, hoursTo });
}

/**
 * Is a place open when you get there? → { state: 'open' | 'closed' | 'unknown', closes, opens, at } (at: the arrival, ms) or null when
 * the place has no opening hours or the arrival is not known. closes / opens: 'HH:MM' (opens only when it opens later the same day).
 */
export function openOnArrival(p, arrive) {
  if (!p?.open || typeof arrive !== 'function') return null;
  const at = arrive(p.km);
  if (!Number.isFinite(at)) return null;
  const r = openAt(p.open, at, { local: true });
  if (r.state === 'unknown') return null;
  // a place that opens tomorrow or later is just closed when you get there (no «opens at» that would read as today)
  return { state: r.state, closes: r.closes ?? null, opens: r.inDays ? null : r.opens ?? null, at };
}
