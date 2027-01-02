/**
 * «HFV in den Vordergrund» (Noah 29.11.2026 «5a», thread «HFV in den Vordergrund holen»), step 2: what Auswerten › Verlauf says about a
 * high HFV: the limit of the hint as a line in the chart, your highest days of the last 12 months with what came before, what those
 * days have in common (sleep, the day before) and how they match your morning answer «energy».
 * Observation only, never a cause: many things change together. Pure over the day table (messwerte.js dayTable: rows with hrv, sleep in
 * minutes, time in seconds, azm) and the answers of the morning check (Map day → { energy 1–10 }). Tests: tests/hfv-auswerten.test.js.
 */
import { addDays } from '../health.js';
import { cleanHfv, limitOf, HFV_MIN_LIMIT, HFV_MAX_LIMIT } from '../home/hfv.js';
import { normalOf } from './normal.js';
import { rideHours } from './muster.js';

/** The days that make «your highest days»: the last 12 months. */
export const LOOK_DAYS = 365;
/** At least so many high days for a sentence about them, and so many other days to compare with. */
export const MIN_HIGH = 5;
export const MIN_OTHER = 20;
/** How many of the highest days the list shows. */
export const LIST_N = 5;
/** A sentence about sleep or movement speaks from this many minutes of difference. */
export const MIN_DIFF = 15;
/** A day before with less than this many minutes of moving counts as a rest day. */
export const REST_MIN = 10;

/** An HFV above this is taken for a measuring error (a watch that slipped): it is not ranked and not counted, but named (Impeccable Auswerten 01.01.2027, F8). */
export const HFV_IMPLAUSIBLE = 150;

const fin = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/**
 * The HFV from which a day counts as high, the same rule as the hint on Heute (home/hfv.js limitOf): your own limit, or the highest 10 %
 * of your 12 months when you set none (Noah «1a» 02.01.2027). settings: the stored value of body.hfv. → { on, limit } (limit null when the hint is off or nothing is known)
 */
export function highLimit(table, today, settings) {
  const s = cleanHfv(settings);
  if (!s.on) return { on: false, limit: null };
  return { on: true, limit: limitOf(s, s.top ? normalOf(table, 'hrv', today) : null).limit };
}

/** The limit the hint uses when you set none (the highest 10 % of your 12 months), or null when your own limit speaks or the app does not know your normal yet. */
export function autoLimit(table, today, settings) {
  const s = cleanHfv(settings);
  if (!s.on || s.own || !s.top) return null;
  const r = limitOf(s, normalOf(table, 'hrv', today));
  return r.via === 'top' ? r.limit : null;
}

/** All days of the last 12 months (today not counted) that have an HFV: [{ day, hrv }], newest first. */
function daysOf(table, today) {
  const out = [];
  for (let i = 1; i <= LOOK_DAYS; i++) {
    const day = addDays(today, -i);
    const hrv = fin(table.get(day)?.hrv);
    if (hrv != null && hrv <= HFV_IMPLAUSIBLE) out.push({ day, hrv });
  }
  return out;
}

/** The days of the last 12 months with an HFV above HFV_IMPLAUSIBLE, the highest first: [{ day, hrv }] (at most n). */
export function doubtfulDays(table, today, n = 3) {
  const out = [];
  for (let i = 1; i <= LOOK_DAYS; i++) {
    const day = addDays(today, -i);
    const hrv = fin(table.get(day)?.hrv);
    if (hrv != null && hrv > HFV_IMPLAUSIBLE) out.push({ day, hrv });
  }
  return out.sort((a, b) => b.hrv - a.hrv).slice(0, n);
}

/** How many days of the last 12 months count as high from `limit`. */
export function highCount(table, today, limit) {
  return limit == null ? 0 : daysOf(table, today).filter((d) => d.hrv >= limit).length;
}

/** The minutes of moving on a day (Strava time), 0 for a day without activity. */
const moved = (table, day) => Math.round((fin(table.get(day)?.time) ?? 0) / 60);

/**
 * Your highest days: [{ day, hrv, sleepMin (the night before, or null), prevMove (minutes of moving the day before), rest (that was a rest day) }],
 * the highest first (the newer one first when equal). Days under `limit` are not in it.
 */
