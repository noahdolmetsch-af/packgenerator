/** «Der Wochenplan lernt mit»: the words of a proposal for a hard or an easy day (Noah «1c 2c 3b 4a 5b» 30.12.2026). German in `i18n/de/tagesart.js`. */
import { t } from '../i18n.svelte.js';
import { weekdayLong } from '../flow/auswertung/words.js';
import { weekdayOf } from '../idealwoche/rechnen.js';
import { partsOf } from './lernen.js';

/** The weekday of a day, in words («Samstag»). */
export const weekdayWord = (day) => weekdayLong(weekdayOf(day));

/** The name of a proposed unit. */
export const kindName = (kind) => (kind === 'hard' ? t('Harder session') : t('Easy session'));

const WHY = {
  tired: 'Your answer for today says rest or easy.',
  fresh: 'Your answer for today says you are fresh.',
  'ideal-long': 'Your long day in «Meine ideale Woche».',
  dry: 'Dry weather.',
  'after-long': 'After a long day your resting pulse and HRV needed time, so an easy day.',
  'after-felt': 'After a long day you felt less energy in the morning, so an easy day.',
  'no-hard': 'No hard day yet this week.',
};

/** The reasons of a proposal as one sentence per reason, joined. */
export const whyText = (codes = []) => codes.map((c) => (WHY[c] ? t(WHY[c]) : '')).filter(Boolean).join(' ');
/** The first reason only, for the small line of the row. */
export const whyShort = (codes = []) => (WHY[codes[0]] ? t(WHY[codes[0]]) : '');

/** «Never suggest an easy session on Tuesday» for the window and the closed list. */
export const neverText = (key) => {
  const { weekday, kind } = partsOf(key);
  return kind === 'hard' ? t('Never suggest a harder session on {day}', { day: weekdayLong(weekday) }) : t('Never suggest an easy session on {day}', { day: weekdayLong(weekday) });
};
