/**
 * «Passt zu dir» of the tour suggestions (Noah 23.11.2026 «alles umsetzen»): what fits YOU today, from what the app already knows.
 * Only suggestions: every line can be switched off and the filter «Doable today» starts switched off.
 *
 * - Form today: the one answer of «Form und Erholung» (rest, easy, normal, hard; flow/form/tagesantwort.js). Rest: «better rest today»;
 *   easy: a long or steep tour is a warning; normal and hard: fine (a very long one only on «hard»).
 * - Free time: the free window today, from now (or the earliest start) to the next appointment (your Google calendar and your own
 *   dates in Mein Tag) or to sunset. The tour needs the ride at your own pace plus the journey (anreise.js).
 * - Bike: «Mountain bike» is what the tours need; with bikes but no mountain bike the line says so (never a block).
 * Pure functions, tested in tests/vorschlaege.test.js. The data is read by pages/Vorschlaege.svelte.
 */
import { localDate, atLocal } from '../wetter/kern.js';
import { busySpans, ownBusy } from '../freiezeit/slots.js';
import { kindOf } from '../bikekind.js';
import { activeBikes } from '../bikeretire.js';
import { hoursOf } from './regeln.js';
import { anreiseOf, dayHours } from './anreise.js';
import { sunTimes, offsetFor } from '../blockplan.js';

/** The earliest start of a ride today (local hour) and the latest end without a sunset in the data. */
export const EARLIEST_H = 7;
export const LATEST_H = 17;
/** A start takes this many minutes from now (to get ready). */
export const READY_MIN = 30;
/** A tour above this many hours or metres of climb is too much for an «easy» day. */
export const EASY_MAX_H = 3;
export const EASY_MAX_UP = 1200;
/** Above this many hours a tour is a warning on a «normal» day. */
export const NORMAL_MAX_H = 7;

/**
 * The free window of a day (today or a later one; Noah 12.12.2026 «4a»): { start, end, hours, until: 'sunset' | 'date' | 'late' } or null without weather data (no place).
 * core: the weather core (offset, days with sunset); events: the Google calendar rows; items: your own dates (week.items).
 * Today starts at the earliest «now» plus getting ready; a later day starts at EARLIEST_H.
 */
export function freeOn(core, events = [], items = [], date, now = Date.now()) {
  if (!core) return null;
  const off = core.offset ?? 0;
  const sun = core.days?.find((d) => d.date === date) ?? null;
  let start = Math.max(now + READY_MIN * 6e4, atLocal(date, EARLIEST_H, off));
  let end = sun?.set ?? atLocal(date, LATEST_H, off);
  let until = sun?.set ? 'sunset' : 'late';
  const busy = [...busySpans(events), ...ownBusy(items, off)].sort((a, b) => a[0] - b[0]);
  for (const [a, b] of busy) {
    if (b <= start) continue;
    if (a <= start) {
      start = b; // an appointment covers the start: the window begins after it
      continue;
    }
    if (a < end) {
      end = a;
      until = 'date';
    }
    break;
  }
  return { start, end, hours: Math.max(0, (end - start) / 36e5), until };
}

/**
 * Why a tour is not doable today (Noah 17.12.2026 «Alle Touren sind heute nicht machbar. Fehler?!»): the card names the reason itself.
 * → { key: 'rest' } (the form says rest), { key: 'free', free, day, until } (hours; the free window is shorter than the ride and the journey) or null (doable).
 */
export function notDoableWhy(t, { level = null, win = null, pace = null, home = null, mode = 'pt' } = {}) {
  if (level === 'rest') return { key: 'rest' };
  const f = freeFit(t, win, { pace, home, mode });
  return f && f.tone !== 'ok' ? { key: 'free', free: f.free, day: f.day, until: f.why } : null;
}

/**
 * A weather-free stand-in for the weather core (Klicktest Tour-Reise 2.8, Noah 21.12.2026): the sunset is calculated for the home place,
 * so «Doable today» also knows the window at 16:40 when no weather data is there (offline, or the weather service is out).
 * → { offset, days: [{ date, set }] } for `days` days from today, or null without a place.
 */
export function localCore(home, now = Date.now(), days = 10) {
  if (!Number.isFinite(home?.lat) || !Number.isFinite(home?.lon)) return null;
  const offset = offsetFor(localDate(now)) * 60; // seconds, like the weather core
  const out = [];
  for (let i = 0; i < days; i++) {
    const date = localDate(now + i * 864e5, offset);
    const sun = sunTimes(date, home.lat, home.lon);
    if (sun) out.push({ date, set: sun.set, rise: sun.rise });
  }
  return { offset, days: out, local: true };
}

/** The free window today. */
export const freeToday = (core, events = [], items = [], now = Date.now()) => (core ? freeOn(core, events, items, localDate(now, core.offset ?? 0), now) : null);

/** How the form of today meets a tour: { tone: 'ok' | 'warn', key: 'rest' | 'easy' | 'long' | 'fit' } or null without a form answer. */
export function formFit(t, level, pace = null) {
  if (!level) return null;
  const h = hoursOf(t, pace);
  if (level === 'rest') return { tone: 'warn', key: 'rest' };
  if (level === 'easy' && (h > EASY_MAX_H || (t.up ?? 0) > EASY_MAX_UP)) return { tone: 'warn', key: 'easy' };
  if (level === 'normal' && h > NORMAL_MAX_H) return { tone: 'warn', key: 'long' };
  return { tone: 'ok', key: 'fit' };
}

/** The free window against the tour with its journey: { tone, ride, day, free } (hours) or null without a window. */
export function freeFit(t, win, { pace = null, home = null, mode = 'pt' } = {}) {
  if (!win) return null;
  const ride = hoursOf(t, pace);
  const day = dayHours(ride, anreiseOf(t, home, mode));
  return { tone: day <= win.hours + 1e-9 ? 'ok' : 'warn', ride, day, free: win.hours, until: win.end, why: win.until };
}

/** The bike: { tone, key: 'mtb' | 'nomtb' } from the bikes (retired ones do not count); null without bikes. */
export function bikeFit(bikes = []) {
  const act = activeBikes(bikes);
  if (!act.length) return null;
  return act.some((b) => kindOf(b) === 'mtb') ? { tone: 'ok', key: 'mtb' } : { tone: 'warn', key: 'nomtb' };
}

/** Doable today: the form does not say rest, and, with a free window, the whole day fits into it. */
export function doableToday(t, { level = null, win = null, pace = null, home = null, mode = 'pt' } = {}) {
  if (level === 'rest') return false;
  const f = freeFit(t, win, { pace, home, mode });
  return !f || f.tone === 'ok';
}
