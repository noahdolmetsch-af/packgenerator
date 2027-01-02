/**
 * «Mein Jahr»: the sentences of the page. They say what the numbers are and never judge (more is not better, less is not worse).
 * Texts go through `t()`, German in src/lib/i18n/de/jahr.js.
 */
import { t, num, locale } from '../i18n.svelte.js';
import { direction } from './jahr.js';

/** «March», «Juni»: the month by its number (1 to 12), in the language of the app. */
export const monthName = (m) => new Date(Date.UTC(2026, m - 1, 15, 12)).toLocaleDateString(locale(), { month: 'long', timeZone: 'UTC' });
export const monthShort = (m) => new Date(Date.UTC(2026, m - 1, 15, 12)).toLocaleDateString(locale(), { month: 'short', timeZone: 'UTC' });
/** «5. Juni», the day as a short date. */
export const dayText = (day) => new Date(`${day}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'long', timeZone: 'UTC' });

const KM = { 1: () => t('more kilometres|jahr'), [-1]: () => t('fewer kilometres|jahr'), 0: () => t('about the same kilometres|jahr') };
const HM = { 1: () => t('more metres climbed|jahr'), [-1]: () => t('fewer metres climbed|jahr'), 0: () => t('about the same metres climbed|jahr') };

/**
 * The line under the numbers: the year before, and for a finished year how it compares. cur, prev: jahrOf of the year and of the year before;
 * finished: the year is over (a running year is not held against a whole one). null without rides in the year before.
 */
export function vorjahrLine(cur, prev, finished) {
  if (!prev || !(prev.km > 0)) return null;
  const head = finished
    ? t('Year before {year}: {km} km, {hm} m and {h} h.|jahr', { year: prev.year, km: num(prev.km), hm: num(prev.hm), h: num(prev.hours) })
    : t('The whole year before, {year}: {km} km, {hm} m and {h} h.|jahr', { year: prev.year, km: num(prev.km), hm: num(prev.hm), h: num(prev.hours) });
  if (!finished) return head;
  const k = direction(cur.km, prev.km);
  const h = direction(cur.hm, prev.hm);
  if (k == null || h == null) return head;
  const opposite = k * h === -1;
  return `${head} ${opposite ? t('This year {a}, but {b}.|jahr', { a: KM[k](), b: HM[h]() }) : t('This year {a} and {b}.|jahr', { a: KM[k](), b: HM[h]() })}`;
}

/** The line under the bars: the strongest month and whether the longest ride lies in it. */
export function monthLine(y) {
  if (!y.best) return '';
  const name = monthName(y.best.month);
  const inIt = y.longest?.day && Number(y.longest.day.slice(5, 7)) === y.best.month;
  return inIt ? t('{month}: {km} km, with the longest ride of the year.|jahr', { month: name, km: num(y.best.km) }) : t('{month}: {km} km.|jahr', { month: name, km: num(y.best.km) });
}
