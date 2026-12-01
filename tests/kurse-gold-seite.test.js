// «Kursblick» Gold-Seite (Noah 30.11.2026 «1a 2a 3a»): the reference value, the table «Today against earlier» and its rows
// Bereich: Kurse und Bezahlen
import { describe, it, expect } from 'vitest';
import { GOLD_ZEILEN, liesZeilen, mitZeile, ohneZeile, lageImZeitraum, einkaufWert, zeile } from '../src/lib/kurse/rechnen.js';

// a made-up series: one close a day from 1 Jan 2026, rising by 10 francs a day
const day = (i) => new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
const REIHE = Array.from({ length: 330 }, (_, i) => [day(i), 80000 + i * 10]);

describe('rows of the table', () => {
  it('starts with 13 periods from 3 days to 10 years, shortest first', () => {
    const rows = liesZeilen(undefined);
    expect(rows).toHaveLength(GOLD_ZEILEN.length);
    expect(rows[0]).toMatchObject({ n: 3, unit: 'd', key: 'z-3d' });
    expect(rows.at(-1)).toMatchObject({ n: 10, unit: 'y' });
    expect(rows.map((r) => r.n + r.unit)).toEqual(['3d', '1w', '2w', '1m', '2m', '3m', '6m', '12m', '18m', '24m', '3y', '5y', '10y']);
  });
  it('adds a period in its place, ignores a double and a wrong one', () => {
    let rows = liesZeilen(undefined);
    rows = mitZeile(rows, 45, 'd');
    expect(rows.map((r) => r.key)).toContain('z-45d');
    expect(rows.findIndex((r) => r.key === 'z-45d')).toBe(rows.findIndex((r) => r.key === 'z-2m') - 1);
    expect(mitZeile(rows, 45, 'd')).toEqual(rows);
    expect(mitZeile(rows, 0, 'd')).toEqual(rows);
    expect(mitZeile(rows, 5, 'x')).toEqual(rows);
  });
  it('removes a row and keeps an emptied list empty (only a list that is not a list gives the standard)', () => {
    const rows = ohneZeile(liesZeilen(undefined), 'z-3d');
    expect(rows).toHaveLength(12);
    expect(liesZeilen([])).toEqual([]);
    expect(liesZeilen('x')).toHaveLength(13);
    expect(liesZeilen([{ n: 2, unit: 'w' }, { n: 'a', unit: 'd' }, null])).toEqual([zeile(2, 'w')]);
  });
});

describe('where the price stands in a period', () => {
  it('is 1 at the high of a rising series and 0 at the low of a falling one', () => {
    const l = lageImZeitraum(REIHE, { n: 1, unit: 'm' });
    expect(l.p).toBe(1);
    expect(l.tief).toBeLessThan(l.hoch);
    const fallend = REIHE.map(([d, v]) => [d, 100000 - (v - 80000)]);
    expect(lageImZeitraum(fallend, { n: 1, unit: 'w' }).p).toBe(0);
  });
  it('is in between for a price in the middle of the period', () => {
    const mitte = [['2026-01-01', 100], ['2026-01-02', 200], ['2026-01-03', 150]];
    expect(lageImZeitraum(mitte, { n: 1, unit: 'w' }).p).toBe(0.5);
  });
  it('says nothing for a flat series, a single close or no prices', () => {
    expect(lageImZeitraum([['2026-01-01', 5], ['2026-01-02', 5]], { n: 1, unit: 'w' })).toBeNull();
    expect(lageImZeitraum([['2026-01-01', 5]], { n: 1, unit: 'w' })).toBeNull();
    expect(lageImZeitraum([], { n: 1, unit: 'w' })).toBeNull();
  });
  it('marks a period that is longer than the history', () => {
    expect(lageImZeitraum(REIHE, { n: 10, unit: 'y' }).kurz).toBe(true);
    expect(lageImZeitraum(REIHE, { n: 1, unit: 'm' }).kurz).toBe(false);
  });
});

describe('what an amount from the reference day is worth today', () => {
  it('counts grams from the close of the reference day and values them with the last close', () => {
    const ref = '2026-06-01';
    const w = einkaufWert(REIHE, ref, 500);
    const dann = REIHE.find((p) => p[0] === ref)[1];
    const jetzt = REIHE.at(-1)[1];
    expect(w.gramm).toBeCloseTo((500 / dann) * 1000, 6);
    expect(w.jetzt).toBeCloseTo((500 * jetzt) / dann, 6);
    expect(w.abs).toBeCloseTo(w.jetzt - 500, 6);
    expect(w.pct).toBeCloseTo(((jetzt - dann) / dann) * 100, 6);
    expect(w.kurz).toBe(false);
  });
  it('uses the last close before a day without trading', () => {
    const w = einkaufWert([['2026-01-02', 100], ['2026-01-09', 110]], '2026-01-04', 500);
    expect(w.from[0]).toBe('2026-01-02');
  });
  it('marks a reference day before the history and says nothing without an amount or prices', () => {
    expect(einkaufWert(REIHE, '2020-01-01', 500).kurz).toBe(true);
    expect(einkaufWert(REIHE, '2026-06-01', 0)).toBeNull();
    expect(einkaufWert(REIHE, '2026-06-01', 'x')).toBeNull();
    expect(einkaufWert([], '2026-06-01', 500)).toBeNull();
  });
});
