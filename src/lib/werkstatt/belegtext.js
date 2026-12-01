/**
 * «Beleg als Text» (Noah 01.12.2026 «1a 2a 3a 4a 5b»): the lines of a workshop receipt as text. Read from the
 * photo on the device (tesseract.js, free; belegread.js), put in order here, and checked: the lines add up to
 * the total, and quantity × price gives the line. Nothing is saved before the person has looked at it.
 *
 * The record on the visit: visit.receipt = {
 *   source: 'foto' | 'pdf' | 'hand', invoice, date, order, total, discount?, vat?: { pct, net, vat },
 *   rows: [{ kind: 'work' | 'material' | 'other', text, qty, unit: 'Stk' | 'Min' | …, price, chf, discount?, details: [] }]
 * }. For «Min» the price is per hour. Pure functions, tested in tests/belegtext.test.js with invented receipts.
 */
import { findDate } from '../docs.js';
import { guessPart } from './split.js';

/** Money as typed on a Swiss receipt: 1'265.00, 1`265.00, -49.30 (no space as a thousands sign: «452.36 489.00» are two numbers). */
const MONEY = String.raw`-?\d{1,3}(?:[’'\x60´]\d{3})+[.,]\d{2}|-?\d+[.,]\d{2}`;
const UNIT = String.raw`(?:Stk|St|Min|Std|h)`;

