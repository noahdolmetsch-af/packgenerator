// Bereich: Kurse und Bezahlen
import { describe, it, expect } from 'vitest';
import { depotKurve, kurvenTage } from '../src/lib/kurse/depotkurve.js';

// invented numbers
const TAGE = ['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06'];
const kurs = { '2026-03-02': 10, '2026-03-03': 11, '2026-03-04': 12, '2026-03-05': 12, '2026-03-06': 13 };
const preisAm = (titel, tag) => kurs[tag] ?? null;
const index = { key: 'idx', preisAm: (tag) => ({ '2026-03-02': 100, '2026-03-03': 100, '2026-03-04': 110, '2026-03-05': 110, '2026-03-06': 120 })[tag] ?? null };
const kauf = (tag, menge, extra = {}) => ({ id: tag + menge, art: 'kauf', titel: 'AAA.SW', tag, menge, preis: kurs[tag] ?? 10, gebuehr: 0, ...extra });

describe('kurvenTage', () => {
  it('starts at the first entry and thins long series', () => {
    expect(kurvenTage(TAGE, '2026-03-04')).toEqual(['2026-03-04', '2026-03-05', '2026-03-06']);
    const viele = Array.from({ length: 400 }, (_, i) => `d${String(i).padStart(4, '0')}`);
    const d = kurvenTage(viele, 'd0000', 100);
    expect(d.length).toBeLessThanOrEqual(101);
    expect(d[d.length - 1]).toBe('d0399');
  });
});

describe('depotKurve', () => {
  it('values the portfolio day by day and puts the same money into the index', () => {
    const k = depotKurve([kauf('2026-03-02', 10)], TAGE, preisAm, [index]);
    expect(k.tage).toEqual(TAGE);
    expect(k.depot).toEqual([100, 110, 120, 120, 130]);
    expect(k.indexe.idx[0]).toBeCloseTo(100, 6);
    expect(k.indexe.idx[4]).toBeCloseTo(120, 6);
  });
  it('adds dividends once they are paid', () => {
    const k = depotKurve([kauf('2026-03-02', 10), { id: 'd', art: 'dividende', titel: 'AAA.SW', tag: '2026-03-04', betrag: 5 }], TAGE, preisAm);
    expect(k.depot).toEqual([100, 110, 125, 125, 135]);
  });
  it('marks one day per purchase day, numbered', () => {
    const k = depotKurve([kauf('2026-03-02', 10), kauf('2026-03-02', 5, { id: 'x2' }), kauf('2026-03-05', 5)], TAGE, preisAm);
    expect(k.marken).toEqual([
      { at: 0, tag: '2026-03-02', nr: 1, arten: ['kauf'] },
      { at: 3, tag: '2026-03-05', nr: 2, arten: ['kauf'] },
    ]);
  });
  it('has nothing without a purchase or with one day only', () => {
    expect(depotKurve([], TAGE, preisAm)).toBe(null);
    expect(depotKurve([kauf('2026-03-06', 1)], TAGE, preisAm)).toBe(null);
  });
  it('shows no value where the index has no price', () => {
    const k = depotKurve([kauf('2026-03-02', 10)], TAGE, preisAm, [{ key: 'leer', preisAm: () => null }]);
    expect(k.indexe.leer.every((v) => v == null)).toBe(true);
  });
});
