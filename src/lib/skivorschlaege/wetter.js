/**
 * «Wetter» of the ski tour suggestions (Noah «4a»): numbers only, for the suggestions that are on the screen. No traffic light, no rating,
 * no order by snowfall: the app never says whether the snow or the weather is good (lib/mountain/snow.js). Sun hours, fresh snow, wind and
 * the freezing level of the next three days and the fresh snow of the last three, at the height of the peak.
 *
 * One request for all cells: the start of a route falls into a cell of 0.25° (about 20 km); only these map points go out, never your home place.
 * The snow depth is the value of the weather model at noon, at the height of its cell (cellM), a number and not a measurement of a station.
 * The answer is kept for three hours (db.meta, like the weather of the mountain bike tours) and shown with its age when it is old.
 * Pure parts tested in tests/skivorschlaege.test.js.
 */
import { OPEN_METEO } from '../wetter/kern.js';

export const CELL = 0.25;
export const PAST_DAYS = 3;
export const FORECAST_DAYS = 4;
export const KEY = 'wx-ski';
export const MAX_AGE_H = 3;
/** The temperature falls 0.65 °C per 100 m. */
const LAPSE = 0.0065;

const fin = (x) => typeof x === 'number' && Number.isFinite(x);
export const cellKey = (lat, lon) => `${Math.round(lat / CELL)}:${Math.round(lon / CELL)}`;
export const cellCentre = (k) => k.split(':').map((n) => Number(n) * CELL);
export const cellOf = (r) => (r?.start ? cellKey(r.start[0], r.start[1]) : null);
export const cellsOf = (routes = []) => [...new Set(routes.map(cellOf).filter(Boolean))].sort();

export function wetterUrl(cells = []) {
  const c = cells.map(cellCentre);
  const q = new URLSearchParams({
    latitude: c.map((p) => p[0].toFixed(3)).join(','),
    longitude: c.map((p) => p[1].toFixed(3)).join(','),
    daily: 'sunshine_duration,snowfall_sum,temperature_2m_max,temperature_2m_min,wind_speed_10m_max',
    hourly: 'freezing_level_height,snow_depth',
    past_days: String(PAST_DAYS),
    forecast_days: String(FORECAST_DAYS),
    timezone: 'Europe/Zurich',
    wind_speed_unit: 'kmh',
  });
  return `${OPEN_METEO}?${q}`;
}

/** The answer of Open-Meteo → { [cell]: { elevation, days: [{ date, sunH, snowCm, tmax, tmin, windKmh, freezeM }] } }. */
export function parseWetter(json, cells = []) {
  const list = Array.isArray(json) ? json : json ? [json] : [];
  const out = {};
  list.forEach((p, i) => {
    const k = cells[i];
    const d = p?.daily;
    if (!k || !Array.isArray(d?.time)) return;
    const high = new Map();
    const depth = new Map(); // the snow depth of the model at noon (m), «Noah 04.12.2026 4a»: a number at the height of the cell, not a measurement
    (p.hourly?.time ?? []).forEach((stamp, j) => {
      const v = p.hourly.freezing_level_height?.[j];
      const day = String(stamp).slice(0, 10);
      if (fin(v) && (!high.has(day) || v > high.get(day))) high.set(day, v);
      const sd = p.hourly.snow_depth?.[j];
      if (fin(sd) && String(stamp).slice(11, 13) === '12') depth.set(day, sd);
    });
    const num = (a, j) => (fin(a?.[j]) ? a[j] : null);
    out[k] = {
      elevation: fin(p.elevation) ? p.elevation : null,
      days: d.time.map((date, j) => ({
        date,
        sunH: fin(d.sunshine_duration?.[j]) ? Math.round((d.sunshine_duration[j] / 3600) * 10) / 10 : null,
        snowCm: num(d.snowfall_sum, j),
        tmax: num(d.temperature_2m_max, j),
        tmin: num(d.temperature_2m_min, j),
        windKmh: num(d.wind_speed_10m_max, j),
        freezeM: high.has(date) ? Math.round(high.get(date) / 50) * 50 : null,
        snowDepthCm: depth.has(date) ? Math.round(depth.get(date) * 100) : null,
      })),
    };
  });
  return out;
}

export const addDays = (date, n) => {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** The numbers for a route: { fresh3: cm of fresh snow in the last three days, days: [{ date, sunH, snowCm, windKmh, freezeM, topC }] for today and the next two days, past: the same for the last three days }. */
export function numbersOf(data, route, today) {
  const cell = data?.[cellOf(route)];
  if (!cell) return null;
  const up = fin(cell.elevation) ? Math.max(0, route.alt - cell.elevation) : 0;
  const by = Object.fromEntries(cell.days.map((x) => [x.date, x]));
  const fresh3 = [1, 2, 3].reduce((n, k) => n + (by[addDays(today, -k)]?.snowCm ?? 0), 0);
  const rowOf = (x) => ({ ...x, topC: fin(x.tmax) ? Math.round((x.tmax - LAPSE * up) * 10) / 10 : null });
  const days = [0, 1, 2].map((k) => by[addDays(today, k)]).filter(Boolean).map(rowOf);
  // the last three days one by one (Noah 17.12.2026 «Idee 4»): what fell and blew, oldest first
  const past = [3, 2, 1].map((k) => by[addDays(today, -k)]).filter(Boolean).map(rowOf);
  return days.length ? { fresh3: Math.round(fresh3 * 10) / 10, cellM: fin(cell.elevation) ? Math.round(cell.elevation / 10) * 10 : null, days, past } : null;
}

/**
 * The numbers for these routes: every cell is kept with its own time (db.meta), a cell older than three hours is asked again (one request for all
 * missing cells, online only). → { data, at } (at: the oldest cell shown) or null. A failing service keeps old cells for a day.
 */
export async function loadWetter(db, routes, { fetcher = fetch, now = Date.now(), online = typeof navigator === 'undefined' ? true : navigator.onLine !== false } = {}) {
  const cells = cellsOf(routes);
  if (!cells.length) return null;
  const kept = (await db.meta.get(KEY)) ?? { key: KEY, cells: {} };
  const have = kept.cells ?? {};
  const stale = cells.filter((k) => !have[k] || now - have[k].at >= MAX_AGE_H * 36e5);
  if (stale.length && online) {
    try {
      const res = await fetcher(wetterUrl(stale));
      if (res.ok) {
        const data = parseWetter(await res.json(), stale);
        const next = { ...have };
        for (const [k, v] of Object.entries(data)) next[k] = { at: now, ...v };
        // keep the file small: only the cells of the last day
        for (const k of Object.keys(next)) if (now - next[k].at > 24 * 36e5) delete next[k];
        await db.meta.put({ key: KEY, cells: next });
        Object.assign(have, next);
      }
    } catch {
      /* offline or the service failed: the kept cells below */
    }
  }
  const data = {};
  let at = now;
  for (const k of cells) {
    if (have[k] && now - have[k].at < 24 * 36e5) {
      data[k] = have[k];
      at = Math.min(at, have[k].at);
    }
  }
  return Object.keys(data).length ? { data, at } : null;
}
