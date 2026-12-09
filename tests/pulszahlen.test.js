// Bereich: Training, Woche und Challenge
// «Puls in Zahlen» (Noah 08.12.2026): one place for minutes and percent per zone, zone 2 and the three parts that add up to 100 %.
import { describe, it, expect } from 'vitest';
import { percents, pulsZahlen, sumSecs } from '../src/lib/flow/pulszahlen.js';
import { compactLine, partsLine } from '../src/lib/flow/pulszahlentext.js';

const tr = (k, p = {}) => k.replace(/\{(\w+)\}/g, (_, n) => p[n]);

describe('pulszahlen', () => {
  it('percents always add up to 100', () => {
    for (const parts of [[1, 1, 1], [600, 1800, 900, 300, 60], [3, 0, 7], [33, 33, 34, 1]]) expect(percents(parts).reduce((s, x) => s + x, 0)).toBe(100);
    expect(percents([0, 0])).toEqual([0, 0]);
  });
  it('minutes, percent, zone 2 and the three parts of one activity', () => {
    const z = pulsZahlen([600, 1800, 900, 300, 60], 172);
    expect(z.min).toEqual([10, 30, 15, 5, 1]);
    expect(z.pct).toEqual([16, 49, 25, 8, 2]);
    expect(z.z2).toEqual({ min: 30, pct: 49 });
    expect(z.top.min).toBe(1);
    expect(z.parts).toEqual({ locker: 65, tempo: 25, hart: 10 });
    expect(z.max).toBe(172);
  });
  it('nothing without time, a wrong shape or a max that is no number', () => {
    expect(pulsZahlen(null)).toBe(null);
    expect(pulsZahlen([0, 0, 0, 0, 0])).toBe(null);
    expect(pulsZahlen([1, 0, 0, 0, 0], 'x').max).toBe(null);
  });
  it('the words: «Max 157 · Z2 18 min (62 %)» and the three parts', () => {
    const z = pulsZahlen([60, 1080, 300, 60, 0], 157);
    expect(compactLine(z, tr)).toBe('Max 157 · Z2 18 min (72 %)');
    expect(partsLine(z, tr)).toBe('Easy (Z1–Z2) 76 % · Tempo (Z3) 20 % · Hard (Z4–Z5) 4 %');
    expect(compactLine(null, tr)).toBe('');
  });
  it('sums the seconds of many activities, skipping the ones without pulse', () => {
    expect(sumSecs([[1, 2, 3, 4, 5], null, [1, 1, 1, 1, 1]])).toEqual([2, 3, 4, 5, 6]);
    expect(sumSecs([null])).toBe(null);
  });
});
