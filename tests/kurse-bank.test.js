// Bereich: Kurse und Bezahlen
import { describe, it, expect } from 'vitest';
import { leseBank, liesNamen, symbolFuer, merkeNamen, alsListe, nameKey, betragEin, gebuehrenAusNetto } from '../src/lib/kurse/bank.js';
import { leseListe, uebernimmListe, lies, standardJournal, neuesDepot, tagLesen } from '../src/lib/kurse/journal.js';

// invented numbers in the shape of a bank app
const TEXT = `Transaktionen
Nettobetrag 1. Dezember 2026 - 27. Dezember 2026
-1'000.00 CHF
12 × Muster Fonds Alpha 10.500 CHF
Kauf
23. Dezember 2026
7 × Muster Welt UCITS ...
25.25 CHF Kauf 22. Dezember 2026
3 × Muster Fonds Alpha 11 CHF Verkauf 5. Januar 2027
500.00 CHF
Zahlung 22. Dezember 2026`;

describe('leseBank', () => {
  it('reads buys and sales with their real day, over line breaks, and skips the rest', () => {
    const { zeilen } = leseBank(TEXT);
    expect(zeilen).toEqual([
      { name: 'Muster Fonds Alpha', menge: 12, preis: 10.5, art: 'kauf', tag: '2026-12-23' },
      { name: 'Muster Welt UCITS ...', menge: 7, preis: 25.25, art: 'kauf', tag: '2026-12-22' },
      { name: 'Muster Fonds Alpha', menge: 3, preis: 11, art: 'verkauf', tag: '2027-01-05' },
    ]);
  });
  it('reads thousands separators of the pieces', () => {
    expect(leseBank("1'288 × X Fonds 95.062 CHF Kauf 3. März 2026").zeilen[0]).toMatchObject({ menge: 1288, tag: '2026-03-03' });
  });
  it('finds nothing in other text', () => {
    expect(leseBank('Hallo 17. Dezember 2026').zeilen).toEqual([]);
    expect(leseBank('').zeilen).toEqual([]);
  });
});

describe('names', () => {
  const zeilen = leseBank(TEXT).zeilen;
  it('remembers the symbol per name, a cut-off name matches the longer one', () => {
    const r = merkeNamen({}, { 'Muster Fonds Alpha': 'abc.sw', 'Muster Welt UCITS ...': 'WLT.SW' }, zeilen);
    expect(r.namen).toEqual({ 'muster fonds alpha': 'ABC.SW', 'muster welt ucits': 'WLT.SW' });
    expect(symbolFuer(r.namen, 'Muster Welt UCITS Acc')).toBe('WLT.SW');
    expect(symbolFuer(r.namen, 'Ganz anders')).toBe('');
  });
  it('names a name without a symbol', () => {
    expect(merkeNamen({}, { 'Muster Fonds Alpha': 'ABC.SW' }, zeilen).fehlt).toEqual(['Muster Welt UCITS ...']);
  });
  it('drops broken saved pairs', () => {
    expect(liesNamen({ ok: 'abc.sw', kaputt: 5, leer: '' })).toEqual({ ok: 'ABC.SW' });
    expect(nameKey('  A   B …')).toBe('a b');
  });
});

describe('a list with days', () => {
  it('reads the fifth cell as the day and writes real purchases, once', () => {
    const l = leseListe('titel;menge;preis;gebuehr;tag\nABC.SW;12;10.5;;23.12.2026\nABC.SW;3;11;;2026-12-24\nXYZ;1;1;;31.13.2026');
    expect(l.zeilen.map((z) => z.tag)).toEqual(['2026-12-23', '2026-12-24']);
    expect(l.fehler).toEqual([{ nr: 4, grund: 'tag' }]);
    let st = neuesDepot(standardJournal(), { name: 'Depot', art: 'echt' }, 'd1').state;
    const r = uebernimmListe(st, 'd1', l.zeilen, '2026-12-27', (p) => p + Math.random());
    expect(r.neu).toBe(2);
    const e = r.state.depots[0].eintraege;
    expect(e.map((x) => [x.tag, x.eroeffnung, x.ohneTag])).toEqual([['2026-12-23', undefined, undefined], ['2026-12-24', undefined, undefined]]);
    // same list again, also after saving and reading back: nothing doubles
    const back = lies(JSON.parse(JSON.stringify(r.state)));
    const r2 = uebernimmListe(back, 'd1', l.zeilen, '2026-12-27');
    expect(r2.neu).toBe(0);
    expect(r2.schon).toHaveLength(2);
  });
  it('writes a sale from the bank', () => {
    const z = alsListe(leseBank(TEXT).zeilen, { 'muster fonds alpha': 'ABC.SW', 'muster welt ucits': 'WLT.SW' });
    expect(z).toHaveLength(3);
    const st = neuesDepot(standardJournal(), { name: 'D', art: 'echt' }, 'd1').state;
    const r = uebernimmListe(st, 'd1', z, '2026-12-27');
    expect(r.state.depots[0].eintraege.map((x) => x.art)).toEqual(['kauf', 'kauf', 'verkauf']);
  });
  it('reads both day shapes', () => {
    expect(tagLesen('5.1.2027')).toBe('2027-01-05');
    expect(tagLesen('2027-01-05')).toBe('2027-01-05');
    expect(tagLesen('morgen')).toBe(null);
  });
});

