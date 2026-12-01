// Bereich: Velos und Pflege
// «Quittung als Text» (Noah 01.12.2026): the lines of a receipt read from a photo, ordered and checked. Invented receipts only.
import { describe, it, expect } from 'vitest';
import { parseReceipt, sumCheck, rowFits, expected, jobsFromReceipt, money, sumOf, receiptLines } from '../src/lib/werkstatt/belegtext.js';
import { cleanGray } from '../src/lib/werkstatt/belegbild.js';
import { readReceiptPhotos } from '../src/lib/werkstatt/belegread.js';

// a paper table with «Menge / Preis / Preis CHF», like a small bike shop writes it (invented shop and prices)
const PAPER = `
Velowerkstatt Muster
Maria Beispiel
Rechnung R-1234
Rechnungsnr. R-1234 Belegdatum 05.03.2026
Auftragsnummer 7001
Ich erlaube mir, Dir wie folgt in Rechnung zu stellen:
Art. Nr. Beschreibung Menge Preis Preis CHF
Kette, Testmarke 12-fach 1 Stk. 45.00 45.00
Artikel: 1 Stk. 29.90 29.90
Bremsbeläge hinten, organisch
Tubelessmilch 2 Stk. 4.50 9.00
-Vorne und hinten nachgefüllt
Funktions- & Sicherheitskontrolle 60 Min 120.00 /Std. 120.00
-Alle Schrauben geprüft
-Bewegliche Teile geschmiert
Reinigungs- & Kleinmaterial 1 Stk. 10.10 10.10
Total 214.00
MwSt. % MwSt. Netto Brutto
Anteil MwSt. 8.10% 16.04 197.96 214.00
Summe 16.04 197.96 214.00
`;

describe('parseReceipt (paper table)', () => {
  const r = parseReceipt(PAPER);
  it('finds the head', () => {
    expect(r.invoice).toBe('R-1234');
    expect(r.date).toBe('2026-03-05');
    expect(r.order).toBe('7001');
    expect(r.total).toBe(214);
    expect(r.vat).toEqual({ pct: 8.1, net: 197.96, vat: 16.04 });
  });
  it('finds every line with quantity, price and total', () => {
    expect(r.rows).toHaveLength(5);
    expect(r.rows[0]).toMatchObject({ text: 'Kette, Testmarke 12-fach', qty: 1, unit: 'Stk', price: 45, chf: 45, kind: 'material' });
    expect(r.rows[1]).toMatchObject({ text: 'Bremsbeläge hinten, organisch', chf: 29.9 }); // the text follows the numbers
    expect(r.rows[2].details).toEqual(['Vorne und hinten nachgefüllt']);
    expect(r.rows[3]).toMatchObject({ qty: 60, unit: 'Min', price: 120, chf: 120, kind: 'work' });
    expect(r.rows[3].details).toHaveLength(2);
    expect(r.rows[4].kind).toBe('other');
  });
  it('checks the sum and each line', () => {
    expect(sumCheck(r)).toEqual({ sum: 214, total: 214, diff: 0, ok: true });
    expect(r.rows.every(rowFits)).toBe(true);
  });
  it('marks a misread digit instead of hiding it', () => {
    const bad = parseReceipt(PAPER.replace('Kette, Testmarke 12-fach 1 Stk. 45.00 45.00', 'Kette, Testmarke 12-fach 1 Stk. 45.00 46.00'));
    expect(rowFits(bad.rows[0])).toBe(false);
    expect(expected(bad.rows[0])).toBe(45);
    expect(sumCheck(bad).ok).toBe(false);
    expect(sumCheck(bad).diff).toBe(1);
  });
  it('reads page two without a table head', () => {
    const two = parseReceipt('Seite 2\nFunktions- & Sicherheitskontrolle 30 Min 120.00 /Std. 60.00\nReinigungs- & Kleinmaterial 1 Stk. 5.00 5.00\nTotal 65.00\n');
    expect(two.rows).toHaveLength(2);
    expect(two.total).toBe(65);
  });
});

