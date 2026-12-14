// «Auswerten neu» Teil 2, Reiter «Woche»: the period against the one before, the recovery of the period. Fictional data only.
import { describe, it, expect } from 'vitest';
import { prevRange, changePct, periodRecovery, longest } from '../src/lib/auswerten/woche.js';
import { addDays } from '../src/lib/health.js';

const TODAY = '2026-10-20';
const table = (n, f, key = 'hrv') => {
  const t = new Map();
  for (let i = 1; i <= n; i++) t.set(addDays(TODAY, -i), { [key]: f(i) });
  return t;
};

describe('woche: the period against the one before and the recovery of the period', () => {
  it('pages one step back for a week and a month, nothing for all', () => {
    // the week is Monday to Sunday (Noah 05.12.2026 «1a»); Tuesday 20.10. meets Monday and Tuesday of the week before
    expect(prevRange({ mode: 'week', back: 0 }, TODAY)).toEqual({ from: '2026-10-12', to: '2026-10-13', part: true });
    expect(prevRange({ mode: 'week', back: 1 }, TODAY)).toEqual({ from: '2026-10-05', to: '2026-10-11' });
    expect(prevRange({ mode: 'month', back: 0 }, TODAY)).toEqual({ from: '2026-09-01', to: '2026-09-20', part: true }); // a running month meets the same days (Noah «D1» 10.12.2026)
    expect(prevRange({ mode: 'month', back: 1 }, TODAY)).toEqual({ from: '2026-08-01', to: '2026-08-31' });
    expect(prevRange({ mode: 'month', back: 0 }, '2026-03-30')).toEqual({ from: '2026-02-01', to: '2026-02-28', part: true });
    expect(prevRange({ mode: 'month', back: 0 }, '2026-03-31')).toEqual({ from: '2026-02-01', to: '2026-02-28' }); // the last day: the month is whole
    expect(prevRange({ mode: 'year', back: 0 }, '2026-12-10')).toEqual({ from: '2025-01-01', to: '2025-12-10', part: true });
    expect(prevRange({ mode: 'year', back: 0 }, '2028-02-29')).toEqual({ from: '2027-01-01', to: '2027-02-28', part: true });
    expect(prevRange({ mode: 'year', back: 1 }, '2026-12-10')).toEqual({ from: '2024-01-01', to: '2024-12-31' });
    expect(prevRange({ mode: 'all', back: 0 }, TODAY)).toBeNull();
  });
  it('says the change in percent, null without a base', () => {
    expect(changePct(150, 100)).toBe(50);
    expect(changePct(50, 100)).toBe(-50);
    expect(changePct(10, 0)).toBeNull();
  });
  it('puts the middle of the week against the own 12 months', () => {
    const t = table(200, (i) => (i <= 7 ? 55 : 75));
    const r = periodRecovery(t, { from: addDays(TODAY, -7), to: addDays(TODAY, -1) }, TODAY);
    const hrv = r.find((x) => x.key === 'hrv');
    expect(hrv.mean).toBe(55);
    expect(hrv.n).toBe(7);
    expect(hrv.place).toBe('below');
    expect(r.find((x) => x.key === 'rhr')).toBeUndefined();
    expect(periodRecovery(t, { from: addDays(TODAY, -2), to: addDays(TODAY, -1) }, TODAY)).toEqual([]);
  });
  it('lists the longest units first', () => {
    const l = longest([{ day: '2026-10-01', min: 30 }, { day: '2026-10-02', min: 90 }, { day: '2026-10-03', min: 0 }, { day: '2026-10-04', min: 60 }], 2);
    expect(l.map((u) => u.min)).toEqual([90, 60]);
  });
});

describe('verlauf: the line of a value over the days', async () => {
  const { seriesOf, axisValue, SPANS } = await import('../src/lib/auswerten/verlauf.js');
  it('gives one point per day, a gap where there is no value', () => {
    const t = table(10, (i) => (i === 3 ? null : 70 + i));
    const s = seriesOf(t, 'hrv', TODAY, 10);
    expect(s.cols.length).toBe(10);
    expect(s.v[s.v.length - 1]).toBe(null); // today has no row
    expect(s.v[9 - 3]).toBe(null); // the day with i = 3 has no value
    expect(s.v[9 - 2]).toBe(72);
  });
  it('gives the middle of a week per point for long ranges, needing two values', () => {
    const t = table(70, () => 60);
    const s = seriesOf(t, 'hrv', TODAY, 70, 'week');
    expect(s.cols.length).toBe(10);
    expect(s.v.filter((x) => x === 60).length).toBeGreaterThanOrEqual(9);
  });
  it('turns sleep minutes into hours for the axis only', () => {
    expect(axisValue('sleep', 420)).toBe(7);
    expect(axisValue('hrv', 70)).toBe(70);
    expect(axisValue('hrv', null)).toBeNull();
    expect(SPANS.map((s) => s.key)).toEqual(['w4', 'm3', 'y1', 'y2']); // the fixed switch «Verlauf» (Noah «5a» 13.12.2026)
    expect(SPANS.map((s) => s.grain)).toEqual(['day', 'day', 'week', 'week']);
  });
});
