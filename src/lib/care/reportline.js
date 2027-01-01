/**
 * The pieces of the monthly report line of one bike («Monatsbericht»), shared by the card on Heute
 * (`home/KmCard.svelte`) and the Q1 status (`care/Q1Status.svelte`).
 * Noah 01.01.2027 «Keine Strava Quelle: entweder raus oder sinnvoll erklären»: a piece that has
 * nothing to say stays out (no «kein Strava-Stand», no «0 Teile ohne Startpunkt»); the comparison
 * with Strava shows only when an import gave a value to compare with.
 * @param {{ rides: number, km: number, diff: number | null, missing: number, last: any }} m  one row of `monthReport`
 * @param {{ t: Function, tn: Function, num: Function, dateOf: Function, sourceName: Record<string, string>, skipRides?: boolean }} f
 * @returns {string[]} the pieces, to be joined with « · »
 */
export function reportBits(m, { t, tn, num, dateOf, sourceName, skipRides = false }) {
  const bits = [];
  if (!skipRides || m.rides) bits.push(`${tn(m.rides, '{n} ride', '{n} rides')} · ${num(Math.round(m.km))} km`);
  if (m.diff != null) bits.push(t('{km} km difference to Strava', { km: num(Math.round(m.diff)) }));
  if (m.missing > 0) bits.push(tn(m.missing, '{n} part without a start point', '{n} parts without a start point'));
  if (m.last) bits.push(t('last source {source}, {date}', { source: t(sourceName[m.last.source] ?? m.last.source), date: dateOf(m.last.date) }));
  return bits;
}
