/**
 * «Der Abend davor» (Noah «1a 2a 3a» 13.12.2026, Thread «Abend vor der Fahrt melden»): the evening before a planned trip
 * ONE message gathers what the app already knows: the tour, the rain (and so the rain jacket), the chain that wants oil, the
 * devices still to charge. A tap opens Pack with «Bereit zur Abfahrt?» open (`#/pack?abend=<id>`).
 *
 * It is the old message «Evening before» (switch `eve`, time of «Eigene Werte», now 20:00 at the start) made richer; nothing
 * new is stored. Everything is built on this device from what is here; the server only holds the finished text until it is
 * sent, like every other reminder. Health values (sleep) never go into the text: the night's sleep stands in «Ready for tomorrow?» (unterwegs/Bereit.svelte), which the tap opens.
 * A tour with nothing to say besides its name keeps the old words. Pure; tests/push-abend.test.js.
 */
import { t as tr0 } from '../i18n.svelte.js';
import { wetPct } from '../rainlimit.svelte.js';
import { LUBE_SOON } from '../chainplan.js';

/** The standard time of the message: 20:00, minutes after midnight (Noah «2a»; «Eigene Werte» changes it). */
export const ABEND_STD = 20 * 60;
/** The riding hours the rain is looked for in. */
export const RIDE_FROM = 6;
export const RIDE_TO = 20;
/** A forecast older than this (hours) is not used for the message; the app looks again while it is open. */
export const FORECAST_MAX_H = 36;
/** At most this many devices are named. */
export const MAX_DEVICES = 3;
/** The words of the message stay under the 240 signs the server keeps (api/_lib/push.js cleanItem). */
export const MAX_BODY = 240;

/** Where the tap leads: Pack of this tour, «Bereit zur Abfahrt?» open. */
export const abendUrl = (id) => `#/pack?abend=${encodeURIComponent(id)}`;

/** The tour's own km (the route), or null. */
export const kmOf = (trip) => (Number.isFinite(trip?.route?.km) && trip.route.km >= 1 ? Math.round(trip.route.km) : null);

/** The saved forecast day of the trip's start day when it is fresh enough, else null. */
export function savedDay(trip, now = new Date()) {
  const f = trip?.forecast;
  const at = Date.parse(f?.fetchedAt ?? '');
  if (!Number.isFinite(at) || now.getTime() - at > FORECAST_MAX_H * 36e5) return null;
  return (f.days ?? []).find((d) => d?.date === trip.startDate) ?? null;
}

/**
 * The rain of a forecast day: { hour } the first wet riding hour (the chance of the hour is from the rain limit on),
 * { maybe: true } when only the day says rain (no hours), or null for a dry day or no forecast.
 */
export function rainOf(day, limit) {
  if (!day) return null;
  const p = day.hourly?.p;
  if (Array.isArray(p) && p.some((x) => x != null)) {
    for (let h = RIDE_FROM; h <= RIDE_TO; h++) if (wetPct(p[h], limit)) return { hour: h };
    return null;
  }
  return (day.rainMm ?? 0) >= 1 || wetPct(day.rainPct, limit) ? { maybe: true } : null;
}

/**
 * What the chain says: km since the last lube when it wants oil before or on the trip, else null.
 * chain: quickcare.js quickHints(bike).chain = { left, every } (left: km to the next lube, negative: over).
 */
export function chainOf(chain, trip) {
  if (!chain || !Number.isFinite(chain.left) || !Number.isFinite(chain.every)) return null;
  if (chain.left > (kmOf(trip) ?? 0) + LUBE_SOON) return null;
  return { since: Math.max(0, Math.round(chain.every - chain.left)) };
}

/**
 * The facts of the evening before one tour → { km, rain, chain, devices: [names] }.
 * in: { trip, day (forecast day), limit, chain (quickHints chain), todo: [names of the devices not yet charged] }
 */
export const abendFacts = ({ trip, day = null, limit, chain = null, todo = [] }) => ({
  km: kmOf(trip),
  rain: rainOf(day, limit),
  chain: chainOf(chain, trip),
  devices: (todo ?? []).filter(Boolean),
});

/** Does the message have anything besides the tour? */
export const hasNews = (f) => !!(f.rain || f.chain || f.devices.length);

/**
 * The words (English keys for t()). Without news the old words stay («The evening-before check is waiting»);
 * with news the lines come in this order: tour, rain, chain, devices; whole lines are dropped from the end when they are too long.
 */
export function abendBody(f, name, tr = tr0) {
  if (!hasNews(f)) return tr('Tomorrow: {trip}. The evening-before check is waiting.', { trip: name });
  const lines = [f.km ? tr('Tomorrow {km} km: {trip}.', { km: f.km, trip: name }) : tr('Tomorrow: {trip}.', { trip: name })];
  if (f.rain?.hour != null) lines.push(tr('Rain from {h}:00, so the rain jacket comes along.', { h: f.rain.hour }));
  else if (f.rain) lines.push(tr('Rain is possible, so the rain jacket comes along.'));
  if (f.chain) lines.push(tr('The chain wants oil: {km} km since the last time.', { km: f.chain.since }));
  if (f.devices.length) {
    const shown = f.devices.slice(0, MAX_DEVICES).join(', ');
    lines.push(tr('Still to charge: {names}.', { names: f.devices.length > MAX_DEVICES ? `${shown} +${f.devices.length - MAX_DEVICES}` : shown }));
  }
  while (lines.length > 1 && lines.join(' ').length > MAX_BODY) lines.pop();
  return lines.join(' ').slice(0, MAX_BODY);
}
