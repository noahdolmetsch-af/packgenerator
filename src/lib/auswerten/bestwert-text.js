/**
 * «Neue Bestwerte» (Noah 13.12.2026): the words of a best, in ONE place for Auswerten › Form und Erholung and for the hint on Heute (one sentence, the same
 * wherever it stands). Observation only: it says what is, never why and never what to do. Pure over bestwert.js results; tests/bestwert-text.test.js.
 */
import { t, locale } from '../i18n.svelte.js';
import { shiftDays } from '../daymath.js';

const dayText = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' });

/** «today», «yesterday» or «on 12 Dec» for the day of a value. */
export function whenOf(day, today) {
  if (day === today) return t('today|best');
  if (day === shiftDays(today, -1)) return t('yesterday|best');
  return t('on {day}|best', { day: dayText(day) });
}

/**
 * The sentence of one best: b = { key: 'rhr' | 'hrv' | 'rhr7' | 'hrv7', value, day, since (days or null), record }.
 * `long`: on Heute the look reaches back only about 13 months, so «never before» is said as «for over a year».
 */
export function bestSentence(b, today, { long = true } = {}) {
  const v = Math.round(b.value);
  const when = whenOf(b.day, today);
  const record = b.record && long;
  const n = b.since ?? 0;
  if (b.key === 'rhr') {
    if (record) return t('Your resting pulse of {v} {when} is the lowest since your records began.', { v, when });
    return b.since == null ? t('Your resting pulse of {v} {when} is the lowest for over a year.', { v, when }) : t('Your resting pulse of {v} {when} is the lowest for {n} days.', { v, when, n });
  }
  if (b.key === 'hrv') {
    if (record) return t('Your HRV of {v} ms {when} is the highest since your records began.', { v, when });
    return b.since == null ? t('Your HRV of {v} ms {when} is the highest for over a year.', { v, when }) : t('Your HRV of {v} ms {when} is the highest for {n} days.', { v, when, n });
  }
  if (b.key === 'rhr7') {
    if (record) return t('The mean of your resting pulse over the last 7 days ({v}) is the lowest since your records began.', { v });
    return b.since == null ? t('The mean of your resting pulse over the last 7 days ({v}) is the lowest for over a year.', { v }) : t('The mean of your resting pulse over the last 7 days ({v}) is the lowest for {n} days.', { v, n });
  }
  if (record) return t('The mean of your HRV over the last 7 days ({v} ms) is the highest since your records began.', { v });
  return b.since == null ? t('The mean of your HRV over the last 7 days ({v} ms) is the highest for over a year.', { v }) : t('The mean of your HRV over the last 7 days ({v} ms) is the highest for {n} days.', { v, n });
}

/** «Before it: 7 h 40 of sleep, a rest day before.» from beforeOf(); '' when nothing is known. fmtSleep: minutes → text. */
export function beforeText(before, fmtSleep) {
  const list = [];
  if (before?.sleepMin != null) list.push(t('{h} of sleep', { h: fmtSleep(before.sleepMin) }));
  if (before?.prevMove != null) list.push(before.rest ? t('a rest day before') : t('{m} min of moving the day before', { m: before.prevMove }));
  return list.length ? t('Before it: {list}.', { list: list.join(', ') }) : '';
}
