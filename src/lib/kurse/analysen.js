/**
 * «Kursblick» Analysen (Noah «1a» 19.12.2026: nach Aufräumen und Hintergrund das Paket «Analysen», Ideen 9, 10, 15 und 20 des
 * Befunds «Kursblick mit vielen neuen Ideen ausbauen»). Pure helpers, tested in tests/kurse-analysen.test.js.
 * Everything here looks back at prices and the person's own entries; nothing predicts a price and nothing is advice.
 * A series is [[day, close], …] ascending, days as YYYY-MM-DD.
 */
import { backBy, closeOnOrBefore } from './rechnen.js';
import { geordnet, GOLD } from './journal.js';
import { liesRegel, monatsAnfaenge, regelVorschlag } from './signale.js';

const ab = (points, von) => (points ?? []).filter((p) => p[0] >= von);

/**
 * Idee 10 «Grösster Rückschlag»: the deepest fall below an earlier high within the last `jahre` years, and how long it took
 * to be back at that high. → { pct (negative), hochTag, hoch, tiefTag, tief, zurueckTag | null, jetztPct, von } or null.
 * jetztPct: how far the last close is below the highest close of the period (0 when it is the high).
 */
export function rueckschlag(points, jahre = 10) {
  if (!(points?.length > 2)) return null;
  const von = backBy(points[points.length - 1][0], { n: jahre, unit: 'y' });
  const p = ab(points, von);
  if (p.length < 3) return null;
  let hoch = p[0];
  let best = null;
  for (const x of p) {
    if (x[1] > hoch[1]) hoch = x;
    const pct = (x[1] / hoch[1] - 1) * 100;
    if (!best || pct < best.pct) best = { pct, hoch, tief: x };
  }
  if (!best || !(best.pct < 0)) return null;
  const zurueck = p.find((x) => x[0] > best.tief[0] && x[1] >= best.hoch[1]) ?? null;
  const max = p.reduce((m, x) => (x[1] > m ? x[1] : m), 0);
  const last = p[p.length - 1][1];
  return { pct: best.pct, hochTag: best.hoch[0], hoch: best.hoch[1], tiefTag: best.tief[0], tief: best.tief[1], zurueckTag: zurueck?.[0] ?? null, jetztPct: (last / max - 1) * 100, von: p[0][0] };
}

/** Whole months from one day to another (for «back after 1 year 2 months»). */
export function monateZwischen(a, b) {
  if (!a || !b || b < a) return 0;
  const [ya, ma, da] = a.split('-').map(Number);
  const [yb, mb, db] = b.split('-').map(Number);
  return Math.max(0, (yb - ya) * 12 + (mb - ma) - (db < da ? 1 : 0));
}

/**
 * Idee 9 «Franken-Effekt»: the change over the last 12 months of a title in its own currency and in francs, and the part of
 * the currency. points: the title in its currency; fx: the currency in francs (USDCHF …). → { eigen, chf, waehrung, von } or null.
 */
export function frankenEffekt(points, fx, monate = 12) {
  if (!(points?.length > 1) || !(fx?.length > 1)) return null;
  const ende = points[points.length - 1];
  const von = backBy(ende[0], { n: monate, unit: 'm' });
  const start = closeOnOrBefore(points, von);
  const fxStart = closeOnOrBefore(fx, von);
  const fxEnde = closeOnOrBefore(fx, ende[0]);
  if (!start || !fxStart || !fxEnde || !(start[1] > 0) || !(fxStart[1] > 0)) return null;
  const eigen = (ende[1] / start[1] - 1) * 100;
  const waehrung = (fxEnde[1] / fxStart[1] - 1) * 100;
  const chf = ((ende[1] * fxEnde[1]) / (start[1] * fxStart[1]) - 1) * 100;
  return { eigen, chf, waehrung, von: start[0] };
}

