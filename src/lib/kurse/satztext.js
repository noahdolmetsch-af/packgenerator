/**
 * «Kursblick» ruhiger Wochensatz: the words for the sentences of wochensatz.js (through t(), German in i18n/de/kursblick.js).
 * Used by the block on the start of Kursblick (Wochensatz.svelte).
 */
import { t } from '../i18n.svelte.js';
import { vorzeichen, zahl, tagMitte } from './format.js';
import { SEHR_RUHIG } from './wochensatz.js';

const p1 = (n) => vorzeichen(n, 1);

/** The market sentence of one week. */
export function marktText(s) {
  if (!s) return '';
  const name = s.name ? t(s.name) : '';
  if (s.art === 'stark') return t('{name}: {pct} % in one week, a big move.', { name, pct: p1(s.pct) });
  if (s.art === 'jahr') return s.rand > 0 ? t('{name}: as high as not for a year ({pct} % in the week).', { name, pct: p1(s.pct) }) : t('{name}: as low as not for a year ({pct} % in the week).', { name, pct: p1(s.pct) });
  if (s.art === 'folge') return s.n > 0 ? t('{name}: {n} weeks in a row up, this week {pct} %.', { name, n: s.n, pct: p1(s.pct) }) : t('{name}: {n} weeks in a row down, this week {pct} %.', { name, n: -s.n, pct: p1(s.pct) });
  if (s.art === 'sehrruhig') return t('A very calm week: everything stayed under {n} %.', { n: SEHR_RUHIG });
  return t('A calm week: {name} moved the most, by {pct} %.', { name, pct: p1(s.pct) });
}

/** The name of a goal as Meine Zahlen writes it. */
const zielName = (z) => z.name || (z.was === 'gold' ? t('Gold') : z.was === 'smi' ? t('SMI') : z.symbol);

/** The person's sentence of the week. */
export function duText(d) {
  if (!d) return '';
  if (d.art === 'erreicht') return t('Your goal «{goal}» is reached.', { goal: zielName(d.ziel) });
  if (d.art === 'nah') return t('Your goal «{goal}» is {pct} % away.', { goal: zielName(d.ziel), pct: zahl(d.pct, 1) });
  return d.pct >= 0 ? t('Gold stands {pct} % above your reference day ({day}).', { pct: zahl(d.pct, 1), day: tagMitte(d.referenz) }) : t('Gold stands {pct} % below your reference day ({day}).', { pct: zahl(-d.pct, 1), day: tagMitte(d.referenz) });
}

/** «The week to Friday, 20 Nov.» */
export const kopfText = (ende) => t('The week to Friday, {day}', { day: tagMitte(ende) });