// a shop till receipt with sections and a discount column (invented)
const TILL = `
Quittung R-55501
Rechnungsdatum 08.05.2025
Auftragsnummer 1-000001-1
Beschreibung GR Stück Preis Rabatt Total
ARBEITEN (30 Minuten)
Scheibe wechseln 0 1 10.00 10.00
Bremse einstellen 0 1 15.00 15.00
Bremsbeläge geprüft
MATERIAL
Dichtmilch 140ml 0 2 12.90 25.80
Flaschenhalter Modell X 0 1 44.90 39.90 5.00
Wir bedanken uns für deinen Auftrag.
Total ohne Rabatte 95.70
Rabatte -39.90
Total in CHF 55.80
GR MwSt. Netto Steuer Brutto
0 8.1% 51.62 4.18 55.80
`;

describe('parseReceipt (till receipt)', () => {
  const r = parseReceipt(TILL);
  it('keeps the sections and the discount', () => {
    expect(r.invoice).toBe('R-55501');
    expect(r.total).toBe(55.8);
    expect(r.discount).toBe(-39.9);
    expect(r.rows.map((x) => x.kind)).toEqual(['work', 'work', 'material', 'material']);
    expect(r.rows[3]).toMatchObject({ qty: 1, price: 44.9, discount: 39.9, chf: 5 });
    expect(r.rows[1].details).toEqual(['Bremsbeläge geprüft']);
    expect(r.vat).toMatchObject({ pct: 8.1, net: 51.62, vat: 4.18 });
  });
  it('adds up', () => {
    expect(sumCheck(r).ok).toBe(true);
    expect(r.rows.every(rowFits)).toBe(true);
  });
});

describe('small helpers', () => {
  it('money knows Swiss writing', () => {
    expect(money("1'265.00")).toBe(1265);
    expect(money('1`265.00')).toBe(1265);
    expect(money('49,30')).toBe(49.3);
    expect(money('-49.30')).toBe(-49.3);
  });
  it('«452.36 489.00» are two numbers, not one with a space as a thousands sign', () => {
    const r = parseReceipt('Beschreibung\nKette 1 Stk. 489.00 489.00\nSumme 36.64 452.36 489.00\n');
    expect(r.total).toBe(489);
  });
  it('sums in Rappen without float drift', () => {
    expect(sumOf([{ chf: 0.1 }, { chf: 0.2 }])).toBe(0.3);
    expect(sumCheck({ rows: [{ chf: 10 }], total: null })).toMatchObject({ ok: false, diff: null });
  });
  it('jobs for the parts: a part from the words, the job from the line', () => {
    const r = parseReceipt(PAPER);
    const names = [{ key: 'chain', words: ['Chain', 'Kette'] }, { key: 'padsR', words: ['Bremsbeläge hinten'] }];
    const jobs = jobsFromReceipt(r, names);
    expect(jobs[0]).toMatchObject({ part: 'chain', action: 'replace', chf: 45 });
    expect(jobs[1]).toMatchObject({ part: 'padsR', action: 'replace', chf: 29.9 });
    expect(jobs.find((j) => j.what.startsWith('Funktions'))).toMatchObject({ part: '', action: 'check', chf: 120 });
    expect(jobs.at(-1)).toMatchObject({ part: 'other' });
  });
  it('lines as plain text', () => {
    expect(receiptLines(parseReceipt(PAPER))[0]).toBe('1 Stk · Kette, Testmarke 12-fach · 45.00');
  });
});