/**
 * Idee 15 «Depot gegen den Index»: the same money on the same days in an index instead. Every purchase (with its fee) buys
 * index at that day's close, every sale takes the same cash out of the index; dividends stay with the portfolio.
 * eintraege: the entries of a portfolio; preisAm(tag) → the close of the index on or before that day; heute: the last day.
 * → { einbezahlt, wert } (wert: what the index part is worth on `heute`) or null without a purchase or a price.
 */
export function gleichesGeld(eintraege, preisAm, heute) {
  const es = geordnet(eintraege ?? []).filter((e) => e.art === 'kauf' || e.art === 'verkauf');
  if (!es.some((e) => e.art === 'kauf')) return null;
  let anteile = 0;
  let einbezahlt = 0;
  for (const e of es) {
    const p = preisAm(e.tag);
    if (!(p > 0)) return null;
    if (e.art === 'kauf') {
      const geld = e.menge * e.preis + (e.gebuehr ?? 0);
      anteile += geld / p;
      einbezahlt += geld;
    } else {
      const geld = e.menge * e.preis - (e.gebuehr ?? 0);
      anteile = Math.max(0, anteile - geld / p);
      einbezahlt -= geld;
    }
  }
  const p = preisAm(heute);
  if (!(p > 0)) return null;
  return { einbezahlt, wert: anteile * p };
}

/**
 * Idee 20 «Treue zur eigenen Regel»: in how many finished months (at most `monate`) since the first gold purchase of the real portfolios the person
 * bought about what the rule said (within `spanne` of the amount; a month where the rule says 0 counts when nothing was bought),
 * and the average price per kilogram of the own purchases against the rule's purchases on the first trading day of the same months.
 * gold: CHF per kg; eintraege: the entries of the real portfolios; regel: the gold rule.
 * → { monate, treu, eigenSchnitt, regelSchnitt, zeilen: [{ monat, regel, eigen, treu }] } or null (no base amount, fewer than two months).
 */
export function treue(gold, eintraege, regel, { monate = 12, spanne = 0.25 } = {}) {
  const r = liesRegel(regel);
  if (!(r.grundbetrag > 0) || !(gold?.length > 1)) return null;
  const kaeufe = (eintraege ?? []).filter((e) => e.titel === GOLD && e.art === 'kauf' && !e.eroeffnung);
  if (!kaeufe.length) return null;
  const erster = kaeufe.map((e) => e.tag).sort()[0].slice(0, 7);
  // only months that are over: the running month may still bring its purchase
  const laufend = gold[gold.length - 1][0].slice(0, 7);
  const idx = monatsAnfaenge(gold, monate + 1).filter((i) => gold[i][0].slice(0, 7) >= erster && gold[i][0].slice(0, 7) < laufend);
  if (idx.length < 2) return null;
  let eigenGeld = 0;
  let eigenKg = 0;
  let regelGeld = 0;
  let regelKg = 0;
  const zeilen = idx.map((i) => {
    const monat = gold[i][0].slice(0, 7);
    const v = regelVorschlag(gold, i, r);
    const meine = kaeufe.filter((e) => e.tag.slice(0, 7) === monat);
    const eigen = meine.reduce((s, e) => s + e.menge * e.preis + (e.gebuehr ?? 0), 0);
    for (const e of meine) {
      eigenGeld += e.menge * e.preis + (e.gebuehr ?? 0);
      eigenKg += e.menge / 1000;
    }
    regelGeld += v.betrag;
    regelKg += v.betrag / gold[i][1];
    const treu = v.betrag > 0 ? Math.abs(eigen - v.betrag) <= v.betrag * spanne : eigen === 0;
    return { monat, regel: v.betrag, eigen, treu };
  });
  return {
    monate: zeilen.length,
    treu: zeilen.filter((z) => z.treu).length,
    eigenSchnitt: eigenKg > 0 ? eigenGeld / eigenKg : null,
    regelSchnitt: regelKg > 0 ? regelGeld / regelKg : null,
    zeilen,
  };
}
