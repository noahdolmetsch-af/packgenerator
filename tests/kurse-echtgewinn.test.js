// Bereich: Kurse und Bezahlen
import { describe, it, expect } from 'vitest';
import { liesStempel, pruefeSatz, stempelFuer, setzeTitelSatz, setzeStandard, auftragKosten, echterGewinn } from '../src/lib/kurse/echtgewinn.js';
import { liesGebuehren } from '../src/lib/kurse/kosten.js';
import { bewerteRechnung, rechne } from '../src/lib/kurse/journal.js';

// invented numbers
const kauf = (id, titel, menge, preis, gebuehr = 0, tag = '2026-12-01') => ({ id, art: 'kauf', titel, tag, menge, preis, gebuehr });
const tabelle = liesGebuehren({ stufen: [{ bis: null, fix: 20, prozent: 0 }] });

describe('stamp rates', () => {
  it('has a standard, one rate per title and drops broken ones', () => {
    const st = liesStempel({ standard: 0.15, titel: { 'A.SW': 0.075, 'B.SW': -1, 'C.SW': 'x' } });
    expect(st).toEqual({ standard: 0.15, titel: { 'A.SW': 0.075 } });
    expect(stempelFuer(st, 'A.SW')).toBe(0.075);
    expect(stempelFuer(st, 'Z.SW')).toBe(0.15);
    expect(liesStempel(null).standard).toBe(0.15);
    expect(setzeTitelSatz(st, 'A.SW', null).titel).toEqual({});
    expect(setzeStandard(st, 0.075).standard).toBe(0.075);
  });
  it('checks a typed rate', () => {
    expect(pruefeSatz('0,075')).toBe(0.075);
    expect(pruefeSatz('')).toBe(null);
    expect(pruefeSatz('abc')).toEqual({ error: true });
    expect(pruefeSatz('9')).toEqual({ error: true });
  });
  it('an order costs the table plus the stamp duty', () => {
    expect(auftragKosten(tabelle, liesStempel({ standard: 0.1 }), 'A', 10000)).toBe(30);
    expect(auftragKosten({ stufen: [] }, liesStempel({ standard: 0.1 }), 'A', 10000)).toBe(10);
  });
});

describe('echterGewinn', () => {
  const st = liesStempel({ standard: 0.15, titel: { 'A.SW': 0.075 } });
  const eintraege = [kauf('1', 'A.SW', 100, 100), kauf('2', 'B.SW', 50, 200)];
  const bewertet = (preise, e = eintraege) => bewerteRechnung(rechne(e), preise).positionen;

  it('profit by the price, minus the buys, minus the sale (estimates)', () => {
    const r = echterGewinn(eintraege, bewertet({ 'A.SW': 110, 'B.SW': 210 }), tabelle, st);
    // price profit: 100*10 + 50*10 = 1500; buys: 20+7.5 and 20+15 = 62.5; sale: 20+8.25 and 20+15.75 = 64
    expect(r.kursGewinn).toBe(1500);
    expect(r.kaufKosten).toBe(62.5);
    expect(r.verkaufKosten).toBe(64);
    expect(r.echt).toBe(1373.5);
    expect(r.geschaetzt).toBe(true);
    expect(r.ohneTabelle).toBe(false);
    expect(r.echtPct).toBeCloseTo((1373.5 / 20000 + 0) * 100 * (20000 / 20000), 1);
  });
  it('keeps a written fee and says so when nothing is estimated', () => {
    const e = [kauf('1', 'A.SW', 100, 100, 25)];
    const r = echterGewinn(e, bewertet({ 'A.SW': 110 }, e), tabelle, st);
    expect(r.kaufKosten).toBe(25);
    expect(r.geschaetzt).toBe(false);
    // the bank's profit has no fee: value 11000 minus 10000 paid
    expect(r.kursGewinn).toBe(1000);
  });
  it('works without a table, only the stamp duty counts', () => {
    const r = echterGewinn(eintraege, bewertet({ 'A.SW': 110, 'B.SW': 210 }), { stufen: [] }, st);
    expect(r.ohneTabelle).toBe(true);
    expect(r.verkaufKosten).toBe(24); // 11000*0.075% + 10500*0.15%
  });
  it('waits for a missing price and has nothing without positions', () => {
    expect(echterGewinn(eintraege, bewertet({ 'A.SW': 110, 'B.SW': null }), tabelle, st).fehlt).toEqual(['B.SW']);
    expect(echterGewinn([], [], tabelle, st)).toBe(null);
  });
  it('after a part sale only the fees of the pieces that stay count', () => {
    const e = [kauf('1', 'A.SW', 100, 100, 20), { id: '2', art: 'verkauf', titel: 'A.SW', tag: '2026-12-10', menge: 50, preis: 100, gebuehr: 0 }];
    const r = echterGewinn(e, bewertet({ 'A.SW': 100 }, e), tabelle, st);
    expect(r.kaufKosten).toBe(10);
  });
  it('dividends of the titles still held count to the real profit (and none of a title that is gone)', () => {
    const e = [
      kauf('1', 'A.SW', 100, 100, 25),
      kauf('2', 'B.SW', 10, 100, 25),
      { id: '3', art: 'verkauf', titel: 'B.SW', tag: '2026-12-10', menge: 10, preis: 100, gebuehr: 0 },
      { id: '4', art: 'dividende', titel: 'A.SW', tag: '2026-12-12', betrag: 40 },
      { id: '5', art: 'dividende', titel: 'A.SW', tag: '2026-12-20', betrag: 12.5 },
      { id: '6', art: 'dividende', titel: 'B.SW', tag: '2026-12-11', betrag: 99 },
    ];
    const mit = echterGewinn(e, bewertet({ 'A.SW': 110 }, e), tabelle, st);
    const ohne = echterGewinn(e.filter((x) => x.art !== 'dividende'), bewertet({ 'A.SW': 110 }, e), tabelle, st);
    expect(mit.dividenden).toBe(52.5);
    expect(ohne.dividenden).toBe(0);
    expect(Math.round((mit.echt - ohne.echt) * 100) / 100).toBe(52.5);
  });
});