describe('cleanGray (clean-up of the photo before reading)', () => {
  it('takes the shadow away and makes letters black', () => {
    const w = 40;
    const gray = [];
    const bg = [];
    for (let i = 0; i < w * 10; i++) {
      const x = i % w;
      const shadow = 200 - x * 2; // grey paper, darker to the right
      bg.push(shadow);
      gray.push(i % 7 === 0 ? shadow - 120 : shadow); // some dark «letter» pixels
    }
    const out = cleanGray(gray, bg);
    expect(out[1]).toBe(255); // paper is white wherever the shadow is
    expect(out[w - 1]).toBe(255);
    expect(out[0]).toBeLessThan(40); // a letter pixel is black
  });
  it('keeps an empty page white', () => {
    const out = cleanGray(new Array(100).fill(180), new Array(100).fill(181));
    expect(Math.min(...out)).toBeGreaterThan(220);
  });
});

describe('readReceiptPhotos', () => {
  it('uses the test reader and parses its text', async () => {
    globalThis.__belegText = async () => PAPER;
    const out = await readReceiptPhotos(['data:image/jpeg;base64,AA==']);
    delete globalThis.__belegText;
    expect(out.receipt.rows).toHaveLength(5);
    expect(out.check.ok).toBe(true);
  });
  it('gives nothing when there is no photo or no text', async () => {
    expect(await readReceiptPhotos([])).toEqual({ text: '', receipt: null, check: null });
    globalThis.__belegText = async () => '   ';
    expect((await readReceiptPhotos(['x'])).receipt).toBeNull();
    delete globalThis.__belegText;
  });
});

describe('part words', () => {
  it('sealant, bleeding and the shock service find their part', async () => {
    const { withPartWords, jobsFromReceipt } = await import('../src/lib/werkstatt/belegtext.js');
    const names = withPartWords([
      { key: 'tyres', words: ['Reifen + Dichtmilch'] },
      { key: 'brakes', words: ['Bremsen (entlüften, Leitungen)'] },
      { key: 'shock', words: ['Dämpfer'] },
      { key: 'linkage', words: ['Hinterbau'] },
    ]);
    const rec = { rows: [
      { kind: 'material', text: 'Tubelessmilch', qty: 1, unit: 'Stk', chf: 9, details: [] },
      { kind: 'work', text: 'Bremse hinten entlüftet', qty: 1, unit: 'Stk', chf: 30, details: [] },
      { kind: 'work', text: 'Dämpferservice Hinterbau', qty: 1, unit: 'Stk', chf: 90, details: [] },
    ] };
    expect(jobsFromReceipt(rec, names).map((j) => j.part)).toEqual(['tyres', 'brakes', 'shock']);
  });
});

describe('from the receipt to the reminders', () => {
  it('a confirmed receipt feeds the time reminder of the fork and the part history of the chain', async () => {
    const { withPartWords, jobsFromReceipt, parseReceipt } = await import('../src/lib/werkstatt/belegtext.js');
    const { withVisits, timeDue } = await import('../src/lib/workshop.js');
    const names = withPartWords([
      { key: 'fork', words: ['Fork', 'Gabel'] },
      { key: 'chain', words: ['Chain', 'Kette'] },
    ]);
    const receipt = parseReceipt('Beschreibung Menge Preis Preis CHF\nGabelservice klein 1 Stk. 50.00 50.00\nKette 12-fach ersetzt 1 Stk. 45.00 45.00\nTotal 95.00\n');
    const parts = jobsFromReceipt(receipt, names);
    expect(parts.map((p) => [p.part, p.action])).toEqual([['fork', 'service'], ['chain', 'replace']]);
    const bike = { id: 'fully', name: 'Test', type: 'Full suspension', km: null, parts: [] };
    const visit = { id: 'v1', bikeId: 'fully', date: '2026-10-09', parts };
    const shown = withVisits(bike, [visit]);
    expect(shown.parts.find((p) => p.key === 'chain').history.at(-1)).toMatchObject({ action: 'replace', date: '2026-10-09' });
    expect(timeDue(shown, { front: null, rear: null }, '2026-12-01').find((d) => d.key === 'fork')).toMatchObject({ last: '2026-10-09', next: '2027-10-09', overdue: false });
  });
});
