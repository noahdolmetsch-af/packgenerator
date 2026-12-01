/**
 * «Abenteuer» (Noah 29.11.2026 «1b 2b 3b 4a, alles als 1 Paket»): ONE account of a day for the ride: weather, the free time of the
 * calendar, the light, the fog and the form. Pure, so Touren › Abenteuer (7 days) and the quiet line on Heute (the dreams that fit)
 * read the same rule. The agreed shape with the thread «Tagesempfehlung auf Heute» (one day in, one object out):
 *   { day, level: 'rest'|'easy'|'normal'|'hard'|null, wx: { dry, rainMm, rainPct, tmin, tmax }|null,
 *     window: { from, to, minutes }|null, fog: { top, sun }|{ top: null }|null, light: { rise, set }|null }
 * Everything is a suggestion; a part the app does not know is null and never counts against a day (it says «not known yet»).
 * Tested in tests/abenteuer-tageslage.test.js.
 */
import { freeTime } from '../neuland/tipps.js';
import { isDry } from '../dreams/wetterfenster.js';
import { sunTimes, offsetFor } from '../blockplan.js';
import { fogOf, SUN_BELOW } from '../wetter/nebelgrenze.js';
import { localDate, localHour } from '../wetter/kern.js';

/** The lamp goes on 30 minutes before sunset (as the rest of the app); a ride should end by then. */
export const LAMP_MIN = 30;
/** The hours of the day that decide about the fog (a sea of fog is looked for around noon). */
export const FOG_FROM = 9;
export const FOG_TO = 15;

const fin = (v) => typeof v === 'number' && Number.isFinite(v);
const toMin = (hm) => {
  const [h, m] = String(hm ?? '').split(':').map(Number);
  return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
};
export const hmOf = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

/** Sunrise and sunset of a day at a place as minutes after local midnight, or null. */
export function lightOf(day, home, offsetOf = offsetFor) {
  const lat = Number(home?.lat);
  const lon = Number(home?.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const s = sunTimes(day, lat, lon);
  if (!s) return null;
  const mid = Date.parse(`${day}T00:00:00Z`);
  const off = offsetOf(day);
  return { rise: Math.round((s.rise - mid) / 6e4 + off), set: Math.round((s.set - mid) / 6e4 + off) };
}

/**
 * The fog of a day from the air layers kept for the place (wetter/profil.js, 3 days): a sea of fog is a fog deck at least three of the hours
 * between 9 and 15 with clear sky above. → { top (m, the middle of the tops), sun } | { top: null } (no deck) | null (no data for the day).
 */
export function fogDay(fog, day) {
  if (!fog?.hours?.length) return null;
  const off = Number.isFinite(fog.offset) ? fog.offset : 0;
  // an hour without a valid time (a kept answer in an old or odd shape) is skipped; it must never throw (night run 01.12.2026: «Invalid time value»)
  const hs = fog.hours.filter((h) => Number.isFinite(h?.ms) && localDate(h.ms, off) === day && localHour(h.ms, off) >= FOG_FROM && localHour(h.ms, off) <= FOG_TO);
  const known = hs.map((h) => ({ h, f: fogOf(h, fog.elev) })).filter((x) => x.f);
  if (!known.length) return null;
  const decks = known.filter((x) => x.f.top != null);
  if (decks.length < 3) return { top: null };
  const tops = decks.map((x) => x.f.top).sort((a, b) => a - b);
  const sun = decks.filter((x) => fin(x.h.mid) && fin(x.h.high) && Math.max(x.h.mid, x.h.high) < SUN_BELOW).length >= Math.ceil(decks.length / 2);
  return { top: tops[tops.length >> 1], sun };
}

/**
 * The free time to ride on a day: the longest free stretch of the calendar (08:00 to 20:00), cut to the daylight (sunrise to 30 minutes
 * before sunset). → { from, to ('HH:MM'), minutes } or null when nothing is free.
 */
export function rideWindowOf(events, day, light, now = null) {
  const free = freeTime(events ?? [], day, now);
  if (!free) return null;
  let a = toMin(free.from);
  let b = toMin(free.to);
  if (light) {
    a = Math.max(a, light.rise);
    b = Math.min(b, light.set - LAMP_MIN);
  }
  if (b - a < 30) return null;
  return { from: hmOf(a), to: hmOf(b), minutes: b - a };
}

/**
 * One day. forecast: the home forecast (home-weather.js, { days: [{ date, min, max, rainMm, rainPct }] }); events: the Google calendar copy;
 * fog: wetter/profil.js loadProfil(); level: the answer for the form (flow/form/tagesantwort.js) or null when not asked; home: { lat, lon }; offsetOf: minutes ahead of UTC on a day (the device by default; tests pass their own).
 */
export function tageslage({ day, forecast = null, events = [], fog = null, level = null, home = null, now = null, offsetOf = offsetFor } = {}) {
  const fd = forecast?.days?.find((d) => d.date === day) ?? null;
  const wx = fd ? { dry: isDry(fd), rainMm: Number(fd.rainMm) || 0, rainPct: fin(fd.rainPct) ? fd.rainPct : null, tmin: fin(fd.min) ? fd.min : null, tmax: fin(fd.max) ? fd.max : null } : null;
  const light = lightOf(day, home, offsetOf);
  return { day, level, wx, window: rideWindowOf(events, day, light, now), fog: fogDay(fog, day), light };
}

/** The days from `from` on, n of them, as YYYY-MM-DD (calendar-day arithmetic, no 864e5 on the clock). */
export function daysFrom(from, n = 7) {
  const out = [];
  const d = new Date(`${from}T12:00:00Z`);
  for (let i = 0; i < n; i++) {
    out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}
