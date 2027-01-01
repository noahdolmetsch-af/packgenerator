/**
 * The Strava rides that stand twice in the ride ledger of a bike and what they add to its km (Impeccable Velopflege 01.01.2027,
 * Noah «1a»): ONE place for the number. The ride ledger (KmBook.svelte) and the chain card (GlanceCard.svelte) both read it.
 * entries: the ledger entries of ONE bike. → { list: stravaDoubles(entries), n, km (rounded to 0.1) }.
 */
import { stravaDoubles } from '../stravasync.js';

export function doubleRides(entries = []) {
  const list = stravaDoubles(entries);
  const km = Math.round(list.reduce((s, d) => s + d.drop.reduce((x, e) => x + (Number(e.km) || 0), 0), 0) * 10) / 10;
  return { list, n: list.length, km };
}
