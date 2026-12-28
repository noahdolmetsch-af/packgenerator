/**
 * «Kursblick» Depot wie bei der Bank (Noah «2a» 27.12.2026 «1:1 in Kursblick abbilden»): the positions of a portfolio as a table with
 * the columns the bank app shows. Pure, tested in tests/kurse-tabelle.test.js. Nothing new is worked out here: the pieces, the value and
 * the profit come from `bewerteRechnung` (journal.js); only the change of the last close against the one before is added.
 */
import { reihenId } from './maerkte.js';

/** The columns of the table in order; `erklaert` is the English text of the help line a tap on the heading opens. */
export const SPALTEN = [
  { key: 'menge', name: 'Pieces|bank', erklaert: 'How many pieces (grams for gold) you hold.' },
  { key: 'wert', name: 'Total value|bank', erklaert: 'Pieces times the price: what the position is worth in francs today.' },
  { key: 'tag', name: 'Change|bank', erklaert: 'The last close against the close before it. On a Sunday this is the change of the last trading day.' },
  { key: 'gewinn', name: 'Gain or loss|bank', erklaert: 'Value today minus what you paid, in francs. Fees you wrote down are inside what you paid; fees you did not write down are not.' },
  { key: 'pct', name: 'Gain or loss %|bank', erklaert: 'The same gain or loss in percent of what you paid.' },
  { key: 'preis', name: 'Price|bank', erklaert: 'The last close in francs.' },
  { key: 'schnitt', name: 'Cost price|bank', erklaert: 'The average price you paid per piece, over all your buys. A sale keeps the average price of the pieces that stay.' },
];

/** The change of the last close against the one before: { pct, tag } (tag: the day of the last close) or null. */
export function tagesAenderung(points) {
  if (!(points?.length >= 2)) return null;
  const [d1, c1] = points[points.length - 1];
  const c0 = points[points.length - 2][1];
  if (!(c0 > 0) || !(c1 > 0)) return null;
  return { pct: (c1 / c0 - 1) * 100, tag: d1 };
}

/**
 * The rows of the table: the positions (bewerteRechnung → positionen) biggest value first, each with the change of the day.
 * reihen: the price series the page has, by id. A title without a price stays at the end with null values.
 * → { zeilen: [{ titel, menge, wert, gewinn, pct, preis, schnitt, aenderung }], summe: { wert, gewinn, pct } | null }
 */
export function tabellenZeilen(positionen, reihen = {}) {
  const zeilen = (positionen ?? []).map((p) => ({
    titel: p.titel,
    menge: p.menge,
    wert: p.wert,
    gewinn: p.gewinn,
    pct: p.pct,
    preis: p.wert == null ? null : p.wert / p.menge,
    schnitt: p.schnitt,
    aenderung: tagesAenderung(reihen[reihenId(p.titel)]?.points),
  }));
  zeilen.sort((a, b) => (b.wert ?? -1) - (a.wert ?? -1));
  const alle = zeilen.length > 0 && zeilen.every((z) => z.wert != null);
  let wert = 0;
  let gewinn = 0;
  for (const z of zeilen) {
    wert += z.wert ?? 0;
    gewinn += z.gewinn ?? 0;
  }
  const bezahlt = wert - gewinn;
  return { zeilen, summe: alle ? { wert, gewinn, pct: bezahlt > 0 ? (gewinn / bezahlt) * 100 : null } : null };
}

/**
 * The change of the day of the whole portfolio, like «Tagesveränderung» of the bank app: the positions today against the same pieces
 * at the close before. positionen: bewerteRechnung(...).positionen; reihen: the price series by id.
 * → { chf, pct, tag } or null while a position has no value or no change of the day (nothing is guessed).
 */
export function depotTagesaenderung(positionen, reihen = {}) {
  const pos = (positionen ?? []).filter((p) => p.menge > 0);
  if (!pos.length) return null;
  let jetzt = 0;
  let vorher = 0;
  let tag = '';
  for (const p of pos) {
    const a = tagesAenderung(reihen[reihenId(p.titel)]?.points);
    if (p.wert == null || !a) return null;
    jetzt += p.wert;
    vorher += p.wert / (1 + a.pct / 100);
    if (a.tag > tag) tag = a.tag;
  }
  return { chf: jetzt - vorher, pct: vorher > 0 ? (jetzt / vorher - 1) * 100 : null, tag };
}
