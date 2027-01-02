/**
 * «HFV in den Vordergrund» (Noah 29.11.2026 «1a 2b 3a 4a 5a», thread «HFV in den Vordergrund holen», first step): when your HFV
 * (heart rate variability, the nightly value of Fitbit, field `hrvMs`) is high, Heute says it once, quietly, as the first hint under
 * the banner. It speaks from `min` ms (usual 80, changeable) OR when the value is among your highest 10 % of the last 12 months
 * (changeable, can be switched off). Only a suggestion: «a good day for something demanding», never a diagnosis, never a duty.
 * Pure; tests/hfv.test.js. The calculation of the usual range is the one of «Auswerten» (auswerten/normal.js).
 */
import { addDays } from '../health.js';
import { normalOf, shareBelow } from '../auswerten/normal.js';
import { valueOf } from './body.js';

/** The setting: { on, min, top } (the hint on or off; the limit in ms; also the highest 10 % of your last 12 months). */
export const HFV_KEY = 'body.hfv';
export const HFV_DEFAULTS = { on: true, min: 80, top: true };
/** The limit may be set between these values (ms). */
export const HFV_MIN_LIMIT = 30;
export const HFV_MAX_LIMIT = 250;
/** The days the usual range looks at. */
export const HFV_LOOK_DAYS = 365;
/** From this many of 100 days lower, the hint says «higher than on n of 100 days». */
export const SHARE_SAY = 85;
/** The days of the little line next to the value. */
export const SPARK_DAYS = 14;

/** A clean setting (a wrong value falls back to the usual one). */
export function cleanHfv(v) {
  const m = Number(v?.min);
  return {
    on: v?.on !== false,
    min: v?.min != null && Number.isFinite(m) && m >= HFV_MIN_LIMIT && m <= HFV_MAX_LIMIT ? Math.round(m) : HFV_DEFAULTS.min,
    top: v?.top !== false,
    // «own»: the limit is yours (typed in or taken over); without it the hint speaks from the highest 10 % of your own 12 months (Noah «1a» 02.01.2027)
    ...(v?.own === true || (v?.min != null && Number.isFinite(m) && m >= HFV_MIN_LIMIT && m <= HFV_MAX_LIMIT && Math.round(m) !== HFV_DEFAULTS.min) ? { own: true } : {}),
  };
}

/**
 * The HFV from which a day counts as high («HFV hoch an 40 % der Tage», Noah «1a» 02.01.2027, thread «Puls- und Körperdiagramme»):
 * your own limit when you set one; otherwise the highest 10 % of your own last 12 months (so the hint speaks on about one day in ten,
 * not on every second day), and the old 80 ms only while the app does not know your normal yet or the 10 % rule is off.
 * s: cleanHfv() value; n: normalOf(…, 'hrv') or null. → { limit, via: 'min' | 'top' }
 */
export function limitOf(s, n) {
  const top = s.top && n && n.p90 > n.median ? Math.ceil(n.p90) : null;
  if (top != null && (!s.own || top < s.min)) return { limit: top, via: 'top' };
  return { limit: s.min, via: 'min' };
}

/** The day table of rows of healthDays: Map day → { hrv }. */
export const hfvTable = (health) => new Map((health ?? []).filter((r) => r?.date).map((r) => [r.date, { hrv: valueOf(r, 'hrv') }]));

/**
 * The hint for today. health: rows of healthDays (the last 12 months for the usual range, fewer still work); today: YYYY-MM-DD;
 * settings: the stored value of HFV_KEY.
 * → { kind: 'hfv', v, via: 'min' | 'top', min, usual (median of 12 months or null), lo, hi (the usual range or null), share (of 100 days lower, or null) } | null
 */
export function hfvHint({ health, today, settings }) {
  const s = cleanHfv(settings);
  if (!s.on) return null;
  const table = hfvTable(health);
  const v = table.get(today)?.hrv ?? null;
  if (v == null) return null;
  const n = normalOf(table, 'hrv', today);
  const lim = limitOf(s, n);
  if (v < lim.limit) return null;
  return {
    kind: 'hfv',
    v,
    via: lim.via,
    min: lim.via === 'min' ? s.min : Math.floor(lim.limit),
    usual: n ? Math.round(n.median) : null,
    lo: n ? Math.round(n.q1) : null, // your usual range (the middle half of 12 months, as on Auswerten › Stand)
    hi: n ? Math.round(n.q3) : null,
    share: shareBelow(table, 'hrv', v, today),
  };
}

/**
 * The one number the phone message needs (api/push.js asks Fitbit in the morning and compares): the lowest HRV that makes the hint speak today,
 * from your limit and, when switched on, your highest 10 % of the last 12 months. null when the hint is off. Never a health value of a day.
 */
export function hfvLimit({ health, today, settings }) {
  const s = cleanHfv(settings);
  if (!s.on) return null;
  const limit = limitOf(s, normalOf(hfvTable(health), 'hrv', today)).limit;
  return Math.min(HFV_MAX_LIMIT, Math.max(HFV_MIN_LIMIT, limit));
}

/** Which of the three sentences the hint says: 'share' (higher than on n of 100 days), 'usual' (above your usual range) or 'limit' (above your limit). */
export function hfvWording(h) {
  if (!h) return null;
  if (h.share != null && h.share >= SHARE_SAY) return 'share';
  if (h.hi != null && h.v > h.hi) return 'usual'; // above the usual range, never «above usual» while inside it (Noah «4a» 16.12.2026)
  return 'limit';
}

/**
 * The little line next to the value in the banner: the last SPARK_DAYS days of HFV (days without a value are skipped), scaled to
 * a box of w × h. → { points: [[x, y]], last: [x, y], limitY: number | null, n } | null under 3 values.
 */
export function hfvSpark(health, today, { min = HFV_DEFAULTS.min, w = 100, h = 34, pad = 4 } = {}) {
  const by = new Map((health ?? []).filter((r) => r?.date).map((r) => [r.date, valueOf(r, 'hrv')]));
  const vals = [];
  for (let i = SPARK_DAYS - 1; i >= 0; i--) vals.push({ i: SPARK_DAYS - 1 - i, v: by.get(addDays(today, -i)) ?? null });
  const have = vals.filter((p) => p.v != null);
  if (have.length < 3) return null;
  let lo = Math.min(...have.map((p) => p.v));
  let hi = Math.max(...have.map((p) => p.v));
  const inside = min >= lo - 8 && min <= hi + 8;
  if (inside) {
    lo = Math.min(lo, min);
    hi = Math.max(hi, min);
  }
  const span = Math.max(1, hi - lo);
  const x = (i) => pad + (i * (w - 2 * pad)) / (SPARK_DAYS - 1);
  const y = (v) => h - pad - ((v - lo) / span) * (h - 2 * pad);
  const points = have.map((p) => [Math.round(x(p.i) * 10) / 10, Math.round(y(p.v) * 10) / 10]);
  return { points, last: points[points.length - 1], limitY: inside ? Math.round(y(min) * 10) / 10 : null, n: have.length };
}
