// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { dropFactors, bestFactor, usualDrop, belowResting, typicalCurve, sleepBin, weekdayBin } from '../src/lib/flow/medpulsmuster.js';

// 12 sessions: breathing (tpl 'br') drops 30, sitting (tpl 'si') drops 20; the night before long or short
const mk = (i, tpl, pre, low) => ({ id: `s${i}`, day: `2026-12-${String(i + 1).padStart(2, '0')}`, at: `2026-12-${String(i + 1).padStart(2, '0')}T06:00:00Z`, min: 15, pre, low });
const rows = [...Array.from({ length: 4 }, (_, i) => mk(i, 'br', 72, 42)), ...Array.from({ length: 4 }, (_, i) => mk(i + 4, 'si', 70, 50)), ...Array.from({ length: 3 }, (_, i) => mk(i + 8, 'si', 70, 52))];
const sessions = rows.map((r, i) => ({ id: r.id, tplId: i < 4 ? 'br' : 'si', moodBefore: i < 4 ? 'tense' : 'calm' }));
const health = rows.map((r, i) => ({ date: r.day, restingHr: 52, hrvMs: i < 4 ? 70 : i < 8 ? 40 : 30, sleep: { asleepMin: i < 4 ? 480 : 330 } }));

describe('what goes with a big drop', () => {
  it('groups the drop by exercise, mood before, sleep, HRV and weekday, only groups of three', () => {
    const f = dropFactors({ rows, sessions, health });
    const ex = f.find((x) => x.factor === 'exercise');
    expect(ex.bins).toEqual([{ id: 'br', n: 4, drop: 30 }, { id: 'si', n: 7, drop: 19.1 }]);
    expect(f.find((x) => x.factor === 'sleep').bins.map((b) => b.id)).toEqual(['long', 'short']);
    expect(f.find((x) => x.factor === 'hrv').bins.map((b) => b.id)).toEqual(['high', 'low']);
    expect(f.find((x) => x.factor === 'mood').bins[0]).toMatchObject({ id: 'tense', drop: 30 });
    // a group of two sessions is no group
    expect(dropFactors({ rows: rows.slice(0, 5), sessions, health, minN: 5 }).length).toBe(0);
  });
  it('names the factor with the widest gap, none under three beats', () => {
    const top = bestFactor(dropFactors({ rows, sessions, health }));
    expect(top.diff).toBeGreaterThanOrEqual(10);
    expect(top.best.drop).toBeGreaterThan(top.worst.drop);
    expect(bestFactor([{ factor: 'x', bins: [{ id: 'a', n: 3, drop: 20 }, { id: 'b', n: 3, drop: 19 }] }])).toBeNull();
    expect(bestFactor([])).toBeNull();
  });
  it('writes the bins of sleep and weekday', () => {
    expect(sleepBin(300)).toBe('short');
    expect(sleepBin(400)).toBe('mid');
    expect(sleepBin(470)).toBe('long');
    expect(sleepBin(0)).toBeNull();
    expect(weekdayBin('2026-12-19')).toBe('free'); // a Saturday
    expect(weekdayBin('2026-12-21')).toBe('work');
  });
});

describe('usual drop and the resting pulse', () => {
  it('gives the middle half of your days once there are 8 days, and where a value lies', () => {
    const u = usualDrop(rows, '2026-12-21', 40);
    expect(u.n).toBe(11);
    expect(u.q1).toBeLessThanOrEqual(u.median);
    expect(u.q3).toBeGreaterThanOrEqual(u.median);
    expect(u.place).toBe('above');
    expect(usualDrop(rows.slice(0, 5), '2026-12-21')).toBeNull();
  });
  it('says how far the lowest pulse lay below the resting pulse of the watch', () => {
    const b = belowResting(rows, health);
    expect(b.n).toBe(11);
    expect(b.diff).toBeCloseTo((4 * 10 + 4 * 2 + 3 * 0) / 11, 0);
    expect(belowResting(rows.slice(0, 2), health)).toBeNull();
  });
});

describe('the typical curve', () => {
  const curve = (f) => Array.from({ length: 80 }, (_, i) => [i * 0.5 + 0.25, f(i * 0.5)]);
  const withCurve = (id, f) => ({ id, min: 20, endMin: 30, curve: curve(f) });
  it('takes the middle of the other sessions, per half minute', () => {
    const rs = [withCurve('a', () => 70), withCurve('b', () => 60), withCurve('c', () => 80), withCurve('me', () => 10)];
    const t = typicalCurve(rs, 'me', { min: 20 });
    expect(t.n).toBe(3);
    expect(t.curve[0][1]).toBe(70);
    expect(t.endMin).toBe(30);
  });
  it('gives nothing with fewer than three other sessions', () => {
    expect(typicalCurve([withCurve('a', () => 70), withCurve('me', () => 60)], 'me')).toBeNull();
  });
});
