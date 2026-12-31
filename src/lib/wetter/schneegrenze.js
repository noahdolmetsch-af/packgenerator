/**
 * «Schneefallgrenze» (Noah 04.11.2026 «1b 2a 3a 4a 5a»): the snow line in metres above sea level, every day
 * on the weather page and on Heute. No new request: the weather core (kern.js) keeps Open-Meteo's own
 * `snowfall_height` (where a model has it) and the freezing level for every hour.
 *
 * - lineOf: the snow line of one hour. Open-Meteo's own value when it has one («1b»), else the freezing
 *   level minus 300 m (the rule of thumb of the map and the ski tours, «wenn nicht verfügbar wird a angezeigt»).
 *   Rounded to 100 m: it is a forecast, not a measurement.
 * - lineNow, lineRange, lineSlots: the line now, its low and high over the day (6–21 h) and at six times.
 * - lowHint (4a): the line is down to your own height (the height of the place, or the one you set) AND in the
 *   same hour precipitation is expected AND it is cold enough at the place (08.11.2026: the line alone says only
 *   «where snow would fall if it fell», not that it falls).
 *
 * Everything is a suggestion and switchable: settings 'snowOwnM' (own height, empty = the place) and
 * 'snowHome' (false = no line on Heute). Pure functions, tested in tests/schneegrenze.test.js.
 */
import { hoursBetween, localDate, localHour, atLocal, wet } from './kern.js';

/** How far below the freezing level snow still falls (the same rule as map/wx.js and kern.js snowOnRoute). */
export const BELOW_FREEZING_M = 300;
export const STEP_M = 100;
/** At or below this temperature at the place (2 m) precipitation can still come as snow (08.11.2026). */
export const SNOW_TEMP_C = 2;
export const SLOTS = [6, 9, 12, 15, 18, 21];
/** From this hour the tiles show tomorrow's early morning to afternoon (Noah «2a» 29.12.2026): the hours of today are past by then. */
export const EVENING_FROM = 18;
export const TOMORROW_SLOTS = [6, 9, 12, 15];
/** The day the tiles show: { date, tomorrow, slots } at the place (offset in seconds). */
export function slotDay(now = Date.now(), off = 0) {
  const d = localDate(now, off);
  if (localHour(now, off) < EVENING_FROM) return { date: d, tomorrow: false, slots: SLOTS };
  return { date: localDate(atLocal(d, 12, off) + 24 * 36e5, off), tomorrow: true, slots: TOMORROW_SLOTS };
}
export const OWN_KEY = 'snowOwnM';
export const HOME_KEY = 'snowHome';

const fin = (v) => typeof v === 'number' && Number.isFinite(v);
const round = (m) => Math.max(0, Math.round(m / STEP_M) * STEP_M);

/** One hour → { m, own } (own: Open-Meteo's value, else the rule of thumb) or null without any value. */
export function lineOf(h) {
  if (fin(h?.snowH)) return { m: round(h.snowH), own: true };
  if (fin(h?.frz)) return { m: round(h.frz - BELOW_FREEZING_M), own: false };
  return null;
}

/** The line in the hour that holds `now` → { m, own } or null. */
export function lineNow(core, now = Date.now()) {
  const h = (core?.hours ?? []).find((x) => x.ms <= now && now < x.ms + 36e5);
  return lineOf(h);
}

/** Today's hours of the day (6–21 h at the place). */
const dayHours = (core, now) => {
  const off = core?.offset ?? 0;
  const d = localDate(now, off);
  return hoursBetween(core, atLocal(d, 6, off), atLocal(d, 22, off));
};

/** The low and the high line of today's day (6–21 h) → { min, max, own } or null. */
export function lineRange(core, now = Date.now()) {
  const ls = dayHours(core, now).map(lineOf).filter(Boolean);
  if (!ls.length) return null;
  const ms = ls.map((l) => l.m);
  return { min: Math.min(...ms), max: Math.max(...ms), own: ls.every((l) => l.own) };
}

/** The line at 6, 9, 12, 15, 18 and 21 h today (from 18 h: at 6, 9, 12 and 15 h tomorrow) → [{ hour, m }] (an hour without a value is left out). */
export function lineSlots(core, now = Date.now()) {
  const off = core?.offset ?? 0;
  const day = slotDay(now, off);
  return hoursBetween(core, atLocal(day.date, 6, off), atLocal(day.date, 22, off))
    .filter((h) => day.slots.includes(localHour(h.ms, off)))
    .map((h) => ({ hour: localHour(h.ms, core?.offset ?? 0), line: lineOf(h) }))
    .filter((s) => s.line)
    .map((s) => ({ hour: s.hour, m: s.line.m, own: s.line.own }));
}

/** True when every shown value is only the rule of thumb (so the note says «about 300 m below the freezing level»). */
export const allApprox = (items) => items.length > 0 && items.every((x) => x.own === false);

/** The height that counts as «yours»: the one you set, else the height of the place. */
export const ownHeight = (core, set) => (fin(set) && set >= 0 ? Math.round(set) : fin(core?.elev) ? Math.round(core.elev) : null);

/**
 * 4a: snow is possible at your height: in ONE hour from now to the end of the day the line is down to your height
 * (one step of 100 m above it still counts: the line is rounded), precipitation is expected there (`wet`: a chance
 * of 50 % or more, or 0.3 mm) and the temperature at the place is at most SNOW_TEMP_C (a missing temperature does
 * not block). → { m (the lowest line of those hours), ownM, from (ms of the first such hour), hour (its local hour),
 * running (that hour is already on) } or null. A hint, never a warning of danger. A dry or mild day gives none.
 */
export function lowHint(core, now = Date.now(), ownM = null) {
  if (!fin(ownM)) return null;
  const off = core?.offset ?? 0;
  const hit = hoursBetween(core, now - 36e5 + 1, atLocal(localDate(now, off), 24, off))
    .map((h) => ({ h, line: lineOf(h) }))
    .filter(({ h, line }) => line && line.m <= ownM + STEP_M && wet(h) && !(fin(h.temp) && h.temp > SNOW_TEMP_C));
  if (!hit.length) return null;
  const first = hit[0].h;
  return { m: Math.min(...hit.map((x) => x.line.m)), ownM, from: first.ms, hour: localHour(first.ms, off), running: first.ms <= now };
}
