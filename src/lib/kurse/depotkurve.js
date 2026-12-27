/**
 * «Kursblick» Verlauf des Depots gegen den Index (Noah «5a» 27.12.2026): the value of the portfolio (positions plus the dividends
 * received so far) day by day, next to the same money in an index, and the days of the purchases and sales as markers.
 * Pure, tested in tests/kurse-depotkurve.test.js. Only what happened, never advice.
 */
import { geordnet, verlauf } from './journal.js';
import { gleichesGeld } from './analysen.js';

const MAX_SPALTEN = 160;

/** The days to look at: the given days from the first entry on, thinned to at most `max` columns (the last one always stays). */
export function kurvenTage(alleTage, ersterTag, max = MAX_SPALTEN) {
  const tage = (alleTage ?? []).filter((d) => ersterTag && d >= ersterTag);
  if (tage.length <= max) return tage;
  const schritt = Math.ceil(tage.length / max);
  return tage.filter((_, i) => i % schritt === 0 || i === tage.length - 1);
}

/**
 * eintraege: the entries of the portfolio; tage: the days (ascending); preisAm(titel, tag) → price in francs or null;
 * indexe: [{ key, preisAm(tag) }] the same money in an index.
 * → { tage, depot: [value], indexe: { [key]: [value|null] }, marken: [{ at, tag, nr, arten }] } or null (no entry, fewer than two days).
 * marken: one per day with a purchase or a sale (nr from 1, in order); `at` is the column of that day or the first one after it.
 */
export function depotKurve(eintraege, tage, preisAm, indexe = []) {
  const es = geordnet(eintraege ?? []);
  const handel = es.filter((e) => e.art === 'kauf' || e.art === 'verkauf');
  if (!handel.length || !tage?.length) return null;
  const v = verlauf(es, tage, preisAm);
  if (!v || v.tage.length < 2) return null;
  const ersterTag = v.tage[0];
  const depot = v.tage.map((tag, i) => {
    const div = es.filter((e) => e.art === 'dividende' && e.tag <= tag).reduce((s, e) => s + e.betrag, 0);
    return v.wert[i] + div;
  });
  const out = {};
  for (const ix of indexe) {
    out[ix.key] = v.tage.map((tag) => {
      const bis = es.filter((e) => e.tag <= tag);
      return gleichesGeld(bis, ix.preisAm, tag)?.wert ?? null;
    });
  }
  const proTag = new Map();
  for (const e of handel) {
    const tag = e.tag < ersterTag ? ersterTag : e.tag;
    if (!proTag.has(tag)) proTag.set(tag, new Set());
    proTag.get(tag).add(e.art);
  }
  const marken = [];
  for (const tag of [...proTag.keys()].sort()) {
    const at = v.tage.findIndex((d) => d >= tag);
    if (at < 0) continue;
    marken.push({ at, tag, nr: marken.length + 1, arten: [...proTag.get(tag)] });
  }
  return { tage: v.tage, depot, indexe: out, marken };
}
