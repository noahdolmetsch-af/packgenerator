/**
 * «Kursblick» Kostenanalyse für deine Bank (Noah 30.11.2026): what a buy or a sale costs with the fee table of the bank.
 * Pure, tested in tests/kurse-kosten.test.js. PRIVATE like the journal: the table and the numbers stay on the devices (one
 * setting `kurse.gebuehren`, no schema change, nothing goes to the server). No bank is named: the person types the steps
 * of their own table.
 *
 * { stufen: [{ bis, fix, prozent }] }  an order up to `bis` francs costs `fix` francs plus `prozent` percent of the order;
 * the last step has `bis: null` (every order above the steps before). The steps are kept in order of `bis`.
 */
import { zahlEin } from './bestand.js';
import { addDays } from './rechnen.js';

export const GEBUEHREN_KEY = 'kurse.gebuehren';
/** The orders the example table shows. */
export const BEISPIEL_BETRAEGE = [1000, 5000, 20000];

const num = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null);
const rund = (v) => Math.round(v * 100) / 100;

/** What was saved (or nothing) → { stufen } with every step usable, in order, at most one open last step. */
export function liesGebuehren(v) {
  const roh = Array.isArray(v?.stufen) ? v.stufen : [];
  const out = [];
  for (const x of roh) {
    const fix = num(x?.fix);
    const prozent = num(x?.prozent) ?? 0;
    const bis = x?.bis == null ? null : num(x.bis);
    if (fix == null || (x?.bis != null && bis == null) || (bis != null && bis <= 0)) continue;
    out.push({ bis, fix, prozent });
  }
  out.sort((a, b) => (a.bis ?? Infinity) - (b.bis ?? Infinity));
  // two open steps or two with the same limit: the first one counts
  const seen = new Set();
  return { stufen: out.filter((x) => (seen.has(x.bis) ? false : (seen.add(x.bis), true))) };
}

/** A step as typed: bis ('' = above all), fix, prozent → { stufe } or { error: 'bis' | 'fix' | 'prozent' }. */
export function pruefeStufe({ bis = '', fix = '', prozent = '' } = {}) {
  const leer = (v) => v == null || (typeof v === 'string' && !v.trim());
  let b = null;
  if (!leer(bis)) {
    b = zahlEin(bis);
    if (b == null || !(b > 0)) return { error: 'bis' };
  }
  let f = 0;
  if (!leer(fix)) {
    f = zahlEin(fix);
    if (f == null || f < 0) return { error: 'fix' };
  }
  let p = 0;
  if (!leer(prozent)) {
    p = zahlEin(prozent);
    if (p == null || p < 0 || p > 10) return { error: 'prozent' };
  }
  return { stufe: { bis: b, fix: f, prozent: p } };
}

/** The table plus one more step (a step with the same limit is not added twice). → { state } or { error }. */
export function mitStufe(state, eingabe) {
  const r = pruefeStufe(eingabe);
  if (r.error) return r;
  if (state.stufen.some((x) => x.bis === r.stufe.bis)) return { error: 'dup' };
  return { state: liesGebuehren({ stufen: [...state.stufen, r.stufe] }) };
}

/** The table without the step with this limit (null = the open step). */
export const ohneStufe = (state, bis) => ({ stufen: state.stufen.filter((x) => x.bis !== bis) });

/** The fee of an order of `betrag` francs by the table, or null when there is no table or no step fits. */
export function gebuehrFuer(state, betrag) {
  const b = Number(betrag);
  if (!state?.stufen?.length || !(b > 0)) return null;
  const s = state.stufen.find((x) => x.bis == null || b <= x.bis);
  return s ? rund(s.fix + (b * s.prozent) / 100) : null;
}

/** The example orders with their fee and its share of the order in percent. */
export const beispiele = (state, betraege = BEISPIEL_BETRAEGE) =>
  betraege.map((betrag) => {
    const gebuehr = gebuehrFuer(state, betrag);
    return { betrag, gebuehr, anteil: gebuehr == null ? null : (gebuehr / betrag) * 100 };
  });

/**
 * The costs of the buys and sales of a portfolio over the last 12 months before `heute`.
 * paid: the fees written down in the entries; table: what the table says for the same orders (an entry without a fee counts
 * with the table); volumen: the sum of the orders. → { anzahl, volumen, bezahlt, nachTabelle, anteil } or null without orders.
 */
export function kostenJahr(depot, state, heute) {
  const von = addDays(heute, -365);
  let anzahl = 0;
  let volumen = 0;
  let bezahlt = 0;
  let nachTabelle = 0;
  let tabelleOk = !!state?.stufen?.length;
  for (const e of depot?.eintraege ?? []) {
    if ((e.art !== 'kauf' && e.art !== 'verkauf') || e.tag <= von || e.tag > heute) continue;
    const betrag = e.menge * e.preis;
    if (!(betrag > 0)) continue;
    anzahl++;
    volumen += betrag;
    const geschrieben = num(e.gebuehr) ?? 0;
    bezahlt += geschrieben;
    const t = gebuehrFuer(state, betrag);
    if (t == null) tabelleOk = false;
    nachTabelle += geschrieben > 0 ? geschrieben : (t ?? 0);
  }
  if (!anzahl) return null;
  const gesamt = tabelleOk ? nachTabelle : bezahlt;
  return { anzahl, volumen: rund(volumen), bezahlt: rund(bezahlt), nachTabelle: tabelleOk ? rund(nachTabelle) : null, anteil: volumen > 0 ? (gesamt / volumen) * 100 : null };
}
