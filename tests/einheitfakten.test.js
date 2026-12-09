// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { pulsAnstieg, vorherOf, kardioFitness } from '../src/lib/flow/einheitfakten.js';

describe('einheitfakten', () => {
  const h = (a, b, wa = 0, wb = 0, s = 2400) => ({ halves: [{ s, hr: a, w: wa }, { s, hr: b, w: wb }] });
  it('the pulse rise only for an hour and more, from 3 %, with a usable pulse and equally hard halves', () => {
    expect(pulsAnstieg(h(134, 142))).toEqual({ from: 134, to: 142, pct: 6 });
    expect(pulsAnstieg(h(134, 135))).toBe(null);
    expect(pulsAnstieg(h(134, 142, 0, 0, 1000))).toBe(null);
    expect(pulsAnstieg(h(134, 142), false)).toBe(null);
    expect(pulsAnstieg(h(134, 142, 190, 190))?.pct).toBe(6);
    expect(pulsAnstieg(h(134, 142, 150, 210))).toBe(null); // harder second half: not a drift
    expect(pulsAnstieg({})).toBe(null);
  });
  it('the night before: only the values that exist', () => {
    expect(vorherOf({ sleep: { asleepMin: 400 }, hrvMs: 48.4, restingHr: 52 })).toEqual({ sleepMin: 400, hrv: 48, rhr: 52 });
    expect(vorherOf({ restingHr: 52 })).toEqual({ sleepMin: null, hrv: null, rhr: 52 });
    expect(vorherOf({})).toBe(null);
    expect(vorherOf(null)).toBe(null);
  });
  it('the cardio fitness of the day and 3 to 5 weeks before', () => {
    const rows = [{ date: '2026-12-08', vo2max: 42.04 }, { date: '2026-11-10', vo2max: 41 }, { date: '2026-12-01' }];
    expect(kardioFitness(rows, '2026-12-08')).toEqual({ now: 42, before: 41 });
    expect(kardioFitness([{ date: '2026-12-06', vo2max: 40 }], '2026-12-08')).toEqual({ now: 40, before: null });
    expect(kardioFitness([], '2026-12-08')).toBe(null);
  });
});