// the net amount of the bank and the fees worked out from it (Noah «a» 27.12.2026); invented numbers
const MIT_NETTO = `Transaktionen
Nettobetrag für ausgewählte Zeitspanne
17. Dezember 2026 - 27. Dezember 2026
-81.50 CHF
10 × Muster Fonds Alpha 100.00 CHF
Kauf
23. Dezember 2026
5 × Muster Welt UCITS 200.00 CHF Kauf 22. Dezember 2026
2'000.00 CHF
Zahlung 22. Dezember 2026`;

describe('the net amount', () => {
  it('reads numbers as the bank writes them', () => {
    expect(betragEin("-1'234.50")).toBe(-1234.5);
    expect(betragEin('−12')).toBe(-12);
    expect(betragEin('abc')).toBeNull();
    expect(betragEin('')).toBeNull();
  });
  it('finds the net amount and the payments in the pasted text', () => {
    const b = leseBank(MIT_NETTO);
    expect(b.netto).toBe(-81.5);
    expect(b.zahlungen).toBe(2000);
    expect(b.zeilen).toHaveLength(2);
    expect(leseBank(TEXT).netto).toBe(-1000);
    expect(leseBank('10 × X 1 CHF Kauf 3. März 2026').netto).toBeNull();
  });
  it('works out all fees: payments + sales - buys - net, and shares them by the estimate', () => {
    const b = leseBank(MIT_NETTO);
    const g = gebuehrenAusNetto(b.zeilen, b, (z) => (z.name.includes('Alpha') ? 10 : 20));
    expect(g.gesamt).toBe(81.5);
    expect(g.gebuehren).toEqual([27.17, 54.33]);
    expect(g.gebuehren.reduce((a, c) => a + c, 0)).toBeCloseTo(81.5, 6);
  });
  it('shares by the value of the line without an estimate and keeps the sum exact', () => {
    const b = leseBank(MIT_NETTO);
    const g = gebuehrenAusNetto(b.zeilen, b);
    expect(g.gebuehren.reduce((a, c) => a + c, 0)).toBeCloseTo(81.5, 6);
    expect(g.gebuehren[0]).toBeCloseTo(40.75, 2);
  });
  it('counts sales as money that came in', () => {
    const zeilen = [{ name: 'A', menge: 10, preis: 100, art: 'kauf', tag: '2026-12-01' }, { name: 'A', menge: 5, preis: 120, art: 'verkauf', tag: '2026-12-02' }];
    expect(gebuehrenAusNetto(zeilen, { netto: -410, zahlungen: 0 }).gesamt).toBe(10);
  });
  it('says no when the amounts do not fit', () => {
    const b = leseBank(MIT_NETTO);
    expect(gebuehrenAusNetto(b.zeilen, { netto: -5000, zahlungen: 2000 })).toEqual({ fehler: 'netto' });
    expect(gebuehrenAusNetto(b.zeilen, { netto: 500, zahlungen: 2000 })).toEqual({ fehler: 'netto' });
    expect(gebuehrenAusNetto(b.zeilen, {})).toEqual({ fehler: 'netto' });
  });
  it('puts the fees on the lines of the list', () => {
    const b = leseBank(MIT_NETTO);
    const l = alsListe(b.zeilen, { 'muster fonds alpha': 'ABC.SW', 'muster welt ucits': 'WLT.SW' }, [27.17, 54.33]);
    expect(l.map((z) => z.gebuehr)).toEqual([27.17, 54.33]);
    expect(alsListe(b.zeilen, { 'muster fonds alpha': 'ABC.SW', 'muster welt ucits': 'WLT.SW' }).map((z) => z.gebuehr)).toEqual([0, 0]);
  });
});
