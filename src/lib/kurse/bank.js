/**
 * «Kursblick» Käufe aus der Bank (Noah «1c» 27.12.2026 «1:1 in Kursblick abbilden»): the transactions of a bank app, pasted as they
 * are («10 × Beispiel Fonds Muster 100.50 CHF Kauf 3. Februar 2026»), become purchases and sales with their real day. The bank
 * names a title in words, the price service wants a symbol: the person types the symbol once per name and Kursblick remembers it.
 * Pure, tested in tests/kurse-bank.test.js. PRIVATE like the journal: the text is read on the device and goes nowhere; the table
 * of names (setting `kurse.bankname`, name → symbol) holds no amount. No bank is named in the code.
 */
import { zahlEin } from './bestand.js';
import { titelKey } from './journal.js';

export const BANKNAME_KEY = 'kurse.bankname';

const MONATE = { jan: 1, feb: 2, mar: 3, mae: 3, 'mär': 3, apr: 4, mai: 5, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, dez: 12, dec: 12 };
const monatVon = (w) => MONATE[String(w).toLowerCase().replace(/\.$/, '').slice(0, 3)] ?? null;

const ZEILE = /(\d[\d'’ ]*?)\s*[×x]\s+(.+?)\s+(\d[\d'’]*(?:\.\d+)?)\s*CHF\s+(Kauf|Verkauf)\s+(\d{1,2})\.\s*([A-Za-zäöüÄÖÜ]+\.?)\s+(\d{4})/g;

/** The key of a bank name: lower case, one space, no «…» at the end (the bank cuts long names). */
export const nameKey = (s) => String(s ?? '').toLowerCase().replace(/(\.{2,}|…)\s*$/, '').replace(/\s+/g, ' ').trim();

const NETTO = /Nettobetrag.*?\d{4}\s*[-–]\s*\d{1,2}\.\s*[A-Za-zäöüÄÖÜ]+\.?\s*\d{4}\s*([-−–]?\s*\d[\d'’]*(?:\.\d+)?)\s*CHF/;
const ZAHLUNG = /([-−–]?\s*\d[\d'’]*(?:\.\d+)?)\s*CHF\s+Zahlung/g;

/** A number as the bank writes it («-1'234.50», «2'000.00») → number, or null. */
export const betragEin = (s) => {
  const t = String(s ?? '').replace(/[−–]/g, '-').replace(/[\s'’]/g, '');
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
};

/**
 * Bank text → the transactions in it: { zeilen: [{ name, menge, preis, art: 'kauf' | 'verkauf', tag }], netto, zahlungen } in the order of the text.
 * netto: the net amount shown above the transactions (or null); zahlungen: the sum of the «Zahlung» lines (what was paid in or out).
 * Anything else in the text (a heading) is skipped. Line breaks may be anywhere between the parts.
 */
export function leseBank(text) {
  const t = String(text ?? '').replace(/\s+/g, ' ');
  const zeilen = [];
  for (const m of t.matchAll(ZEILE)) {
    const menge = zahlEin(m[1].replace(/\s/g, ''));
    const preis = zahlEin(m[3]);
    const mon = monatVon(m[6]);
    if (!(menge > 0) || !(preis > 0) || !mon) continue;
    const tag = `${m[7]}-${String(mon).padStart(2, '0')}-${m[5].padStart(2, '0')}`;
    zeilen.push({ name: m[2].trim(), menge, preis, art: m[4] === 'Verkauf' ? 'verkauf' : 'kauf', tag });
  }
  const netto = betragEin(t.match(NETTO)?.[1]);
  let zahlungen = 0;
  for (const m of t.matchAll(ZAHLUNG)) zahlungen += betragEin(m[1]) ?? 0;
  return { zeilen, netto, zahlungen };
}

const rund2 = (v) => Math.round(v * 100) / 100;

/**
 * The fees of the transactions worked out from the net amount of the bank (Noah «a» 27.12.2026): the bank shows no fee per buy, but
 * net amount = payments + sales − buys − fees, so all fees together are payments + sales − buys − net. They are shared out over the
 * lines by `schaetze(zeile)` (what each line would cost by the fee table and the stamp duty; without it by the value of the line), the
 * last cents go to the biggest line so the sum is exact.
 * → { gesamt, gebuehren: [per line] } or { fehler: 'netto' } when the fees come out negative or above 5 % of the value (the text does not fit).
 */
export function gebuehrenAusNetto(zeilen, { netto, zahlungen = 0 } = {}, schaetze = null) {
  if (!zeilen?.length || !Number.isFinite(netto)) return { fehler: 'netto' };
  const wert = (z) => z.menge * z.preis;
  const kauf = zeilen.filter((z) => z.art !== 'verkauf').reduce((a, z) => a + wert(z), 0);
  const verkauf = zeilen.filter((z) => z.art === 'verkauf').reduce((a, z) => a + wert(z), 0);
  const gesamt = rund2(zahlungen + verkauf - kauf - netto);
  if (!(gesamt >= 0) || gesamt > 0.05 * (kauf + verkauf)) return { fehler: 'netto' };
  let w = zeilen.map((z) => Math.max(0, schaetze?.(z) ?? 0));
  if (!(w.reduce((a, b) => a + b, 0) > 0)) w = zeilen.map(wert);
  const summe = w.reduce((a, b) => a + b, 0);
  const gebuehren = w.map((x) => rund2((gesamt * x) / summe));
  const gross = w.indexOf(Math.max(...w));
  gebuehren[gross] = rund2(gebuehren[gross] + rund2(gesamt - gebuehren.reduce((a, b) => a + b, 0)));
  return { gesamt, gebuehren };
}

/** What was saved (or nothing) → { [nameKey]: symbol } with every pair usable. */
export function liesNamen(saved) {
  const out = {};
  if (saved && typeof saved === 'object') for (const [k, v] of Object.entries(saved)) if (k && typeof v === 'string' && titelKey(v) && k.length <= 120) out[nameKey(k)] = titelKey(v);
  return out;
}

/** The symbol remembered for a bank name (a cut-off name matches the longer one it starts), or ''. */
export function symbolFuer(namen, name) {
  const k = nameKey(name);
  if (!k) return '';
  if (namen[k]) return namen[k];
  const hit = Object.keys(namen).find((x) => x.startsWith(k) || k.startsWith(x));
  return hit ? namen[hit] : '';
}

/** The names of the lines once each, in the order of the text. */
export const verschiedeneNamen = (zeilen) => [...new Map(zeilen.map((z) => [nameKey(z.name), z.name])).values()];

/**
 * Remember the symbols the person typed. eingabe: { [bank name]: typed symbol }. → { namen } or { fehlt: [names without a symbol the app understands] }.
 */
export function merkeNamen(namen, eingabe, zeilen) {
  const next = { ...namen };
  const fehlt = [];
  for (const name of verschiedeneNamen(zeilen)) {
    const sym = titelKey(eingabe?.[name]) ?? symbolFuer(next, name);
    if (!sym) fehlt.push(name);
    else next[nameKey(name)] = sym;
  }
  return fehlt.length ? { fehlt } : { namen: next };
}

/** The lines as a list for the journal ({ titel, menge, preis, gebuehr, tag, art }) once every name has its symbol. gebuehren: the fee per line, if known. */
export const alsListe = (zeilen, namen, gebuehren = []) =>
  zeilen.map((z, i) => ({ titel: symbolFuer(namen, z.name), menge: z.menge, preis: z.preis, gebuehr: gebuehren[i] > 0 ? gebuehren[i] : 0, tag: z.tag, art: z.art })).filter((z) => z.titel);
