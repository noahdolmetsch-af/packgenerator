/**
 * «Erholungszeit nach langen Tagen», the line (Noah «1c 2c 3b 4a 5b» 30.12.2026, Idee 6): the ONE place that turns the numbers of `zeit.js` (the nights) and
 * `gefuehl.js` (your mornings) into a calm sentence for the places that show it: the week plan, the tour's path («Body and tour», «Afterwards»).
 * Honest in both directions (Frage 2c): a dip says how many days; «none» says that no recovery time shows in your numbers; the felt side adds one more
 * sentence when your mornings say something. Observation only, never a cause, never an order. Pure: the results go in, one string (or null) comes out.
 *   erholungText({ zeit, felt, days, hours }) → string | null   (null: both sides are thin, nothing is said)
 */
import { t, tn } from '../i18n.svelte.js';
import { rowFor } from './zeit.js';

/** The sentence of the nights for the kind of load (a long day, or a big stretch). */
function bodyText(row) {
  const big = row.kind === 'big';
  if (row.verdict === 'dip') {
    return big
      ? tn(row.days, 'After a big stretch your resting pulse or HRV needed up to {n} day to be as usual again.', 'After a big stretch your resting pulse or HRV needed up to {n} days to be as usual again.')
      : tn(row.days, 'After a long day your resting pulse or HRV needed up to {n} day to be as usual again.', 'After a long day your resting pulse or HRV needed up to {n} days to be as usual again.');
  }
  return big
    ? t('After a big stretch no recovery time shows in your numbers: resting pulse and HRV were as usual in the days after.')
    : t('After a long day no recovery time shows in your numbers: resting pulse and HRV were as usual the day after.');
}

/** The sentence of your mornings, or ''. */
function feltText(felt) {
  if (felt?.verdict === 'dip') return t('In the mornings after, you felt less energy than usual.');
  if (felt?.verdict === 'none') return t('Your energy in the mornings after was as usual.');
  return '';
}

export function erholungText({ zeit = null, felt = null, days = 1, hours = 0 } = {}) {
  const row = rowFor(zeit, { days, hours });
  const f = felt?.verdict && felt.verdict !== 'thin' ? felt : null;
  if (!row && !f) return null;
  if (!row) return f.verdict === 'dip' ? t('After a long day you felt less energy in the morning than usual.') : t('After a long day your energy in the morning was as usual.');
  return [bodyText(row), feltText(f)].filter(Boolean).join(' ');
}

/** Does the verdict of the nights or of the mornings ask for easy days? → days (0 = none). Same rule as `eingang.js`. */
export function easyDays({ zeit = null, felt = null, days = 1, hours = 0 } = {}) {
  const row = rowFor(zeit, { days, hours });
  return Math.max(row?.verdict === 'dip' ? row.days : 0, felt?.verdict === 'dip' ? felt.days : 0);
}
