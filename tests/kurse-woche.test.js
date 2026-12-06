// Bereich: Kurse und Bezahlen
// «Kursblick» Wochenrückblick (Noah 01.12.2026, 06.12.2026 «2b»): the change of the last week per row, the mark above 5 %. Pure helpers of src/lib/kurse/woche.js.
import { describe, it, expect } from 'vitest';
import { WOCHE_SCHWELLE, WOCHE_ZEILEN, WOCHE_EXTRA, bewegt, woche, wochenZeilen, wochenSpanne, grosseBewegungen } from '../src/lib/kurse/woche.js';

// closes of two weeks; Friday 4 Dec 2026 is the last one, a week earlier is Friday 27 Nov
const P = [
  ['2026-11-26', 100],
  ['2026-11-27', 100],
  ['2026-11-30', 103],
  ['2026-12-03', 104],
  ['2026-12-04', 107],
];

describe('the rows', () => {
  it('are the SMI, a world ETF, gold, the three metals on their own and the dollar', () => {
    expect(WOCHE_ZEILEN.map((z) => z.id)).toEqual(['smi', 'welt', 'gold', 'silber', 'platin', 'palladium', 'usdchf']);
  });
  it('ask for the extra series by their Yahoo symbols', () => {
    expect(WOCHE_EXTRA).toEqual(['y:SWDA.SW', 'y:SI=F', 'y:PL=F', 'y:PA=F']);
  });
});

describe('the mark', () => {
  it('is for a move of more than 5 percent either way, not for exactly 5', () => {
    expect(WOCHE_SCHWELLE).toBe(5);
    expect(bewegt(5.1)).toBe(true);
    expect(bewegt(-5.1)).toBe(true);
    expect(bewegt(5)).toBe(false);
    expect(bewegt(0)).toBe(false);
    expect(bewegt(NaN)).toBe(false);
    expect(bewegt(null)).toBe(false);
  });
});

describe('the week', () => {
  it('counts the last close against the close a week earlier', () => {
    const w = woche(P);
    expect(w.from).toEqual(['2026-11-27', 100]);
    expect(w.to).toEqual(['2026-12-04', 107]);
    expect(w.pct).toBeCloseTo(7, 5);
  });
  it('takes the Friday when a week earlier is a Sunday', () => {
    const q = [['2026-11-27', 50], ['2026-11-30', 51], ['2026-12-03', 52], ['2026-12-06', 55]]; // the last close is a Sunday here: a week earlier is the Sunday 29 Nov
    expect(woche(q).from[0]).toBe('2026-11-27');
  });
  it('is nothing with fewer than two closes, and says «short» when the data starts later than a week ago', () => {
    expect(woche([P[0]])).toBeNull();
    expect(woche([])).toBeNull();
    expect(woche(null)).toBeNull();
    expect(woche(P.slice(2)).kurz).toBe(true);
  });
});

describe('the rows with their week', () => {
  const rows = wochenZeilen({ smi: P, 'y:SI=F': [['2026-11-27', 30], ['2026-12-04', 28]], 'y:PL=F': null, gold: undefined });
  it('hold the week of a series that came, and mark a move of more than 5 percent', () => {
    expect(rows.find((r) => r.id === 'smi').w.pct).toBeCloseTo(7, 5);
    expect(rows.find((r) => r.id === 'smi').bewegt).toBe(true);
    expect(rows.find((r) => r.id === 'silber').w.pct).toBeCloseTo(-6.667, 2);
    expect(rows.find((r) => r.id === 'silber').bewegt).toBe(true);
  });
  it('tell a series that did not come (null) from one still loading (undefined)', () => {
    expect(rows.find((r) => r.id === 'platin')).toMatchObject({ w: null, bewegt: false, geladen: true });
    expect(rows.find((r) => r.id === 'gold')).toMatchObject({ w: null, bewegt: false, geladen: false });
    expect(rows.find((r) => r.id === 'palladium').geladen).toBe(false);
  });
  it('give the span of the days and the big moves, the biggest first', () => {
    expect(wochenSpanne(rows)).toEqual({ von: '2026-11-27', bis: '2026-12-04' });
    expect(grosseBewegungen(rows).map((r) => r.id)).toEqual(['smi', 'silber']);
    expect(wochenSpanne(wochenZeilen({}))).toBeNull();
    expect(grosseBewegungen(wochenZeilen({}))).toEqual([]);
  });
});
