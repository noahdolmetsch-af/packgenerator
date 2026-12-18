/**
 * «Zug zum Start und zurück» for a ski tour (Noah 17.12.2026 «Idee 3»): the public timetable (transport.opendata.ch) from the home station to the
 * stop nearest to the start of the route, and the last connection back in the evening. The parts of the timetable come from
 * vorschlaege/fahrplan.js (same station, same answers). Asked only when the person taps «Look up the timetable», the start of the route
 * (a mountain place, rounded to about 100 m) is the only place that is sent, never the home place. Kept in memory only, never saved.
 * A suggestion: the person puts a time into the plan with a tap, nothing is filled in alone.
 */
import { connectionsUrl, nearUrl, parseNear, parseConnections } from '../vorschlaege/fahrplan.js';

export const OUT_FROM = '05:30';
export const BACK_FROM = '15:00';
export const SKI_TRAIN_FRESH_MS = 3 * 3600 * 1000;

const memory = new Map();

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

/** The last connection of the day among those found, by departure (the answers come in order, a later day sorts last). */
export const lastOf = (list = []) => list.reduce((m, c) => (!m || c.dep > m.dep ? c : m), null);

/**
 * { stop: { name, m } | null, out: [connection], back: connection | null, same, error }. args: home (station name), start ([lat, lon] of the route),
 * date (YYYY-MM-DD). opts: fetcher, now, force.
 */
export async function loadSkiTrain({ home, start, date }, opts = {}) {
  if (!home || !Array.isArray(start) || !date) return { stop: null, out: [], back: null, same: false, error: false, none: true };
  const fetcher = opts.fetcher ?? ((...a) => fetch(...a));
  const now = opts.now ?? Date.now();
  const k = `${home}|${Number(start[0]).toFixed(3)},${Number(start[1]).toFixed(3)}|${date}`;
  const hit = memory.get(k);
  if (hit && now - hit.at < SKI_TRAIN_FRESH_MS && !opts.force) return hit.rec;
  try {
    const stop = parseNear(await ask(nearUrl(start[0], start[1]), fetcher), 1)[0] ?? null;
    if (!stop) return { stop: null, out: [], back: null, same: false, error: false, none: true };
    const same = stop.name.toLowerCase() === home.toLowerCase();
    const out = same ? [] : parseConnections(await ask(connectionsUrl(home, stop.name, date, OUT_FROM, 4), fetcher));
    const back = same ? null : lastOf(parseConnections(await ask(connectionsUrl(stop.name, home, date, BACK_FROM, 16), fetcher)));
    const rec = { stop, out, back, same, error: false };
    memory.set(k, { at: now, rec });
    return rec;
  } catch {
    return { stop: null, out: [], back: null, same: false, error: true };
  }
}

export const clearSkiTrain = () => memory.clear();
