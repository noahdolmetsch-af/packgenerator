/**
 * «Pflege nach der Fahrt» (Noah 06.12.2026 «1a 2a 3a 4a 5a», Velos 5a): after a wet, dirty or long ride the tour page says
 * what the bike could use now, in one quiet line. Nothing is a duty, every tap can be undone.
 *
 *  - wet: the start was wet (rain.js wetOf; the chain reminder after rain has existed since Paket VG 1128);
 *  - dirty: only you know it: one tap «It was dirty» marks the days (settings `griff.dirty`: { [bikeId]: [day, …] });
 *  - long: the tour (or the bike's rides of that day together) reaches `longKm` or `longHours` (prefs of griff.js).
 * Wet → dry and oil the chain · dirty → wash the bike, clean and oil the chain · long → oil the chain, look at tyres and bolts.
 * «Done» writes what the buttons of Today write (quickcare.js quickLog: a service of the chain, a wash).
 * Pure functions, tested in tests/afterride.test.js.
 */
import { careStreak, lastChainCare, WET_LOOK_DAYS } from '../griff.js';

export const DIRTY_KEY = 'griff.dirty';
/** The dirty marks are kept this many days (older rides no longer count for a hint). */
export const DIRTY_KEEP_DAYS = 120;
export const REASONS = ['wet', 'dirty', 'long'];
/** A tour counts as long from this many km or hours (Noah 06.12.2026 «2a»); the two numbers live in the prefs record `griff.prefs` (longKm, longHours; null = never long). */
export const LONG_STD = { longKm: 100, longHours: 4 };
const okNum = (v) => typeof v === 'number' && Number.isFinite(v);

/** The long-ride limits from the stored prefs, with the suggestions for what is missing. */
export function longOf(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const km = Object.hasOwn(r, 'longKm') ? r.longKm : LONG_STD.longKm;
  const h = Object.hasOwn(r, 'longHours') ? r.longHours : LONG_STD.longHours;
  return { longKm: okNum(km) && km > 0 ? Math.round(km) : null, longHours: okNum(h) && h > 0 ? Math.round(h * 2) / 2 : null };
}

const DAY = 864e5;
const isDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
const addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
const isRide = (e) => e?.kind === 'ride' && e.state === 'counted' && isDay(e.date);

/** The stored dirty marks made safe: { [bikeId]: [day, …] } (days sorted, no doubles). */
export function dirtyOf(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [id, days] of Object.entries(raw)) {
    const list = [...new Set((Array.isArray(days) ? days : []).filter(isDay))].sort();
    if (id && list.length) out[id] = list;
  }
  return out;
}

/** Mark (on) or unmark (off) a day as dirty for one bike → the new record; days older than DIRTY_KEEP_DAYS drop out. */
export function markDirty(raw, bikeId, day, on, today) {
  const rec = dirtyOf(raw);
  const from = addDays(today, -DIRTY_KEEP_DAYS);
  const days = new Set((rec[bikeId] ?? []).filter((d) => d >= from));
  if (on) days.add(day);
  else days.delete(day);
  const next = { ...rec };
  if (days.size) next[bikeId] = [...days].sort();
  else delete next[bikeId];
  return next;
}

/** The bike's counted rides on the days from..to (both included). */
export const ridesOn = (entries = [], bikeId, from, to) => entries.filter((e) => isRide(e) && e.bikeId === bikeId && e.date >= from && e.date <= to);

/** The bike of a tour: the trip's own bike, else the one with the most km on those days. null without a ride. */
export function bikeOfTour(entries = [], from, to, tripBikeId = null) {
  const by = {};
  for (const e of entries) if (isRide(e) && e.bikeId && e.date >= from && e.date <= to) by[e.bikeId] = (by[e.bikeId] ?? 0) + (Number(e.km) || 0);
  if (tripBikeId && by[tripBikeId] != null) return tripBikeId;
  const best = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
  return best ? best[0] : null;
}

/**
 * Why this tour calls for care: { wet, dirty, long, any, reasons: ['wet', …] }.
 * from..to: the tour's days; km and movingS (seconds): the tour's own values when known; longKm / longHours null = never «long».
 */
export function tourNeeds({ entries = [], bikeId, from, to, km = null, movingS = null, isWet = null, dirty = {}, longKm = 100, longHours = 4 } = {}) {
  const rides = ridesOn(entries, bikeId, from, to);
  const ledgerKm = rides.reduce((s, e) => s + (Number(e.km) || 0), 0);
  const total = Math.max(Number(km) || 0, ledgerKm);
  const wet = rides.some((e) => isWet?.(e));
  const marks = dirtyOf(dirty)[bikeId] ?? [];
  const dirtyNow = marks.some((d) => d >= from && d <= to);
  const long = (longKm != null && total >= longKm) || (longHours != null && Number(movingS) >= longHours * 3600);
  const reasons = REASONS.filter((r) => ({ wet, dirty: dirtyNow, long })[r]);
  return { wet, dirty: dirtyNow, long: !!long, any: reasons.length > 0, reasons, km: Math.round(total) };
}

/** Is the last tour day within WET_LOOK_DAYS (and not in the future)? Older tours stay quiet. */
export function inLookWindow(to, today) {
  if (!isDay(to) || !isDay(today)) return false;
  return to <= today && to >= addDays(today, -(WET_LOOK_DAYS - 1));
}

/** Has the chain had a service (or a new chain) on or after the last tour day? bike: as stored. */
export function caredSince(bike, to) {
  const care = lastChainCare(bike);
  return !!care && care >= to;
}

/** Does the tour still wait for care? Within the look window and no chain service since the last tour day. */
export const stillOpen = (bike, to, today) => inLookWindow(to, today) && !caredSince(bike, to);

/** The days of one bike that called for care (wet, marked dirty, or a day's km at `longKm`), oldest first: the base of the streak. */
export function needDaysOf(entries = [], bikeId, { isWet = null, dirty = {}, longKm = 100 } = {}) {
  const km = {};
  const days = new Set();
  for (const e of entries) {
    if (!isRide(e) || e.bikeId !== bikeId) continue;
    km[e.date] = (km[e.date] ?? 0) + (Number(e.km) || 0);
    if (isWet?.(e)) days.add(e.date);
  }
  for (const d of dirtyOf(dirty)[bikeId] ?? []) days.add(d);
  if (longKm != null) for (const [d, v] of Object.entries(km)) if (v >= longKm) days.add(d);
  return [...days].sort();
}

/** «Of 10 rides that called for care you cared for the chain after 8»: { cared, of, streak }, or null with fewer than two rides. */
export function careRate(bike, entries, today, opts) {
  const days = needDaysOf(entries, bike?.id, opts);
  if (days.length < 2) return null;
  return careStreak(bike, days, today);
}

/** The line for each reason: the English text for t(). */
export const REASON_LINE = {
  wet: 'Wet: dry the chain, then oil it.',
  dirty: 'Dirty: wash the bike, clean and oil the chain.',
  long: 'Long: oil the chain, take a short look at tyres and bolts.',
};

/** What «Done» writes: the chain is serviced; a dirty ride also writes a wash. */
export const doneKinds = (needs) => (needs?.dirty ? ['chain', 'wash'] : ['chain']);
