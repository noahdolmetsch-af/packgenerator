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

describe('load the recovery of the last weeks (Noah 09.12.2026 «A»)', () => {
  const ex = (start, min = 45, type = 'OUTDOOR_BIKE') => ({ type, name: 'Radfahren', start, end: '09:00', min, hr: 130 });
  it('pending: workouts of the span without a kept curve with the time after the end, newest first; short ones and other days do not count', async () => {
    const { pendingWorkouts } = await import('../src/lib/flow/erholung.js');
    const health = [
      { date: '2026-12-02', exercises: [ex('07:05'), ex('18:00', 5)] },
      { date: '2026-12-05', exercises: [ex('07:05')] },
      { date: '2026-10-01', exercises: [ex('07:05')] },
    ];
    const kept = [row('2026-12-05', 126)];
    kept[0].key = 'watch.curve.2026-12-05|07:05|OUTDOOR_BIKE';
    const list = pendingWorkouts(health, null, kept, '2026-11-05', '2026-12-09');
    expect(list.map((x) => `${x.date}|${x.e.start}`)).toEqual(['2026-12-02|07:05']);
    // a kept curve from before the time after the end was kept (no tailS) is pending again
    const old = [{ key: 'watch.curve.2026-12-05|07:05|OUTDOOR_BIKE', value: { curve: curve(12, 126), stepS: 30 } }];
    expect(pendingWorkouts(health, null, old, '2026-11-05', '2026-12-09')).toHaveLength(2);
  });
  it('loadMissing fetches in order, at most max, stops at the first error and says what is left', async () => {
    const { loadMissing } = await import('../src/lib/flow/erholung.js');
    const asked = [];
    const db = { meta: { get: async () => undefined, put: async () => {}, toArray: async () => [], delete: async () => {} } };
    const call = async (step, { params }) => {
      asked.push(params.start);
      return { ok: true, curve: curve(12, 126), stepS: 30, avg: 140, max: 160, n: 31, tailS: 180, endMin: 12 };
    };
    const list = Array.from({ length: 5 }, (_, i) => ({ date: `2026-12-0${i + 1}`, e: { type: 'RUN', start: '08:05', end: '08:50', min: 45 } }));
    const r = await loadMissing(db, list, { call, max: 3 });
    expect(r).toEqual({ asked: 3, got: 3, none: 0, failed: 0, left: 2 });
    expect(asked).toHaveLength(3);
    const bad = await loadMissing(db, list, { call: async () => { throw Object.assign(new Error('x'), { code: 'not_connected' }); }, max: 4 });
    expect(bad.failed).toBe(1);
    expect(bad.asked).toBe(1);
    expect(bad.left).toBe(4);
  });
});
