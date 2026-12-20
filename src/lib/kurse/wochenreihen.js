/**
 * «Kursblick»: the extra series of the week (world ETF, silver, platinum, palladium), fetched once for the card «The week in numbers»
 * and the sentence of the week together (both sit on the start of Kursblick). Through laden.js: the server, else the answer kept on the device.
 */
import { ladeReihe } from './laden.js';
import { WOCHE_EXTRA } from './woche.js';

let laufend = null;
let seit = 0;

/** → { 'y:SYMBOL': points | null } (null: the series did not come). Two callers within a minute share one round of requests. */
export function ladeWochenReihen({ lade = ladeReihe, now = Date.now() } = {}) {
  if (laufend && now - seit < 60_000) return laufend;
  seit = now;
  laufend = Promise.allSettled(WOCHE_EXTRA.map((id) => lade(id))).then((res) => Object.fromEntries(res.map((r, i) => [WOCHE_EXTRA[i], r.status === 'fulfilled' ? r.value.points : null])));
  return laufend;
}
