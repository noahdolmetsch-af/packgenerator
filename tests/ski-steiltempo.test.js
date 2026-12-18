// Bereich: Touren
import { describe, it, expect } from 'vitest';
import { fitOf, minWith, shareOver, usable, rowOf, NEED } from '../src/lib/skivorschlaege/steiltempo.js';

const row = (day, share, per100, hm = 1000) => ({ day, hm, min: (per100 * hm) / 100, share });

describe('ski tempo by steepness', () => {
  it('needs enough tours and routes that differ', () => {
    expect(NEED).toBe(4);
    expect(fitOf([row('2026-01-01', 0.1, 20), row('2026-01-02', 0.5, 30), row('2026-01-03', 0.3, 25)])).toBeNull();
    expect(fitOf([0.30, 0.32, 0.33, 0.35].map((s, i) => row(`2026-01-0${i + 1}`, s, 20 + i)))).toBeNull();
  });

  it('lays a line through the tours and uses it', () => {
    const rows = [0.1, 0.3, 0.5, 0.7].map((s, i) => row(`2026-01-0${i + 1}`, s, 20 + 20 * s));
    const fit = fitOf(rows);
    expect(fit.a).toBeCloseTo(20, 1);
    expect(fit.b).toBeCloseTo(20, 1);
    expect(fit.n).toBe(4);
    expect(minWith(1000, 0.5, fit)).toBe(300); // 10 × (20 + 20·0.5) = 300 min
    expect(minWith(0, 0.5, fit)).toBeNull();
    expect(minWith(1000, null, fit)).toBeNull();
    expect(minWith(1000, 0.5, null)).toBeNull();
  });

  it('says nothing when steep routes were not slower', () => {
    const rows = [0.1, 0.3, 0.5, 0.7].map((s, i) => row(`2026-01-0${i + 1}`, s, 30 - 10 * s));
    expect(fitOf(rows)).toBeNull();
  });

  it('never lets the steepness triple the time per 100 m', () => {
    const rows = [0.1, 0.3, 0.5, 0.7].map((s, i) => row(`2026-01-0${i + 1}`, s, 5 + 200 * s));
    const fit = fitOf(rows);
    expect(fit.b).toBeLessThanOrEqual(2 * fit.a + 0.1);
  });

  it('ignores tours that are too small or have no share', () => {
    const rows = [row('2026-01-01', 0.1, 20, 100), { day: '2026-01-02', hm: 800, min: 200, share: null }, row('2026-01-03', 0.5, 30), row('2026-01-04', 0.6, 31), row('2026-01-05', 0.2, 22)];
    expect(fitOf(rows)).toBeNull();
  });

  it('counts the share over 30° and picks usable tours', () => {
    const terr = [{ d: 0, slope: 20 }, { d: 100, slope: 32 }, { d: 200, slope: 38 }, { d: 300, slope: 10 }];
    const s = shareOver(terr);
    expect(s).toBeGreaterThan(0.3);
    expect(s).toBeLessThan(0.7);
    expect(shareOver([])).toBeNull();
    const trip = { id: 7, startDate: '2026-02-01', route: { line: [[1, 2], [3, 4]] }, ski: { hm: 900, activeMin: 200 } };
    expect(usable(trip)).toBe(true);
    expect(usable({ ...trip, ski: { hm: 100, activeMin: 200 } })).toBe(false);
    expect(usable({ ...trip, route: null })).toBe(false);
    expect(rowOf(trip, 0.4567891)).toEqual({ id: 7, day: '2026-02-01', hm: 900, min: 200, share: 0.457 });
  });
});
