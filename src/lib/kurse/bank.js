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

/**
 * Bank text → the transactions in it: { zeilen: [{ name, menge, preis, art: 'kauf' | 'verkauf', tag }] } in the order of the text.
 * Anything else in the text (a payment, a heading, the net amount) is skipped. Line breaks may be anywhere between the parts.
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
  return { zeilen };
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

/** The lines as a list for the journal ({ titel, menge, preis, gebuehr: 0, tag, art }) once every name has its symbol. */
export const alsListe = (zeilen, namen) =>
  zeilen.map((z) => ({ titel: symbolFuer(namen, z.name), menge: z.menge, preis: z.preis, gebuehr: 0, tag: z.tag, art: z.art })).filter((z) => z.titel);
