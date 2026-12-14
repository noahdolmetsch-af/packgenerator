/**
 * «Runde für mich»: what the day asks of a round, said in a few quiet lines (the Leitsatz: «Schluss mit vergessenen Regenjacken
 * und leeren Akkus»). Light: when the sun sets, and the latest start for the riding time; weather: rain before (mud), frost (ice in
 * the shade), snow up high. All from the sun (blockplan.js, computed on the device) and the forecast cell the tours use
 * (vorschlaege/wetter.js, Open-Meteo, only the coordinates of the home place rounded to a cell go out). Only hints, never a rule.
 * Each line is { key, vars, level: 'warn' | 'info' } with an English key for t().
 * Tested in tests/runde.test.js.
 */
import { sunTimes, offsetFor } from '../blockplan.js';
import { LIMITS, rainBefore, snowCheck, indexOfDate } from '../vorschlaege/wetter.js';
import { winterMinutes } from './bewerten.js';

export const BUFFER_MIN = 20;
/** Frost from this minimum (°C): ice can lie in the shade of forest tracks. */
export const FROST_C = 1;

const fin = (v) => Number.isFinite(Number(v));
const clock = (ms, day) => new Date(ms + offsetFor(day) * 6e4).toISOString().slice(11, 16);

/**
 * The light of the day for a round: { rise, set, minutes (riding time), latest (the latest start as HH:MM, or null when even the
 * earliest start is too late), early (the earliest start, a quarter of an hour before sunrise), lights (true when the round cannot
 * be ridden in daylight) } or null.
 */
export function lightOf(place, day, { km, gainM }) {
  const lat = Number(place?.lat);
  const lon = Number(place?.lon);
  if (!fin(lat) || !fin(lon) || !day) return null;
  const sun = sunTimes(day, lat, lon);
  if (!sun) return null;
  const minutes = winterMinutes(km, gainM);
  const latestMs = sun.set - (minutes + BUFFER_MIN) * 6e4;
  const earlyMs = sun.rise - 15 * 6e4;
  const lights = latestMs < earlyMs;
  return { rise: clock(sun.rise, day), set: clock(sun.set, day), minutes, early: clock(earlyMs, day), latest: lights ? null : clock(latestMs, day), lights };
}

/** The light as one line: { key, vars, level }. */
export function lightLine(l) {
  if (!l) return null;
  if (l.lights) return { key: 'Daylight from {rise} to {set} is too short for this round (about {h} h riding). Take lights.', vars: { rise: l.rise, set: l.set, h: Math.round(l.minutes / 6) / 10 }, level: 'warn' };
  return { key: 'Sunset at {set}. To be back in the light, start by {latest}.', vars: { set: l.set, latest: l.latest }, level: 'info' };
}

/**
 * The weather lines for a day. wx: the cell of loadWetter ({ elevation, days }), day: 'YYYY-MM-DD', round: { maxEle }, measure: { track }.
 * → [{ key, vars, level }] (no line when there is nothing to say or no forecast).
 */
export function weatherLines(wx, day, round = {}, measure = {}) {
  const days = wx?.days ?? [];
  const i = indexOfDate(days, day);
  if (i < 0) return [];
  const d = days[i];
  const out = [];
  const before = rainBefore(days, i);
  if (before !== null && before >= LIMITS.wetTrail) out.push({ key: 'It rained {mm} mm in the last two days: mud on the forest tracks.', vars: { mm: Math.round(before) }, level: 'warn' });
  if (fin(d.rain) && d.rain >= LIMITS.rainFair) out.push({ key: 'Rain on the day ({mm} mm): take the rain jacket.', vars: { mm: Math.round(d.rain) }, level: 'warn' });
  else if (fin(d.chance) && d.chance >= LIMITS.chanceFair) out.push({ key: 'Rain is possible ({pct} %): take the rain jacket.', vars: { pct: Math.round(d.chance) }, level: 'info' });
  if (fin(d.tmin) && d.tmin <= FROST_C) out.push({ key: 'Frost (down to {c} °C): ice can lie on tracks in the shade.', vars: { c: Math.round(d.tmin) }, level: 'warn' });
  if (fin(d.gust) && d.gust >= LIMITS.gustFair) out.push({ key: 'Gusts up to {kmh} km/h.', vars: { kmh: Math.round(d.gust) }, level: 'info' });
  const snow = fin(round?.maxEle) ? snowCheck({ max: round.maxEle }, days, i, wx?.elevation ?? null) : null;
  if (snow) out.push({ key: snow.state === 'falls' ? 'Snow falls from about {m} m; the highest point is {max} m.' : 'Fresh snow lies from about {m} m; the highest point is {max} m.', vars: { m: snow.from, max: snow.max }, level: 'warn' });
  return out;
}

/** All lines of the day: the light first, then the weather. */
export function dayLines({ place, day, wx, round, measure }) {
  const light = lightLine(lightOf(place, day, { km: round.km, gainM: round.gainM }));
  return [...(light ? [light] : []), ...weatherLines(wx, day, round, measure)];
}
