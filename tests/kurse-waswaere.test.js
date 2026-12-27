// Bereich: Kurse und Bezahlen
import { describe, it, expect } from 'vitest';
import { wasWaere, betragBisZiel } from '../src/lib/kurse/waswaere.js';

// invented numbers: world 18 %, home 82 % of 1000, cash outside the picture
const gruppen = [
  { id: 'ch', name: 'Home', ziel: 70 },
  { id: 'welt', name: 'World', ziel: 30 },
  { id: 'bar', name: 'Cash', ziel: 0 },
];
const werte = { ch: 820, welt: 180 };

describe('wasWaere', () => {
  it('money from outside makes the total grow', () => {
    const r = wasWaere(gruppen, werte, { gruppe: 'welt', betrag: 100 });
    expect(r.danachTotal).toBe(1100);
    const w = r.zeilen.find((z) => z.id === 'welt');
    expect(w.danach).toBeCloseTo((280 / 1100) * 100, 6);
    expect(w.abstand).toBeCloseTo((280 / 1100) * 100 - 30, 6);
  });
  it('money from another group keeps the total', () => {
    const r = wasWaere(gruppen, { ...werte, bar: 300 }, { gruppe: 'welt', betrag: 200, aus: 'bar' });
    expect(r.danachTotal).toBe(1300);
    expect(r.zeilen.find((z) => z.id === 'bar').wertDanach).toBe(100);
    expect(r.zuViel).toBe(false);
  });
  it('says when the group it is paid from holds less', () => {
    expect(wasWaere(gruppen, { ...werte, bar: 50 }, { gruppe: 'welt', betrag: 200, aus: 'bar' }).zuViel).toBe(true);
  });
  it('refuses a bad input', () => {
    expect(wasWaere(gruppen, werte, { gruppe: 'welt', betrag: 0 })).toBe(null);
    expect(wasWaere(gruppen, werte, { gruppe: 'nix', betrag: 5 })).toBe(null);
    expect(wasWaere(gruppen, werte, { gruppe: 'welt', betrag: 5, aus: 'welt' })).toBe(null);
  });
});

describe('betragBisZiel', () => {
  it('from outside: the amount that makes the group its goal share of the new total', () => {
    const r = betragBisZiel(gruppen, werte, 'welt');
    expect(r).toEqual({ betrag: 171, zuViel: false }); // (0.3*1000-180)/0.7
    const after = wasWaere(gruppen, werte, { gruppe: 'welt', betrag: r.betrag });
    expect(after.zeilen.find((z) => z.id === 'welt').danach).toBeCloseTo(30, 0);
  });
  it('from cash: the total stays', () => {
    const r = betragBisZiel(gruppen, { ...werte, bar: 500 }, 'welt', 'bar');
    expect(r).toEqual({ betrag: 270, zuViel: false }); // total 1500: 0.3*1500 - 180
  });
  it('has no answer without a goal or at the goal', () => {
    expect(betragBisZiel(gruppen, werte, 'bar')).toBe(null);
    expect(betragBisZiel(gruppen, werte, 'ch')).toBe(null);
  });
});
