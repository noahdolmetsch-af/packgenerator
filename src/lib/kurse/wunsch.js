/**
 * «Kursblick» Wunschliste gegen Index (Noah 30.11.2026): the wish list (the example portfolio) next to an index since its start day,
 * both as the change in percent. Pure, tested in tests/kurse-wunsch.test.js. Only numbers, no advice.
 */
import { verlauf } from './journal.js';
import { closeOnOrBefore } from './rechnen.js';

/** The indexes the wish list is compared with: the Swiss market (the series `smi` of the page) and the world (a fund of the Märkte list). */
export const INDIZES = [
  { key: 'smi', name: 'SMI', reihe: 'smi' },
  { key: 'welt', name: 'World ETF|kurs', reihe: 'y:SWDA.SW' },
];

/** The wish list: the portfolio marked as the example, or null. */
export const wunschDepot = (state) => state?.depots?.find((d) => d.beispiel === true) ?? null;

/**
 * The change in percent of a portfolio (its positions against what was paid in net) and of index series since the first entry.
 * tage: the days to look at (ascending); preisAm(titel, tag) → price in francs or null; indizes: { key: [[day, close], …] }.
 * → { tage, wunsch: [pct|null], indizes: { key: [pct|null] } } or null without a history.
 */
export function indexKurve(depot, tage, preisAm, indizes = {}) {
  const v = verlauf(depot?.eintraege ?? [], tage, preisAm);
  if (!v || v.tage.length < 2) return null;
  const wunsch = v.tage.map((_, i) => (v.netto[i] > 0 && v.wert[i] > 0 ? (v.wert[i] / v.netto[i] - 1) * 100 : null));
  const out = {};
  for (const [key, reihe] of Object.entries(indizes)) {
    const start = closeOnOrBefore(reihe, v.tage[0]);
    if (!start || !(start[1] > 0)) continue;
    out[key] = v.tage.map((tag) => {
      const p = closeOnOrBefore(reihe, tag);
      return p ? (p[1] / start[1] - 1) * 100 : null;
    });
  }
  return { tage: v.tage, wunsch, indizes: out };
}

/** The last value of a line that has one. */
export const letzter = (linie) => {
  for (let i = (linie?.length ?? 0) - 1; i >= 0; i--) if (linie[i] != null) return linie[i];
  return null;
};
