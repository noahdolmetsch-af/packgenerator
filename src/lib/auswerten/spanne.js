/**
 * «Zwei feste Zeitraum-Schalter» (Noah «5a» 13.12.2026, thread «Bereich Auswerten verbessern»): Auswerten has two kinds of period switch,
 * each with the same words on every page. «Rückschau» counts whole calendar periods (Woche · Monat · Jahr · Alles · Eigener Zeitraum,
 * flow/PeriodBar.svelte and flow/zeitraum.js). «Verlauf» looks back from today, and this file is its one list: 4 Wochen · 3 Monate · 1 Jahr ·
 * 2 Jahre, with «7 Tage» in front where a page shows single days (Körperwerte, Analyse). Before there were nine switches with their own words
 * («4 Wo.», «4 Wo», «7 Ta.», «30 Tage», «12 Monate», «1 J» …). Pure; tests/spanne.test.js.
 */

/** The spans of the switch «Verlauf», shortest first: key, days back from today (today counts), and the words on the button. */
export const SPANNE = [
  { key: 'd7', days: 7, name: '7 days|spanne' },
  { key: 'w4', days: 28, name: '4 weeks|spanne' },
  { key: 'm3', days: 91, name: '3 months|spanne' },
  { key: 'y1', days: 365, name: '1 year|spanne' },
  { key: 'y2', days: 730, name: '2 years|spanne' },
];

/** The four every page shows; a page with single days puts «7 Tage» in front (WITH_WEEK). */
export const SPANNE_KEYS = ['w4', 'm3', 'y1', 'y2'];
export const WITH_WEEK = ['d7', ...SPANNE_KEYS];

/** The spans of a page, in the fixed order. keys: a list of keys (unknown ones are left out). */
export const spannen = (keys = SPANNE_KEYS) => SPANNE.filter((s) => keys.includes(s.key));

/** One span by its key, or null. */
export const spanneOf = (key) => SPANNE.find((s) => s.key === key) ?? null;

/** The days of a span (by key), or the fallback. */
export const daysOf = (key, fallback = 91) => spanneOf(key)?.days ?? fallback;

/** The key of a number of days, or null: lets a page that counts in days keep its numbers. */
export const keyOfDays = (days) => SPANNE.find((s) => s.days === Number(days))?.key ?? null;

/**
 * An old choice saved on this device (or in an address) in the words of before → the nearest span of the new switch, so nobody
 * loses their choice: «30 Tage»/«4 Wo.» → 4 Wochen, «90 Tage»/«12 Wo.» → 3 Monate, «6 Mon.»/«Jahr» → 1 Jahr. keys: the spans of the page.
 */
const OLD = { w12: 'm3', m6: 'y1', 30: 'w4', 90: 'm3', 365: 'y1', 10: 'd7', 7: 'd7', 28: 'w4', 91: 'm3', 730: 'y2', 182: 'y1', 84: 'm3' };
export function fromOld(v, keys = SPANNE_KEYS, fallback = 'm3') {
  const s = v == null ? '' : String(v);
  if (keys.includes(s)) return s;
  const k = OLD[s];
  if (k && keys.includes(k)) return k;
  if (k === 'd7' && keys.includes('w4')) return 'w4';
  return keys.includes(fallback) ? fallback : keys[0];
}