/** A number of francs from a money text, or null. */
export function money(s) {
  const n = Number(
    String(s ?? '')
      .replace(/[’'`´\s]/g, '')
      .replace(',', '.'),
  );
  return Number.isFinite(n) ? n : null;
}

const r2 = (n) => Math.round(n * 100) / 100;
const letters = (s) => (String(s).match(/\p{L}/gu) ?? []).length;
/** A line with enough real words in it (not scanner noise). */
const wordy = (s) => letters(s) >= 4 && letters(s) / Math.max(1, String(s).replace(/\s/g, '').length) >= 0.6;

/** What the quantity times the price gives for a row (Min: the price is per hour), minus its discount. */
export function expected(row) {
  if (!(row.qty >= 0) || !(row.price != null)) return null;
  const per = /^min/i.test(row.unit) ? 60 : 1;
  return r2((row.qty * row.price) / per - (row.discount ?? 0));
}

/** Does quantity × price give the line (within 6 Rappen)? Rows without qty or price count as fine. */
export function rowFits(row) {
  const e = expected(row);
  return e == null || Math.abs(e - (row.chf ?? 0)) <= 0.06;
}

/** The sum of the lines. */
export const sumOf = (rows) => r2((rows ?? []).reduce((s, r) => s + (Number(r.chf) || 0), 0));

/** { sum, total, diff, ok }: do the lines add up to the total (within 5 Rappen)? total null: nothing to compare. */
export function sumCheck(receipt) {
  const sum = sumOf(receipt?.rows);
  const total = typeof receipt?.total === 'number' ? receipt.total : null;
  const diff = total == null ? null : r2(sum - total);
  return { sum, total, diff, ok: total != null && Math.abs(diff) <= 0.05 };
}

const KIND_OTHER = /reinigung|kleinmaterial|rabatt|verpackung/i;
const KIND_WORK = /service|montage|kontrolle|zentriert|einstell|umbau|arbeit|ersetzt|entlüft|gefettet|gespült/i;

/** work | material | other, from the unit and the words of the line. */
export function kindOf(row, section = null) {
  if (section) return section;
  if (/^(reinigung|rabatt)/i.test(row.text) || (KIND_OTHER.test(row.text) && !KIND_WORK.test(row.text))) return 'other';
  if (/^min/i.test(row.unit) || KIND_WORK.test(row.text)) return 'work';
  return 'material';
}

const clean = (s) =>
  String(s ?? '')
    .replace(/^[\s/\\|✓✔vVjJ.»>*"'_~]+(?=\p{L}{2,})/u, '') // a tick mark or a stain in front of the words
    .replace(/^Artikel:?\s*/i, '')
    .replace(/:$/, '')
    .replace(/\s+/g, ' ')
    .trim();

const ROW_UNIT = new RegExp(String.raw`^(.*?)\s*(\d+(?:[.,]\d+)?)\s*(${UNIT})\.?\s+(${MONEY})\s*(?:/\s*Std\.?)?\s+(${MONEY})\s*$`, 'i');
const ROW_CYCLY = new RegExp(String.raw`^(.*?)\s+\d\s+(\d+)\s+(${MONEY})(?:\s+(${MONEY}))?\s+(${MONEY})\s*$`);
const SECTION = { arbeiten: 'work', material: 'material', sonstiges: 'other' };

/**
 * The receipt from the recognised text of its pages (all pages one after the other).
 * → { source, invoice, date, order, total, discount?, vat?, rows } (rows may be empty: nothing readable).
 */
export function parseReceipt(text, { source = 'foto' } = {}) {
  const lines = String(text ?? '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const rows = [];
  let cur = null;
  let started = false;
  let section = null;
  for (const l of lines) {
    if (!started) {
      // the table starts after its head; a page without a head (page 2) starts with its first row
      if (/^(Art\.?\s*Nr\.?\s+)?Beschreibung\b/i.test(l) || /Rechnung zu stellen/i.test(l)) {
        started = true;
        continue;
      }
      if (!ROW_UNIT.test(l) && !ROW_CYCLY.test(l)) continue;
      started = true;
    }
    if (/^(MwSt|Anteil MwSt)/i.test(l)) continue;
    if (/^(Total|Summe|Wir bedanken)/i.test(l) && rows.length) break;
    const sec = SECTION[l.toLowerCase().replace(/\s*\(.*$/, '')];
    if (sec) {
      section = sec;
      continue;
    }
    let m = l.match(ROW_UNIT);
    if (m) {
      const [, head, qty, unit, price, chf] = m;
      cur = { kind: 'material', text: clean(head), qty: Number(qty.replace(',', '.')), unit: /^st/i.test(unit) ? 'Stk' : /^m/i.test(unit) ? 'Min' : /^h|^s/i.test(unit) ? 'Std' : unit, price: money(price), chf: money(chf), details: [] };
      cur.needText = !cur.text;
      cur.kind = kindOf(cur, section);
      rows.push(cur);
      continue;
    }
    m = l.match(ROW_CYCLY);
    if (m) {
      const [, head, qty, price, disc, chf] = m;
      cur = { kind: 'material', text: clean(head), qty: Number(qty), unit: 'Stk', price: money(price), chf: money(chf), details: [] };
      if (disc) cur.discount = money(disc);
      cur.kind = kindOf(cur, section);
      rows.push(cur);
      continue;
    }
    if (!cur) continue;
    // a line with no numbers: its text (first line after «Artikel:»), a detail («-Folie verklebt») or a continuation
    if (/^[-–•]\s*/.test(l)) {
      cur.details.push(l.replace(/^[-–•>]+\s*/, '').trim());
    } else if (cur.needText && wordy(l)) {
      cur.text = clean(l);
      cur.needText = false;
      cur.kind = kindOf(cur, section);
    } else if (wordy(l)) {
      cur.details.push(clean(l));
    }
  }
  for (const r of rows) delete r.needText;

  const num = String.raw`(${MONEY})`;
  const all = String(text ?? '');
  const totalLine = all.match(new RegExp(String.raw`^\s*Total\s+in\s+CHF\s+${num}`, 'im')) ?? all.match(new RegExp(String.raw`^\s*Total\s+(?!ohne)[^\d-]*${num}\s*$`, 'im')) ?? all.match(new RegExp(String.raw`^\s*Summe\s+.*?${num}\s*$`, 'im'));
  const total = totalLine ? money(totalLine[1]) : null;
  const discLine = all.match(new RegExp(String.raw`(?<!ohne )Rabatte?\s+(-\d+[.,]\d{2})\s*$`, 'im'));
  const vat = all.match(new RegExp(String.raw`(\d{1,2}[.,]\d{1,2})\s*%\s+${num}\s+${num}\s+${num}`)) ?? all.match(new RegExp(String.raw`Anteil MwSt\.?\s*(\d{1,2}[.,]\d{1,2})\s*%\s+${num}\s+${num}\s+${num}`, 'i'));
  const inv = all.match(/(?:Rechnung|Quittung)\s*(?:Nr\.?\s*)?([A-Z]{0,2}-?\s?\d{3,6})\b/);
  const dateLine = all.match(/(?:Belegdatum|Rechnungsdatum|Datum)\s*:?\s*(\d{1,2}[./]\d{1,2}[./]\d{2,4})/i);
  const order = all.match(/Auftragsnummer\s*:?\s*(\S+)/i);
  const receipt = {
    source,
    invoice: inv ? inv[1].replace(/\s/g, '') : null,
    date: dateLine ? findDate(dateLine[1]) : findDate(all),
    order: order ? order[1] : null,
    total,
    rows,
  };
  if (discLine) receipt.discount = money(discLine[1]);
  // MwSt: the pattern gives (%, MwSt, Netto, Brutto) on BikeTech receipts and (%, Netto, Steuer, Brutto) on cycly ones: Netto is the larger
  if (vat) {
    const a = money(vat[2]);
    const b = money(vat[3]);
    receipt.vat = { pct: money(vat[1]), net: Math.max(a, b), vat: Math.min(a, b) };
  }
  return receipt;
}

/** Words workshops write on a receipt that the part names do not hold (German; the longest word that is in the line wins). */
export const PART_WORDS = {
  tyres: ['Dichtmilch', 'Tubeless', 'Reifen', 'Pneu', 'Mantel'],
  brakes: ['Bremse', 'Bremsflüssigkeit', 'Entlüftung', 'entlüftet'],
  shock: ['Dämpferservice', 'Dämpfer'],
  fork: ['Federgabel', 'Gabelservice'],
  chain: ['Kettenverschleiss'],
  cassette: ['Ritzelpaket'],
  grips: ['Lenkergriffe'],
};

/** The part names for guessing: [{ key, words }] with the receipt words added. */
export const withPartWords = (names) => names.map((n) => ({ ...n, words: [...(n.words ?? []), ...(PART_WORDS[n.key] ?? [])] }));

/** The part of a job for a row: the part words found in its text (names from care.js), else '' (not assigned yet). */
export function jobsFromReceipt(receipt, names = []) {
  return (receipt?.rows ?? [])
    .filter((r) => r.kind !== 'other' || (r.chf ?? 0) > 0)
    .map((r) => {
      const hay = [r.text, ...(r.details ?? [])].join(' ');
      const part = guessPart(r.text, names) ?? guessPart(hay, names);
      const low = hay.toLowerCase();
      const action = /geprüft|kontrolliert|kontrolle/.test(low) && r.kind !== 'material' ? 'check' : r.kind === 'material' || /ersetzt|neu |montiert/.test(low) ? 'replace' : 'service';
      const what = [r.text, ...(r.details ?? [])].join(': ').replace(/: /, ': ').slice(0, 240);
      return { part: part ?? (r.kind === 'other' ? 'other' : ''), action, what, chf: r.chf ?? null };
    });
}

/** A row anew, for «+ Zeile» in the editor. */
export const blankRow = () => ({ kind: 'material', text: '', qty: 1, unit: 'Stk', price: null, chf: null, details: [] });

/** The receipt as plain text lines (for «Kopieren» and the search): «2 Stk · Kassette … · 59.80». */
export function receiptLines(receipt) {
  return (receipt?.rows ?? []).map((r) => `${r.qty ?? ''} ${r.unit ?? ''} · ${r.text}${r.details?.length ? ` (${r.details.join('; ')})` : ''} · ${r.chf == null ? '' : r2(r.chf).toFixed(2)}`.trim());
}
