/**
 * «Anreise-Check» (Noah 02.12.2026 «1b dann c und a», Warteliste 03.12.2026 «jetzt»): how you get to the start and home again, as
 * the pure part. A race of the app keeps it in its stored record (`stored.travel`, in the backup, no new table):
 *   { out: Leg, back: Leg, bed: { where, booked } }, Leg = { how, day 'YYYY-MM-DD', time 'HH:MM', booked, bike }
 * The check names what is missing or does not fit (travelOf); it never reads a timetable or a price, those stay with you.
 * Tested in tests/race-travel.test.js.
 */
import { addDay } from './race.js';

/** The ways to travel; `bike` = the bike needs a place of its own (a train reservation, the airline). */
export const HOWS = [
  { key: 'train', name: 'Train', bike: true, book: true },
  { key: 'car', name: 'Car', bike: false, book: false },
  { key: 'bike', name: 'By bike', bike: false, book: false },
  { key: 'plane', name: 'Plane', bike: true, book: true },
  { key: 'other', name: 'Something else', bike: false, book: true },
];
const howOf = (key) => HOWS.find((h) => h.key === key) ?? null;
export const needsBike = (how) => !!howOf(how)?.bike;
export const needsBooking = (how) => !!howOf(how)?.book;

/** How many days before the start an open booking is a warning. */
export const BOOK_DAYS = 21;

const planned = (leg) => !!(leg?.how && leg?.day);
const diff = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);

/**
 * The check of a race. `trip` gives the start day and the days. → { state: 'none' | 'open' | 'ok', planned: 0..2,
 * issues: [{ id: 'out' | 'back' | 'late' | 'early' | 'bike-out' | 'bike-back' | 'book-out' | 'book-back' }] } in the order to fix them.
 */
export function travelOf(stored = {}, trip = {}, today = '') {
  const tr = stored?.travel ?? {};
  const out = tr.out ?? {};
  const back = tr.back ?? {};
  const start = trip?.startDate ?? '';
  const end = start ? addDay(start, Math.max(1, Number(trip?.days) || 1) - 1) : '';
  const any = !!(out.how || out.day || back.how || back.day || tr.bed?.where || tr.bed?.booked);
  const issues = [];
  if (!planned(out)) issues.push({ id: 'out' });
  if (!planned(back)) issues.push({ id: 'back' });
  if (planned(out) && start && out.day > start) issues.push({ id: 'late' });
  if (planned(back) && end && back.day < end) issues.push({ id: 'early' });
  if (planned(out) && needsBike(out.how) && !out.bike) issues.push({ id: 'bike-out' });
  if (planned(back) && needsBike(back.how) && !back.bike) issues.push({ id: 'bike-back' });
  const near = start && today && diff(today, start) <= BOOK_DAYS;
  if (near && planned(out) && needsBooking(out.how) && !out.booked) issues.push({ id: 'book-out' });
  if (near && planned(back) && needsBooking(back.how) && !back.booked) issues.push({ id: 'book-back' });
  const count = (planned(out) ? 1 : 0) + (planned(back) ? 1 : 0);
  return { state: !any ? 'none' : issues.length ? 'open' : 'ok', planned: count, issues };
}

/** Merge a change into one leg of the record (the stored value is never changed). */
export const withLeg = (stored = {}, leg, patch) => ({ ...stored, travel: { ...(stored.travel ?? {}), [leg]: { ...(stored.travel?.[leg] ?? {}), ...patch } } });
export const withBed = (stored = {}, patch) => ({ ...stored, travel: { ...(stored.travel ?? {}), bed: { ...(stored.travel?.bed ?? {}), ...patch } } });
