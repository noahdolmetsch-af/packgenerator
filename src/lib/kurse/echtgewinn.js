/**
 * «Kursblick» Echter Gewinn (Noah «3 a b c» 27.12.2026): the profit of a portfolio the way the bank app shows it (price against cost price,
 * no fees) and what is left after the fees: the buys that were paid, and what selling everything today would cost (stamp duty plus the
 * fee table of the bank). Pure, tested in tests/kurse-echtgewinn.test.js. PRIVATE like the journal: the stamp rates are one setting
 * (`kurse.stempel`, on the devices); nothing goes to the server. The fees are estimates where the person did not write them down:
 * an entry with a fee keeps that fee, an entry without one counts with the table and the stamp duty. Observation only, no advice.
 *
 * stempel: { standard: percent, titel: { symbol: percent } }. The stamp duty on a buy or a sale of a security is 0.075 % for a fund
 * that is domiciled in Switzerland and 0.15 % for one that is not; Kursblick cannot know which one a symbol is, so the person sets it.
 */
import { gebuehrFuer } from './kosten.js';
import { zahlEin } from './bestand.js';
import { rechne } from './journal.js';

export const STEMPEL_KEY = 'kurse.stempel';
export const STEMPEL_STANDARD = 0.15;

const rund = (v) => Math.round(v * 100) / 100;
const pctOk = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 5;

/** What was saved (or nothing) → { standard, titel } with every rate usable. */
export function liesStempel(v) {
  const out = { standard: pctOk(v?.standard) ? v.standard : STEMPEL_STANDARD, titel: {} };
  if (v?.titel && typeof v.titel === 'object') for (const [k, p] of Object.entries(v.titel)) if (k && k.length <= 24 && pctOk(p)) out.titel[k] = p;
  return out;
}

/** A rate as typed («0.075», «0,15»; empty on a title = back to the standard) → a number, null (empty) or { error: true }. */
export function pruefeSatz(s) {
  if (s == null || (typeof s === 'string' && !s.trim())) return null;
  const n = zahlEin(s);
  return pctOk(n) ? n : { error: true };
}

export const stempelFuer = (st, titel) => (pctOk(st?.titel?.[titel]) ? st.titel[titel] : (pctOk(st?.standard) ? st.standard : STEMPEL_STANDARD));
export const setzeStandard = (st, p) => ({ ...st, standard: p });
export function setzeTitelSatz(st, titel, p) {
  const t = { ...st.titel };
  if (p == null) delete t[titel];
  else t[titel] = p;
  return { ...st, titel: t };
}

/** The fee of one order of `betrag` francs of a title: the table plus the stamp duty. The table part is 0 without a table. */
export const auftragKosten = (gebuehren, st, titel, betrag) => rund((gebuehrFuer(gebuehren, betrag) ?? 0) + (betrag * stempelFuer(st, titel)) / 100);

/**
 * The profit after fees for the positions held. eintraege: the entries of the portfolio; positionen: bewerteRechnung(...).positionen
 * ({ titel, menge, kosten, wert }); gebuehren: the fee table (liesGebuehren); st: the stamp rates.
 * → { kursGewinn, kaufKosten, verkaufKosten, echt, echtPct, bezahlt, wert, ohneTabelle, geschaetzt, fehlt } or null without positions or while a price is missing.
 *  - kursGewinn: value minus what was paid without fees (the figure of the bank); kaufKosten: the fees of the buys that belong to what is still held;
 *  - verkaufKosten: what selling every position today costs, one order per title; echt: kursGewinn − kaufKosten − verkaufKosten.
 *  - geschaetzt: some buy had no written fee, so its cost is an estimate; ohneTabelle: there is no fee table, only the stamp duty counts.
 *  - dividenden (Noah «a» 28.12.2026): the dividends written down for the titles still held (money received, no fee to take off); they count to `echt`.
 */
export function echterGewinn(eintraege, positionen, gebuehren, st) {
  const pos = (positionen ?? []).filter((p) => p.menge > 0);
  if (!pos.length) return null;
  if (pos.some((p) => p.wert == null)) return { fehlt: pos.filter((p) => p.wert == null).map((p) => p.titel) };
  const ohneTabelle = !gebuehren?.stufen?.length;
  let geschaetzt = false;
  let kursGewinn = 0;
  let kaufKosten = 0;
  let verkaufKosten = 0;
  let bezahlt = 0;
  let wert = 0;
  let dividenden = 0;
  for (const p of pos) {
    dividenden += (eintraege ?? []).filter((e) => e.titel === p.titel && e.art === 'dividende' && e.betrag > 0).reduce((a, e) => a + e.betrag, 0);
    const käufe = (eintraege ?? []).filter((e) => e.titel === p.titel && e.art === 'kauf');
    const gekauft = käufe.reduce((s, e) => s + e.menge, 0);
    // pieces that were sold are gone: only the share that is still held keeps its fees (a stock split moves the pieces, not the share)
    const anteil = gekauft > 0 ? Math.min(1, rechne((eintraege ?? []).filter((e) => e.titel === p.titel)).positionen[p.titel]?.menge / (gekauft * splitFaktor(eintraege, p.titel)) || 0) : 1;
    let geschrieben = 0;
    let kauf = 0;
    for (const e of käufe) {
      const betrag = e.menge * e.preis;
      if (e.gebuehr > 0) {
        geschrieben += e.gebuehr;
        kauf += e.gebuehr;
      } else {
        geschaetzt = true;
        kauf += auftragKosten(gebuehren, st, p.titel, betrag);
      }
    }
    kursGewinn += p.wert - (p.kosten - geschrieben * anteil);
    kaufKosten += kauf * anteil;
    verkaufKosten += auftragKosten(gebuehren, st, p.titel, p.wert);
    bezahlt += p.kosten - geschrieben * anteil;
    wert += p.wert;
  }
  const echt = kursGewinn - kaufKosten - verkaufKosten + dividenden;
  return {
    kursGewinn: rund(kursGewinn),
    kaufKosten: rund(kaufKosten),
    verkaufKosten: rund(verkaufKosten),
    dividenden: rund(dividenden),
    echt: rund(echt),
    echtPct: bezahlt > 0 ? (echt / bezahlt) * 100 : null,
    bezahlt: rund(bezahlt),
    wert: rund(wert),
    ohneTabelle,
    geschaetzt,
    fehlt: [],
  };
}

/** The product of the split factors of a title (1 without a split), to relate pieces held to pieces bought. */
function splitFaktor(eintraege, titel) {
  return (eintraege ?? []).filter((e) => e.titel === titel && e.art === 'split').reduce((f, e) => f * e.faktor, 1);
}
