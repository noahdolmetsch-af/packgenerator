/**
 * «Auswerten neu» Teil 2, Reiter «Woche» (Noah 24.11.2026 «1b 2a 3b 4a 5a», Entwurf B «Wochenbericht»): what you did in a week,
 * a month or a year, and how you recovered in it, against YOUR OWN usual range. Pure functions; the page is
 * src/pages/AuswertenWoche.svelte. The hours come from the same units as the Sports year (flow/einheiten.js, sportjahr.js).
 * Observation only: where a value stood, never why.
 */
import { addDays } from '../health.js';
import { rangeOf, STEPPED } from '../flow/zeitraum.js';
import { normalOf, placeIn, valuesOf, NORMAL_KEYS } from './normal.js';

const fin = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
/** The mean of the days with a value: the ONE calculation of the body values on the week page (Noah 05.12.2026 «1a»), the same as the tiles of «Body this week». */
const mean = (s) => (s.length ? s.reduce((a, x) => a + x, 0) / s.length : null);
/** Fewer days with a value than this: no middle for the period (a single night says little). */
export const MIN_DAYS = 3;

/**
 * The period one step before the shown one ({ from, to, part? }), null for «All» and an own range. A running week, month or year meets
 * the same days of the one before (`part: true`), never the whole one (week: Noah 05.12.2026 «1a»; month and year: Noah «D1» 10.12.2026,
 * Datenprüfung mit seinem Backup: «December so far» stood against the whole of November and looked like −70 %).
 */
export function prevRange(period, today) {
  if (!STEPPED.includes(period.mode)) return null;
  const now = rangeOf(period, today);
  const whole = rangeOf({ ...period, back: (period.back ?? 0) + 1 }, today);
  if (period.mode === 'week') {
    const full = addDays(now.from, 6);
    return { from: addDays(now.from, -7), to: addDays(now.to, -7), ...(now.to < full ? { part: true } : {}) };
  }
  const end = period.mode === 'month' ? addDays(monthAfter(now.from), -1) : `${now.from.slice(0, 4)}-12-31`;
  if (now.to >= end) return { from: whole.from, to: whole.to };
  // the same day of the period before, never past its end (the 31st of a 30-day month, the 29th of February)
  const same = period.mode === 'month' ? `${whole.from.slice(0, 8)}${now.to.slice(8)}` : `${whole.from.slice(0, 4)}${now.to.slice(4)}`;
  let to = same;
  while (!validDay(to)) to = `${to.slice(0, 8)}${String(Number(to.slice(8)) - 1).padStart(2, '0')}`; // the 31st of a 30-day month: its 30th
  if (to > whole.to) to = whole.to;
  return { from: whole.from, to, part: true };
}
const monthAfter = (first) => {
  const [y, m] = first.split('-').map(Number);
  return m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, '0')}-01`;
};
const validDay = (d) => {
  const x = new Date(`${d}T12:00:00Z`);
  return !Number.isNaN(x.getTime()) && x.toISOString().slice(0, 10) === d;
};

/** The change of a number against the one before in whole percent (+/−), null without a base. */
export function changePct(now, before) {
  if (!(before > 0) || !Number.isFinite(now)) return null;
  return Math.round((now / before - 1) * 100);
}

/**
 * The mean per day of HRV, resting pulse and sleep in the days from..to, against the own usual range of the 12 months before the end of the period:
 * [{ key, mean, n, normal, place }] for every value with at least MIN_DAYS days; place 'below' | 'usual' | 'above' | null.
 */
export function periodRecovery(table, win, today) {
  const end = win.to < today ? win.to : today;
  const out = [];
  for (const key of NORMAL_KEYS) {
    const v = valuesOf(table, key, win.from, win.to);
    if (v.length < MIN_DAYS) continue;
    const m = mean(v);
    const normal = normalOf(table, key, addDays(end, 1));
    out.push({ key, mean: m, n: v.length, normal, place: normal ? placeIn(normal, m) : null });
  }
  return out;
}

/** The longest units of a list (most minutes first), at most n; a unit without minutes is left out. */
export function longest(units = [], n = 3) {
  return units
    .filter((u) => fin(Number(u.min)) > 0)
    .sort((a, b) => Number(b.min) - Number(a.min) || b.day.localeCompare(a.day))
    .slice(0, n);
}
