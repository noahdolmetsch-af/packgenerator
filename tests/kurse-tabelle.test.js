// Bereich: Kurse und Bezahlen
import { describe, it, expect } from 'vitest';
import { tagesAenderung, tabellenZeilen, SPALTEN } from '../src/lib/kurse/tabelle.js';

describe('tagesAenderung', () => {
  it('is the last close against the one before', () => {
    const r = tagesAenderung([['2026-12-22', 100], ['2026-12-23', 101]]);
    expect(r.pct).toBeCloseTo(1, 6);
    expect(r.tag).toBe('2026-12-23');
    expect(tagesAenderung([['2026-12-23', 100]])).toBe(null);
    expect(tagesAenderung(null)).toBe(null);
  });
});

describe('tabellenZeilen', () => {
  const pos = [
    { titel: 'SMALL.SW', menge: 10, kosten: 90, schnitt: 9, wert: 100, gewinn: 10, pct: 11.1 },
    { titel: 'BIG.SW', menge: 20, kosten: 900, schnitt: 45, wert: 1000, gewinn: 100, pct: 11.1 },
  ];
  const reihen = { 'y:BIG.SW': { points: [['2026-12-22', 49], ['2026-12-23', 50]] } };
  it('puts the biggest value first and adds the change and the price', () => {
    const r = tabellenZeilen(pos, reihen);
    expect(r.zeilen.map((z) => z.titel)).toEqual(['BIG.SW', 'SMALL.SW']);
    expect(r.zeilen[0].preis).toBe(50);
    expect(r.zeilen[0].aenderung.tag).toBe('2026-12-23');
    expect(r.zeilen[1].aenderung).toBe(null);
    expect(r.summe).toMatchObject({ wert: 1100, gewinn: 110 });
    expect(r.summe.pct).toBeCloseTo(11.11, 1);
  });
  it('has no sum while a price is missing', () => {
    const r = tabellenZeilen([...pos, { titel: 'X.SW', menge: 1, kosten: 5, schnitt: 5, wert: null, gewinn: null, pct: null }], reihen);
    expect(r.summe).toBe(null);
    expect(r.zeilen.at(-1).titel).toBe('X.SW');
  });
  it('explains every column', () => {
    expect(SPALTEN.every((s) => s.name && s.erklaert)).toBe(true);
  });
});
