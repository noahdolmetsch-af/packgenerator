/**
 * Das Wetter eines Gipfelbuch-Besuchs (Noah «3a» 19.12.2026, thread «Gipfelbuch zum Sammelalbum ausbauen»,
 * docs/decisions/gipfelbuch-wetter.md): when a visit is in the book, the app fetches the weather of that day at that
 * place once from Open-Meteo (free, no key, as touren/tourwx.js) and keeps it with the visit; old visits are filled the
 * same way, a few at a time, whenever the book is open and the device is online. Pure and tested
 * (tests/gipfelwetter.test.js); the page that runs it is src/pages/flow/Gipfelbuch.svelte.
 *
 *   settings 'gipfelbuch-wetter' = { [visitId]: { v: 2, tmin, tmax, mm, code, wind } }
 *     °C, mm of the day, WMO weather code, strongest wind in km/h
 *
 * Its own record beside the book (as the photos, gipfelfotos.js), not inside it: the app writes the weather by itself,
 * and a record that two devices change is kept whole from the newer one (sync/merge.js). In the book itself, a visit
 * you added on the phone could be lost to a book the computer had just filled with weather; in its own record, the
 * worst case is weather that is fetched once more. The older visit.wx { tmin, tmax, mm } in the book (the button
 * «Wetter» on the page of a place before) is still read; it gets the code and the wind once, its temperatures stay
 * when the service has none.
 */
import { RECENT_DAYS } from './touren/tourwx.js';

const FORECAST = 'https://api.open-meteo.com/v1/forecast';
const ARCHIVE = 'https://archive-api.open-meteo.com/v1/archive';
/** The record of the weather of all visits. */
export const WX_KEY = 'gipfelbuch-wetter';
/** The shape of one weather this file writes. */
export const VISIT_WX_V = 2;
/** At most this many visits are asked for in one go (the rest the next time the book opens). */
export const FILL_MAX = 12;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const fin = (v) => typeof v === 'number' && Number.isFinite(v);
const round = (v) => (fin(v) ? Math.round(v) : null);
const between = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 864e5);

/** The address to ask for one day at one place (the last weeks from the forecast, older days from the archive). */
export function visitWxUrl(place, day, today) {
  const base = between(day, today) <= RECENT_DAYS ? FORECAST : ARCHIVE;
  return `${base}?latitude=${place.lat}&longitude=${place.lon}&start_date=${day}&end_date=${day}&daily=weather_code,temperature_2m_min,temperature_2m_max,precipitation_sum,wind_speed_10m_max&wind_speed_unit=kmh&timezone=auto`;
}

/** Open-Meteo's answer → the weather to keep with the visit, or null when it holds nothing of that day. */
export function visitWxOf(data = {}) {
  const d = data?.daily ?? {};
  if (!Array.isArray(d.time) || !d.time.length) return null;
  const code = d.weather_code?.[0];
  const out = {
    v: VISIT_WX_V,
    tmin: round(d.temperature_2m_min?.[0]),
    tmax: round(d.temperature_2m_max?.[0]),
    mm: fin(d.precipitation_sum?.[0]) ? Math.round(d.precipitation_sum[0] * 10) / 10 : null,
    code: Number.isInteger(code) ? code : null,
    wind: round(d.wind_speed_10m_max?.[0]),
  };
  return out.tmin == null && out.tmax == null && out.code == null ? null : out;
}

/** The stored record → { visitId: wx }, only entries that look like a weather. */
export function wxMapOf(value) {
  const out = {};
  for (const [id, wx] of Object.entries(value && typeof value === 'object' && !Array.isArray(value) ? value : {})) {
    if (wx && typeof wx === 'object' && !Array.isArray(wx)) out[id] = wx;
  }
  return out;
}

/** The weather known of a visit: the fetched one, else the older one in the book, else null. */
export const wxOfVisit = (visit, map = {}) => map[visit?.id] ?? visit?.wx ?? null;

/** Does this visit still need its weather? (a place with a position, a day not in the future, no complete weather) */
export function needsVisitWx(visit, place, today, map = {}) {
  if (!visit || place?.lat == null || place?.lon == null || !fin(Number(place.lat)) || !fin(Number(place.lon))) return false;
  if (!DAY.test(visit.day ?? '') || visit.day > today) return false;
  return !((wxOfVisit(visit, map)?.v ?? 0) >= VISIT_WX_V);
}

/** The visits to ask for now, newest first, at most FILL_MAX; skip: visit ids already asked while the page is open. */
export function visitsToFill(book, today, skip = new Set(), map = {}) {
  const places = new Map((book?.places ?? []).map((p) => [p.id, p]));
  return (book?.visits ?? [])
    .filter((v) => !skip.has(v.id) && needsVisitWx(v, places.get(v.placeId), today, map))
    .sort((a, b) => b.day.localeCompare(a.day))
    .slice(0, FILL_MAX)
    .map((visit) => ({ visit, place: places.get(visit.placeId) }));
}

/** One weather for a visit: the new values win, an old temperature stays where the new answer has none. */
export function mergeWx(old, wx) {
  const keep = old && typeof old === 'object' ? old : {};
  const out = { ...wx };
  for (const k of ['tmin', 'tmax', 'mm']) if (out[k] == null && keep[k] != null) out[k] = keep[k];
  return out;
}

/**
 * The record with the fetched weather (found: Map visit id → wx), read against the newest book: a visit that is no
 * longer in the book leaves the record, everything else stays.
 */
export function withVisitWx(map, found, book) {
  const visits = new Map((book?.visits ?? []).map((v) => [v.id, v]));
  const out = {};
  for (const [id, wx] of Object.entries(wxMapOf(map))) if (visits.has(id)) out[id] = wx;
  for (const [id, wx] of found ?? []) if (visits.has(id)) out[id] = mergeWx(wxOfVisit(visits.get(id), out), wx);
  return out;
}

/** The book as the pages show it: every visit with the weather known of it (nothing is stored). */
export function bookWithWx(book, map = {}) {
  if (!book?.visits?.length || !Object.keys(map).length) return book;
  return { ...book, visits: book.visits.map((v) => (map[v.id] ? { ...v, wx: mergeWx(v.wx, map[v.id]) } : v)) };
}

/**
 * Ask for the weather of the visits (from visitsToFill), one after the other. → { found: Map id → wx, missed: [id] }
 * A visit without an answer goes to missed (the page skips it until it opens again); a failed connection stops the round.
 */
export async function fetchVisitWx(list, today, fetcher = fetch) {
  const found = new Map();
  const missed = [];
  for (const { visit, place } of list) {
    let res;
    try {
      res = await fetcher(visitWxUrl({ lat: Number(place.lat), lon: Number(place.lon) }, visit.day, today));
    } catch {
      break;
    }
    if (!res?.ok) {
      missed.push(visit.id);
      if (res?.status === 429) break;
      continue;
    }
    let wx = null;
    try {
      wx = visitWxOf(await res.json());
    } catch {
      wx = null;
    }
    if (wx) found.set(visit.id, wx);
    else missed.push(visit.id);
  }
  return { found, missed };
}

/**
 * Does the book fetch the weather by itself here? Yes, unless the device is offline; browser tests (webdriver) start
 * without it (as firststart.js and bedienung.js), so a seeded book does not change under a test, unless the test sets
 * window.__gbWxAuto = true before the page loads.
 */
export function autoWxOn(nav = typeof navigator === 'undefined' ? null : navigator, win = typeof window === 'undefined' ? null : window) {
  if (nav && nav.onLine === false) return false;
  if (!nav?.webdriver) return true;
  return win?.__gbWxAuto === true;
}
