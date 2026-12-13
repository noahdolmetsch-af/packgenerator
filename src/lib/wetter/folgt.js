/**
 * «Daraus folgt» (Noah 13.12.2026, Navigationstest, Vorschlag 10 «Wetter führt weiter»): at the end of the part «Jetzt» of the weather
 * page up to three quiet rows say what the weather asks of you, each with its way on: rain on the day of the next tour → the rain
 * things on its packing list; wet roads or rain ahead → the chain after rain (only with a bike); a wet tomorrow → a unit inside in the
 * week plan. Pure: no page, no database, no clock (the saved forecast, now and the person's things are passed in). A suggestion that only
 * looks and points; nothing is changed or packed from here. Tested in tests/wetter-folgt.test.js.
 *
 * daraufFolgt({ core, now, trip, gear, bikes }) → [{ key: 'pack' | 'chain' | 'indoor', ... }], at most three, in this order.
 *   trip: the next planned tour still to come (wetter/zurtour.js upcomingTrip) or null; gear: rainGear(trip, items) → { n, packed };
 *   bikes: [{ id, name }] (all bikes of the person).
 */
import { atLocal, hoursBetween, localDate, LIMITS } from './kern.js';
import { rainOnDay } from './regenzeit.js';
import { roadState } from './strasse.js';
import { afterRain, RAIN_MM_CHAIN } from './heutekarten.js';
import { RIDE_FROM, RIDE_TO, tourDay } from './zurtour.js';
import { daysTo } from '../touren.js';

const HOUR = 36e5;
const fin = (x) => typeof x === 'number' && Number.isFinite(x);

/** A tour further away than this many days is no news: a forecast that far out changes too often to pack by. */
export const PACK_AHEAD_DAYS = 3;
/** Rain in the next hours (mm) from which a wet ride is likely, and the hours that count. */
export const CHAIN_AHEAD_H = 24;
/** A day is «rather inside» from this much rain in its ride hours (mm), or from one heavy hour. */
export const INSIDE_MM = 3;

/** The rain things of the next tour: only when its day is near, it rains on it and the rain things are not all packed. */
export function packRow({ core, now, trip, gear }) {
  if (!core || !trip?.startDate) return null;
  const today = localDate(now, core.offset ?? 0);
  const day = tourDay(trip, today);
  const ahead = daysTo(day, today);
  if (ahead == null || ahead < 0 || ahead > PACK_AHEAD_DAYS) return null;
  const story = rainOnDay(core, day, now, null, [RIDE_FROM, RIDE_TO]);
  if (!story || story.kind === 'dry') return null;
  const n = gear?.n ?? 0;
  const packed = gear?.packed ?? 0;
  if (n > 0 && packed >= n) return null; // everything for the rain is packed: nothing follows
  return { key: 'pack', day, ahead, trip: { id: trip.id, title: trip.title ?? '' }, n, packed };
}

/**
 * The chain after rain: the road is wet now (or it rained in the last 24 hours), or at least about a millimetre falls in the next
 * 24 hours. Only with a bike. → { key: 'chain', why: 'wet' | 'rained' | 'ahead', bikeId } or null.
 */
export function chainRow({ core, now, trip, bikes = [] }) {
  if (!core || !bikes.length) return null;
  const road = roadState(core, now);
  let why = null;
  if (road && (road.kind === 'raining' || road.kind === 'wet')) why = 'wet';
  else if (afterRain(core, now)) why = 'rained';
  else {
    const mm = hoursBetween(core, now, now + CHAIN_AHEAD_H * HOUR).reduce((s, h) => s + (fin(h.rainMm) && h.rainMm >= 0.1 ? h.rainMm : 0), 0);
    if (mm >= RAIN_MM_CHAIN) why = 'ahead';
  }
  if (!why) return null;
  const own = bikes.find((b) => b.id === trip?.bikeId);
  const bike = own ?? (bikes.length === 1 ? bikes[0] : null);
  return { key: 'chain', why, bikeId: bike?.id ?? null, bikeName: bike?.name ?? '' };
}

/** Tomorrow rather inside: a lot of rain in the ride hours, or one heavy hour or a thunderstorm. → { key: 'indoor', mm } or null. */
export function indoorRow({ core, now }) {
  if (!core) return null;
  const off = core.offset ?? 0;
  const tomorrow = localDate(now + 24 * HOUR, off);
  const hs = hoursBetween(core, atLocal(tomorrow, RIDE_FROM + 1, off), atLocal(tomorrow, RIDE_TO + 1, off));
  if (hs.length < 6) return null;
  const mm = Math.round(hs.reduce((s, h) => s + (fin(h.rainMm) ? h.rainMm : 0), 0) * 10) / 10;
  const heavy = hs.some((h) => fin(h.rainMm) && h.rainMm >= LIMITS.heavyMm);
  return mm >= INSIDE_MM || heavy ? { key: 'indoor', mm } : null;
}

/** The rows, in the fixed order pack, chain, indoor. */
export function daraufFolgt(args) {
  return [packRow(args), chainRow(args), indoorRow(args)].filter(Boolean);
}
