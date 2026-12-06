// «Ziele im Blick», Datenkarte 06.12.2026: the active zone minutes of the year from Fitbit, read only. Fictional values.
// Bereich: Training, Woche und Challenge
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { saveDays, HealthError } from '../src/lib/health.js';
import { fillAzmYear, missingAzmDays } from '../src/lib/ziele/azmjahr.js';

let n = 0;
const fresh = () => createDb(`azmjahr-test-${++n}`);
const NOW = new Date('2026-03-10T08:00:00');
const dayRows = (from, count, extra = {}) => Array.from({ length: count }, (_, i) => ({ date: new Date(Date.UTC(2026, 0, 1 + from + i)).toISOString().slice(0, 10), ...extra }));

describe('missingAzmDays', () => {
  it('lists the days of the year without zone minutes', async () => {
    const db = fresh();
    await saveDays(db, [{ date: '2026-03-09', azm: 30 }, { date: '2026-03-10', restingHr: 52 }]);
    const m = await missingAzmDays(db, '2026-03-10');
    expect(m).not.toContain('2026-03-09');
    expect(m).toContain('2026-03-10'); // a day with other values but no azm still misses it
    expect(m[0]).toBe('2026-01-01');
    expect(m).toHaveLength(68); // 31 + 28 + 10 = 69 days, minus the one that has it
  });
});

describe('fillAzmYear', () => {
  it('asks in windows of 30 days, newest first, and writes only azm into days that have none', async () => {
    const db = fresh();
    await saveDays(db, [{ date: '2026-03-01', azm: 99, restingHr: 50 }, { date: '2026-02-20', sleep: { asleepMin: 400 } }]);
    const asked = [];
    const c = async (step, { params }) => {
      asked.push(params);
      // Fitbit answers with more than azm and with a different value for a day that is already stored
      return { days: [...dayRows(0, 70, { azm: 20, steps: 5000, restingHr: 70 }), { date: '2026-03-01', azm: 1 }] };
    };
    const res = await fillAzmYear(db, { c, now: NOW });
    expect(asked[0].to).toBe('2026-03-10');
    expect(asked.length).toBeGreaterThanOrEqual(3);
    // the stored value stays, nothing but azm comes in
    expect(await db.healthDays.get('2026-03-01')).toMatchObject({ azm: 99, restingHr: 50 });
    const d = await db.healthDays.get('2026-01-15');
    expect(d.azm).toBe(20);
    expect(d.steps).toBeUndefined();
    expect(d.restingHr).toBeUndefined();
    expect((await db.healthDays.get('2026-02-20')).sleep.asleepMin).toBe(400);
    expect(res.added).toBeGreaterThan(60);
    expect(res.incomplete).toBe(false);
    expect(res.left).toBeLessThanOrEqual(1);
  });

  it('does nothing when every day has its value', async () => {
    const db = fresh();
    await saveDays(db, dayRows(0, 69, { azm: 10 }));
    let called = 0;
    const res = await fillAzmYear(db, { c: async () => (called++, { days: [] }), now: NOW });
    expect(called).toBe(0);
    expect(res).toEqual({ added: 0, asked: 0, incomplete: false, left: 0 });
  });

  it('keeps what has come and stops quietly when an older window fails', async () => {
    const db = fresh();
    let k = 0;
    const c = async (step, { params }) => {
      if (++k > 1) throw new HealthError('timeout');
      return { days: dayRows(40, 30, { azm: 15 }) };
    };
    const res = await fillAzmYear(db, { c, now: NOW });
    expect(res.incomplete).toBe(true);
    expect(res.added).toBeGreaterThan(0);
  });

  it('says so when nothing came at all', async () => {
    const db = fresh();
    await expect(fillAzmYear(db, { c: async () => { throw new HealthError('not_connected'); }, now: NOW })).rejects.toMatchObject({ code: 'not_connected' });
  });

  it('stops after the time limit', async () => {
    const db = fresh();
    let t = 0;
    const res = await fillAzmYear(db, { c: async () => ({ days: [] }), now: NOW, limitMs: 100, clock: () => (t += 80) });
    expect(res.incomplete).toBe(true);
    expect(res.asked).toBeGreaterThanOrEqual(1);
  });
});
