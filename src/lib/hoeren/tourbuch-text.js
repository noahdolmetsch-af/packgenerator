/**
 * «Hörbuch für die Tour» (Noah 21.12.2026, idea 1): the words for the tour's day and the line under a book (tourbuch.js gives the rules).
 */
import { t, tn, locale } from '../i18n.svelte.js';
import { tourDayKey, rideNote } from './tourbuch.js';

/** «today», «tomorrow» or «on Sunday, 28.12.» (within a week the weekday with the date, so a tour in seven days is not read as today). */
export function tourDayText(start, today) {
  const k = tourDayKey(start, today);
  if (k === 'today') return t('today|tour');
  if (k === 'tomorrow') return t('tomorrow|tour');
  const d = new Date(`${start}T12:00:00`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'numeric' });
  return t('on {day}|tour', { day: d });
}

/** «About one ride», «Enough for 3 rides», «Shorter than the ride» or ''. */
export function rideNoteText(bookMin, rideMin) {
  const n = rideNote(bookMin, rideMin);
  if (!n) return '';
  if (n.k === 'short') return t('Shorter than the ride');
  if (n.k === 'one') return t('About one ride');
  return tn(n.n, 'About one ride', 'Enough for {n} rides');
}
