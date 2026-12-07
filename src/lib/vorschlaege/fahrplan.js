/**
 * «Tourenvorschläge»: the real timetable to the start and back from the end (Noah 29.11.2026 «5a»): you choose your home station once, in the app.
 * The app sends only NAMES of stops to the public timetable (transport.opendata.ch), never a coordinate: the stop at the start of a tour was looked
 * up when the tours were made (data/haltestellen.js, scripts/vorschlaege/build-haltestellen.mjs). Asked only when a tour is opened, kept for a day
 * (table `meta`, key `vs.fahrplan`, never exported). The timetable does not say whether bikes may come along: that stays a hint.
 * Pure parts tested in tests/vorschlaege.test.js.
 */
import HALT from './data/haltestellen.js';

export const HEIM_KEY = 'vs.heimbahnhof';
export const FAHRPLAN_KEY = 'vs.fahrplan';
export const FAHRPLAN_FRESH_MS = 24 * 3600 * 1000;
export const FAHRPLAN_KEEP = 40;
export const API = 'https://transport.opendata.ch/v1';
export const OUT_TIME = '07:00';

const key = (p) => `${Number(p[0]).toFixed(4)},${Number(p[1]).toFixed(4)}`;
const stopOf = (p) => {
  const h = p ? HALT[key(p)] : null;
  return h ? { name: h[0], m: h[1], train: h[2] === 't' } : null;
};

/** The stops of a tour: { from, to } (the stop at the start; at the end for a one-way tour or a descent), each { name, m, train } or null. */
export function stopsOf(tour) {
  const line = tour?.line ?? [];
  if (!line.length) return { from: null, to: null };
  const from = stopOf(line[0]);
  return { from, to: tour.kind === 'loop' ? from : stopOf(line.at(-1)) };
}

/** The question to the timetable: names only. */
export const connectionsUrl = (from, to, date, time, limit = 3) =>
  `${API}/connections?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${date}&time=${time}&limit=${limit}`;
export const stationsUrl = (query) => `${API}/locations?query=${encodeURIComponent(query)}&type=station`;
/**
 * The stations near your home place (Noah 06.12.2026 «Ja»): the one question that sends a place, only when you tap «Find the nearest station»,
 * rounded to three decimals (about 100 m) so that your front door stays yours. x is the latitude and y the longitude, as the timetable names them.
 */
export const nearUrl = (lat, lon) => `${API}/locations?x=${Number(lat).toFixed(3)}&y=${Number(lon).toFixed(3)}&type=station`;

/** The nearest stations from the answer: trains first, then by distance, at most n: [{ name, m }] (m: metres, null when unknown). */
export function parseNear(json, n = 3) {
  const st = (json?.stations ?? [])
    .filter((s) => s?.name)
    .map((s) => ({ name: s.name, m: Number.isFinite(Number(s.distance)) ? Math.round(Number(s.distance)) : null, train: s.icon === 'train' }));
  const by = (a, b) => (a.m ?? 1e9) - (b.m ?? 1e9);
  const trains = st.filter((x) => x.train).sort(by);
  return (trains.length ? trains : st.sort(by)).slice(0, n).map(({ name, m }) => ({ name, m }));
}

/** «00d02:21:00» → minutes. */
export function minutesOf(d) {
  const m = /^(\d+)d(\d+):(\d+)/.exec(String(d ?? ''));
  return m ? Number(m[1]) * 1440 + Number(m[2]) * 60 + Number(m[3]) : null;
}
const hhmm = (iso) => (/T(\d\d:\d\d)/.exec(String(iso ?? '')) ?? [])[1] ?? null;

/** The answer → [{ dep, arr, min, changes, lines }] (times as the timetable gives them, Swiss time). */
export function parseConnections(json) {
  return (json?.connections ?? [])
    .map((c) => ({
      dep: hhmm(c?.from?.departure),
      arr: hhmm(c?.to?.arrival),
      min: minutesOf(c?.duration),
      changes: Number.isFinite(c?.transfers) ? c.transfers : null,
      lines: [...new Set((c?.products ?? []).filter(Boolean))],
    }))
    .filter((c) => c.dep && c.arr);
}

/** Stations from a search answer, trains first, at most n: [name]. */
export function parseStations(json, n = 6) {
  const st = (json?.stations ?? []).filter((s) => s?.name);
  return [...st.filter((s) => s.icon === 'train'), ...st.filter((s) => s.icon !== 'train')].slice(0, n).map((s) => s.name);
}

/** «HH:MM» plus minutes, rounded up to a quarter of an hour, at most 21:00 (so that the question for the way back stays in the day). */
export function backTime(arr, rideH = 0) {
  const [h, m] = String(arr ?? OUT_TIME).split(':').map(Number);
  const total = Math.min(21 * 60, Math.ceil((h * 60 + m + Math.round((rideH || 0) * 60) + 30) / 15) * 15);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

const memoKey = (home, tour, date) => `${home}|${tour.from.name}|${tour.to.name}|${date}`;

async function ask(url, fetcher, timeout = 12000) {
  const ctl = typeof AbortController === 'undefined' ? null : new AbortController();
  const timer = ctl ? setTimeout(() => ctl.abort(), timeout) : null;
  try {
    const res = await fetcher(url, ctl ? { signal: ctl.signal } : undefined);
    if (!res?.ok) throw new Error(`timetable ${res?.status}`);
    return await res.json();
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * The one call: { out, back, error, same }. out: from your home station to the stop at the start from 07:00; back: from the stop at the end, at about
 * the time you will be done (the first way there + the riding hours). Kept for a day. same: your home station is the stop itself.
 * args: home (station name), tour (the tour), date (YYYY-MM-DD), rideH. opts: fetcher, now, force.
 */
export async function loadFahrplan(db, { home, tour, date, rideH = 0 }, opts = {}) {
  const stops = stopsOf(tour);
  if (!home || !stops.from || !stops.to || !date) return { out: [], back: [], error: false, none: true };
  const fetcher = opts.fetcher ?? ((...a) => fetch(...a));
  const now = opts.now ?? Date.now();
  const k = memoKey(home, stops, date);
  const row = (await db.meta.get(FAHRPLAN_KEY))?.value ?? {};
  const hit = row[k];
  if (hit && now - hit.at < FAHRPLAN_FRESH_MS && !opts.force) return { ...hit.rec, error: false };
  try {
    const same = (a, b) => a.toLowerCase() === b.toLowerCase();
    const out = same(home, stops.from.name) ? [] : parseConnections(await ask(connectionsUrl(home, stops.from.name, date, OUT_TIME), fetcher));
    const time = backTime(out[0]?.arr, rideH);
    const back = same(home, stops.to.name) ? [] : parseConnections(await ask(connectionsUrl(stops.to.name, home, date, time), fetcher));
    const rec = { out, back, time, same: same(home, stops.from.name) };
    const keep = Object.fromEntries(Object.entries(row).filter(([, v]) => now - v.at < FAHRPLAN_FRESH_MS).slice(-(FAHRPLAN_KEEP - 1)));
    await db.meta.put({ key: FAHRPLAN_KEY, value: { ...keep, [k]: { at: now, rec } } });
    return { ...rec, error: false };
  } catch {
    return { out: [], back: [], error: true };
  }
}
