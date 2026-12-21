/**
 * «Hörbuch für die Tour» (Noah 21.12.2026, idea 1, answers «1b 2c 3b 4a 5b»): when a tour starts within TOUR_DAYS days, the page Hörbücher
 * shows on top a shelf «Fits your tour on …» and the card «Ready for today?» one book (1b). Books about as long as the ride come first, long
 * ones stay with a hint «enough for n rides» (2c); there is no length filter for it (3b). «Save for the tour» keeps as many chapters on the
 * phone as the ride lasts, from the chapter you are at (4a); the chapters are not spread over stages, you just listen on (5b).
 * Pure, tested in tests/hoeren-tourbuch.test.js; the network part is tourbuch-api.js.
 */
import { nextTrip } from '../debrief.js';
import { domainOf } from '../domains.js';

export const TOUR_DAYS = 7;
/** The kind of book for a kind of tour (ids of katalog.js ARTEN; both stand on the page as shelves, so their books are already loaded). */
export const ART_FOR_KIND = { bikepacking: 'abenteuer', ski: 'berge', hiking: 'berge', weekend: 'abenteuer', travel: 'abenteuer' };
export const artForTrip = (trip) => ART_FOR_KIND[domainOf(trip)] ?? 'abenteuer';
export const FULL = 0.92; // a ride counts as filled from this share on (the same as fahrt.js)

export const addDays = (day, n) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** The tour this is about: the next one (debrief.js nextTrip: not over, not skipped, no test trip) when it starts within TOUR_DAYS days; else null. */
export function tourSoon(trips, today) {
  const trip = nextTrip(Array.isArray(trips) ? trips : [], today);
  return trip && trip.startDate <= addDays(today, TOUR_DAYS) ? trip : null;
}

/** How many rides a book lasts (rounded, at least 1); 0 without a known length. */
export function ridesOf(bookMin, rideMin) {
  const b = Number(bookMin);
  const r = Number(rideMin);
  if (!(b > 0) || !(r > 0)) return 0;
  return Math.max(1, Math.round(b / r));
}

/** The tour's day for the words: 'today' (also while it runs), 'tomorrow' or 'later'. */
export function tourDayKey(start, today) {
  if (!start || start <= today) return 'today';
  return start === addDays(today, 1) ? 'tomorrow' : 'later';
}

/** The short line under a book on the tour shelf (2c): { k: 'one' | 'many' | 'short', n } or null without a length. */
export function rideNote(bookMin, rideMin) {
  const q = Number(bookMin) / Number(rideMin);
  if (!(q > 0) || !Number.isFinite(q)) return null;
  if (q < 0.75) return { k: 'short', n: 0 };
  if (q <= 1.5) return { k: 'one', n: 1 };
  return { k: 'many', n: ridesOf(bookMin, rideMin) };
}

/**
 * The books for a ride, best first: a book about as long as the ride (three quarters to one and a half, the same as rideNote «one») by how close it is; then the long ones, shorter
 * ones first (2c: they last for several rides); then the short ones. Books without a length go to the end. Nothing is left out.
 */
export function rankForRide(books, rideMin) {
  const r = Number(rideMin) > 0 ? Number(rideMin) : 120;
  const score = (b) => {
    const q = Number(b?.min) / r;
    if (!(q > 0)) return 100;
    if (q >= 0.75 && q <= 1.5) return Math.abs(q - 1);
    if (q > 1.5) return 1 + q / 1000; // keeps the shorter long ones first
    return 50 - q;
  };
  return (Array.isArray(books) ? books : []).map((b, i) => ({ b, s: score(b), i })).sort((x, y) => x.s - y.s || x.i - y.i).map((x) => x.b);
}

const minOf = (x) => (Number(x?.min) > 0 ? Number(x.min) : Number(x?.sec) > 0 ? Math.max(1, Math.round(Number(x.sec) / 60)) : 0);

/**
 * The chapters for a ride (4a): from the chapter you are at, one after the other, until the ride is filled; at least one. A chapter without a
 * length counts as nothing and is taken along. → { items, min }
 */
export function chaptersForRide(items, fromChapter, rideMin) {
  const list = Array.isArray(items) ? items : [];
  const at = Math.max(0, Math.min(list.length - 1, (Number(fromChapter) || 1) - 1));
  const out = [];
  let min = 0;
  for (const x of list.slice(at)) {
    if (out.length && min >= Number(rideMin) * FULL) break;
    out.push({ ...x, min: minOf(x) });
    min += minOf(x);
  }
  return { items: out, min };
}