export function topDays(table, today, limit, n = LIST_N) {
  if (limit == null) return [];
  return daysOf(table, today)
    .filter((d) => d.hrv >= limit)
    .sort((a, b) => b.hrv - a.hrv || (a.day < b.day ? 1 : -1))
    .slice(0, n)
    .map((d) => {
      const prev = addDays(d.day, -1);
      const hasPrev = table.has(prev);
      const pm = hasPrev ? moved(table, prev) : null;
      return { day: d.day, hrv: d.hrv, sleepMin: fin(table.get(d.day)?.sleep), prevMove: pm, rest: pm != null && pm < REST_MIN };
    });
}

/**
 * What the high days have in common against all the other days of the 12 months: { n, others, sleepDiff (minutes, + = slept longer),
 * moveDiff (minutes of moving the day before, + = more) } or null under MIN_HIGH high days or MIN_OTHER other days.
 * A difference under MIN_DIFF minutes is null (nothing to say).
 */
export function commonOfHigh(table, today, limit) {
  if (limit == null) return null;
  const all = daysOf(table, today);
  const high = all.filter((d) => d.hrv >= limit);
  const other = all.filter((d) => d.hrv < limit);
  if (high.length < MIN_HIGH || other.length < MIN_OTHER) return null;
  const sleepOf = (l) => l.map((d) => fin(table.get(d.day)?.sleep)).filter((v) => v != null);
  const moveOf = (l) => l.filter((d) => table.has(addDays(d.day, -1))).map((d) => moved(table, addDays(d.day, -1)));
  const diff = (a, b) => (a.length >= MIN_HIGH && b.length >= MIN_OTHER ? Math.round(mean(a) - mean(b)) : null);
  const keep = (v) => (v != null && Math.abs(v) >= MIN_DIFF ? v : null);
  const sleepDiff = keep(diff(sleepOf(high), sleepOf(other)));
  const moveDiff = keep(diff(moveOf(high), moveOf(other)));
  if (sleepDiff == null && moveDiff == null) return null;
  return { n: high.length, others: other.length, sleepDiff, moveDiff };
}

/**
 * How the high days match the morning answer «energy» (1–10): { n (high days with an answer), high (mean energy on them), other (mean on
 * the other days with an answer) } or null under MIN_HIGH answered high days or 10 answered other days.
 * felt: Map day → { energy }.
 */
export function feltOfHigh(table, felt, today, limit) {
  if (limit == null || !felt) return null;
  const hi = [];
  const lo = [];
  for (const d of daysOf(table, today)) {
    const e = fin(felt.get(d.day)?.energy);
    if (e == null) continue;
    (d.hrv >= limit ? hi : lo).push(e);
  }
  if (hi.length < MIN_HIGH || lo.length < 10) return null;
  const r = (v) => Math.round(v * 10) / 10;
  return { n: hi.length, high: r(mean(hi)), other: r(mean(lo)) };
}

/* ---------- idea 1: your own limit, learned from how you feel (Noah 29.11.2026 «alle 4») ---------- */
/** Days with both an HFV and a morning answer needed, the energy that counts as «felt great», and how many of each kind. */
export const MIN_PAIRS = 20;
export const GREAT = 8;
export const MIN_GREAT = 5;
export const MIN_REST = 10;
/** The days that felt great must be at least this many ms higher on average, else HFV says nothing about your feeling. */
export const MIN_GAP = 5;
/** A suggested limit is rounded to this step and only offered when it differs from the set one by at least that much. */
export const STEP = 5;

/**
 * A limit from your own feeling: the HFV that your «great» days (morning energy 8 or more) reach, as the lower quarter of those days,
 * rounded to 5 ms. Offered only after MIN_PAIRS days with both values, when great days are really higher than the rest, and when it
 * differs from the limit you set. → { limit, n (great days), great (mean HFV on them), rest (mean on the others) } or null.
 */
