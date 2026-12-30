/**
 * «Nicht gefahren» in Auswerten › Verlauf (Noah «1a 2a 3a 4a» 29.12.2026, Thread «Nicht gefahren in der Auswertung zeigen»,
 * docs/decisions/nicht-gefahren-auswertung.md): the ONE place that counts the tours that were planned and then not ridden, and says why.
 *
 * What counts (Noah «2a»): a tour that was planned and then marked «Not riding» (`skipped`), with a start day inside the shown
 * period that is not in the future. NOT counted: a tour without a start day, and the old test tours that «Aufräumen» put away
 * (`tidiedAt`, src/lib/testdata.js); those were never real plans. The reason is the one the app already asks for on the calm page of
 * a cancelled tour (gruende.js, `trip.changeWhy`, kind «skipped»); most tours have none yet, they count as «without a reason».
 *
 * The «most often» line only describes (Noah «4a»): it shows from three answers on (MIN_ANSWERS of gruende.js), only when one reason
 * (or two with the same count) came up at least twice. Never a cause. Pure: no database, no clock. Tested in tests/nichtgefahren.test.js.
 */
import { whyOf, MIN_ANSWERS } from '../gruende.js';
import { addDays } from '../health.js';

/** The reason id stored on the tour for «Not riding», or null (no answer, «Not now», or an answer for another kind of change). */
export const reasonOf = (trip) => {
  const w = whyOf(trip);
  return w?.kind === 'skipped' && w.reason ? w.reason : null;
};

/** Does this tour count as «planned and not ridden»? */
export const countsAsNotRidden = (trip) => !!trip && trip.skipped === true && !!trip.startDate && !trip.tidiedAt;

/**
 * trips: all trips; today: 'YYYY-MM-DD'; days: how far back the period reaches (today counts).
 * → { from, to, n, rows: [{ id, title, day, reason }] (newest first), answered, top: [reason ids] | null, topCount }.
 */
export function notRiddenOf(trips = [], today = '', days = 91) {
  const from = addDays(today, -(Math.max(1, days) - 1));
  const rows = (trips ?? [])
    .filter((x) => countsAsNotRidden(x) && x.startDate >= from && x.startDate <= today)
    .map((x) => ({ id: x.id, title: x.title || '', day: x.startDate, reason: reasonOf(x) }))
    .sort((a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : String(a.id).localeCompare(String(b.id))));
  const counts = new Map();
  for (const r of rows) if (r.reason) counts.set(r.reason, (counts.get(r.reason) ?? 0) + 1);
  const answered = rows.filter((r) => r.reason).length;
  let top = null;
  let topCount = 0;
  if (answered >= MIN_ANSWERS) {
    const max = Math.max(...counts.values());
    const lead = [...counts].filter(([, c]) => c === max).map(([id]) => id).sort();
    if (max >= 2 && lead.length <= 2) {
      top = lead;
      topCount = max;
    }
  }
  return { from, to: today, n: rows.length, rows, answered, top, topCount };
}
