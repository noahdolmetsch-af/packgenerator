// Bereich: Kurse und Bezahlen
import { describe, it, expect } from 'vitest';
import { klumpen, rueckwaerts, schwankung, liesTer, pruefeTer, setzeTer, terKosten } from '../src/lib/kurse/depotanalyse.js';

// invented numbers
const pos = [
  { titel: 'AAA.SW', menge: 10, wert: 600, kosten: 500 },
  { titel: 'BBB.SW', menge: 20, wert: 400, kosten: 380 },
];
const reihen = {
  'y:AAA.SW': { currency: 'CHF', points: [] },
  'y:BBB.SW': { currency: 'CHF', points: [] },
};

describe('klumpen', () => {
  it('names the biggest position and the currencies', () => {
    const k = klumpen(pos, reihen);
    expect(k.gross).toMatchObject({ titel: 'AAA.SW' });
    expect(k.gross.anteil).toBeCloseTo(60, 6);
    expect(k.waehrungen).toEqual([{ code: 'CHF', anteil: 100 }]);
  });
  it('splits the currencies', () => {
    const k = klumpen(pos, { ...reihen, 'y:BBB.SW': { currency: 'USD', points: [] } });
    expect(k.waehrungen.map((w) => w.code)).toEqual(['CHF', 'USD']);
    expect(k.waehrungen[1].anteil).toBeCloseTo(40, 6);
  });
  it('has nothing without value', () => {
    expect(klumpen([{ titel: 'X', wert: null }], {})).toBe(null);
  });
});

function reihe(tage, f) {
  const out = [];
  const d0 = Date.parse('2026-01-01T12:00:00Z');
  for (let i = 0; i < tage; i++) out.push([new Date(d0 + i * 864e5).toISOString().slice(0, 10), f(i)]);
  return out;
}

describe('rueckwaerts and schwankung', () => {
  const rh = { 'y:AAA.SW': { currency: 'CHF', points: reihe(200, (i) => 100 + (i < 100 ? i : 200 - i)) } };
  it('values the pieces of today day by day', () => {
    const r = rueckwaerts([{ titel: 'AAA.SW', menge: 2, wert: 200 }], rh, '2026-07-19', 12);
    expect(r.punkte.length).toBeGreaterThan(100);
    expect(r.punkte[0][1]).toBe(200);
  });
  it('gives up on gold or on a title without prices', () => {
    expect(rueckwaerts([{ titel: 'AAA.SW', menge: 1 }, { titel: 'ZZZ.SW', menge: 1 }], rh, '2026-07-19')).toBe(null);
  });
  it('measures the swing and the deepest fall', () => {
    const r = rueckwaerts([{ titel: 'AAA.SW', menge: 1, wert: 100 }], rh, '2026-07-19', 12);
    const s = schwankung(r.punkte);
    expect(s.schwankung).toBeGreaterThan(0);
    expect(s.rueckschlag.pct).toBeLessThan(0);
    expect(s.tage).toBe(r.punkte.length);
  });
  it('needs enough days', () => {
    expect(schwankung([['2026-01-01', 1], ['2026-01-02', 2]])).toBe(null);
  });
});

describe('ter', () => {
  it('reads and checks rates', () => {
    expect(liesTer({ A: 0.19, B: -1, C: 'x' })).toEqual({ A: 0.19 });
    expect(pruefeTer('0,19')).toBe(0.19);
    expect(pruefeTer('')).toBe(null);
    expect(pruefeTer('99')).toEqual({ error: true });
    expect(setzeTer({ A: 1 }, 'A', null)).toEqual({});
  });
  it('costs per year and over years, and names titles without a rate', () => {
    const r = terKosten(pos, { 'AAA.SW': 0.2 }, 20);
    expect(r.jahr).toBe(1.2);
    expect(r.jahre).toEqual({ n: 20, summe: 24 });
    expect(r.fehlt).toEqual(['BBB.SW']);
    expect(r.anteil).toBeCloseTo(0.2, 6);
    expect(terKosten(pos, {}, 20)).toBe(null);
  });
});
