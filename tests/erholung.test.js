// Bereich: Auswerten und Analyse
import { describe, it, expect } from 'vitest';
import { recoveryDrops, recoverySpan, recoveryWeek } from '../src/lib/flow/erholung.js';

const curve = (endAt, dropTo) => {
  const c = [];
  for (let i = 0; i <= 30; i++) {
    const m = i * 0.5;
    c.push([m, m <= 12 ? 150 : Math.round(150 - (150 - dropTo) * Math.min(1, (m - 12) / 1))]);
  }
  return c;
};
const row = (day, dropTo, f = {}) => ({ key: `watch.curve.${day}|08:05|RUN`, value: { curve: curve(12, dropTo), stepS: 30, tailS: 180, endMin: 12, ...f } });

describe('recovery after one minute per week (Noah 08.12.2026)', () => {
  it('the drop of the first minute from the kept curves; curves without the time after the end or of other keys count nothing', () => {
    const d = recoveryDrops([row('2026-12-02', 126), row('2026-12-03', 130, { tailS: null, endMin: null }), { key: 'other', value: {} }]);
    expect(d).toHaveLength(1);
    expect(d[0]).toEqual({ day: '2026-12-02', drop: 24 });
  });
  it('a span without a value is null; the mean has one decimal', () => {
    const d = recoveryDrops([row('2026-12-02', 126), row('2026-12-04', 131)]);
    expect(recoverySpan(d, '2026-12-01', '2026-12-07')).toEqual({ n: 2, mean: 21.5 });
    expect(recoverySpan(d, '2026-11-01', '2026-11-07')).toBeNull();
  });
  it('this week and the four weeks before; nothing at all gives null', () => {
    const d = recoveryDrops([row('2026-12-02', 126), row('2026-11-20', 134)]);
    expect(recoveryWeek(d, '2026-11-30', '2026-12-06')).toEqual({ week: { n: 1, mean: 24 }, before: { n: 1, mean: 16 } });
    expect(recoveryWeek(d, '2026-10-05', '2026-10-11')).toBeNull();
  });
});