export function learnLimit(table, felt, today, current) {
  if (!felt) return null;
  const great = [];
  const rest = [];
  for (const d of daysOf(table, today)) {
    const e = fin(felt.get(d.day)?.energy);
    if (e == null) continue;
    (e >= GREAT ? great : rest).push(d.hrv);
  }
  if (great.length + rest.length < MIN_PAIRS || great.length < MIN_GREAT || rest.length < MIN_REST) return null;
  if (mean(great) - mean(rest) < MIN_GAP) return null;
  const sorted = [...great].sort((a, b) => a - b);
  const q1 = sorted[Math.round(0.25 * (sorted.length - 1))];
  const limit = Math.min(HFV_MAX_LIMIT, Math.max(HFV_MIN_LIMIT, Math.round(q1 / STEP) * STEP));
  if (current != null && Math.abs(limit - current) < STEP) return null;
  const r = (v) => Math.round(v * 10) / 10;
  return { limit, n: great.length, great: r(mean(great)), rest: r(mean(rest)) };
}

/* ---------- idea 2: your HFV after a long ride ---------- */
/** A ride of at least so many hours is a long one; the next days looked at; rides needed for a sentence. */
export const LONG_H = 3;
export const LOOK_AFTER = 4;
export const MIN_RIDES = 4;

/**
 * How many days your HFV needs after a long ride (at least LONG_H hours that day) to be at or over your usual again (the middle of the
 * 12 months): { n (rides), days (the middle one, LOOK_AFTER + 1 counts «later»), later (rides not back within LOOK_AFTER days), usual }
 * or null under MIN_RIDES rides with values afterwards. The last LOOK_AFTER days are not looked at (the days after are not there yet).
 * `key` 'rhr' asks the same for the resting pulse (Noah 09.12.2026 «alle 1-12», Idee 12): back is at or UNDER the usual, since a lower pulse is calmer.
 */
export function recoveryAfterRides(table, today, key = 'hrv') {
  const n = normalOf(table, key, today);
  if (!n) return null;
  const back = [];
  for (let i = LOOK_AFTER + 1; i <= LOOK_DAYS; i++) {
    const day = addDays(today, -i);
    if (rideHours(table.get(day)) < LONG_H) continue;
    const vals = Array.from({ length: LOOK_AFTER }, (_, k) => fin(table.get(addDays(day, k + 1))?.[key]));
    if (!vals.some((v) => v != null)) continue;
    const k = vals.findIndex((v) => v != null && (key === 'rhr' ? v <= n.median : v >= n.median));
    back.push(k < 0 ? LOOK_AFTER + 1 : k + 1);
  }
  if (back.length < MIN_RIDES) return null;
  const sorted = [...back].sort((a, b) => a - b);
  return { n: back.length, days: sorted[sorted.length >> 1], later: back.filter((b) => b > LOOK_AFTER).length, usual: Math.round(n.median) };
}

/* ---------- idea 3: one sentence about the week ---------- */
/** Days of a week with an HFV needed for the sentence. */
export const MIN_WEEK_DAYS = 3;
/** A difference of less than this many ms reads as «about your usual». */
export const SAME_MS = 2;

/**
 * Your HFV in the week from monday to sunday against your usual (the middle of the 12 months before): { v (mean), diff (ms to the middle, + = above), n (days),
 * lo, hi (the usual range), place ('above' | 'in' | 'below' the range) }
 * or null under MIN_WEEK_DAYS days with a value or without a usual range. table: Map day → { hrv }.
 */
export function weekHfv(table, monday, sunday) {
  const vals = [];
  for (let d = monday; d <= sunday; d = addDays(d, 1)) {
    const v = fin(table.get(d)?.hrv);
    if (v != null) vals.push(v);
  }
  const n = normalOf(table, 'hrv', monday);
  if (vals.length < MIN_WEEK_DAYS || !n) return null;
  const v = Math.round(mean(vals));
  const diff = v - Math.round(n.median);
  // lo–hi: your usual range (the middle half of the 12 months, as on Auswerten › Stand); place says where the week lies against it (Noah «4a» 16.12.2026)
  const lo = Math.round(n.q1);
  const hi = Math.round(n.q3);
  return { v, diff: Math.abs(diff) < SAME_MS ? 0 : diff, n: vals.length, lo, hi, place: v > hi ? 'above' : v < lo ? 'below' : 'in' };
}
