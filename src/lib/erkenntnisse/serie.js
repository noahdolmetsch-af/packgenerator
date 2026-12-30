/**
 * The series of the connections WITH the recovery note (Noah «2c» 29.12.2026, docs/decisions/erholungsnote.md). `erkenntnisse.js` is pure and loads
 * without runes (the tests and specs import it); the note comes from form.js, which does not. So every page takes `seriesOf` from here: the same call
 * as in erkenntnisse.js, plus the note of every day of `days` from the Fitbit days in `health`. Every other name stays in erkenntnisse.js.
 * tests/erholungsnote.test.js checks that no page calls the plain seriesOf.
 */
import { seriesOf as plain } from '../erkenntnisse.js';
import { noteSeries } from '../form.js';
import { dayTable } from '../messwerte.js';

/** The recovery note of each day: { day: note } from the Fitbit days (healthDays rows). */
export const recovOf = (health = [], days = []) => (health?.length && days?.length ? noteSeries(dayTable({ health }), days) : {});

/** seriesOf(...) of erkenntnisse.js with the recovery note added. */
export function seriesOf(opts = {}) {
  return plain({ recov: recovOf(opts.health, opts.days), ...opts });
}
