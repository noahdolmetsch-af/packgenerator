// «Ziele im Blick» Stufe 2 (Noah 05.12.2026): the history behind a goal. Pure functions, invented numbers.
// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { yearSeries, weekSeries, reachOf, realistic, yearDays } from '../src/lib/ziele/verlauf.js';

describe('yearDays', () => {
  it('counts the days of the year gone', () => {
    expect(yearDays('2026-01-01')).toEqual({ elapsed: 1, total: 365 });
    expect(yearDays('2026-12-05')).toEqual({ elapsed: 339, total: 365 });
    expect(yearDays('2028-03-01').total).toBe(366);
  });
});

describe('yearSeries', () => {
  const points = [
    { date: '2026-01-10', v: 100 },
    { date: '2026-02-20', v: 200 },
    { date: '2026-03-03', v: 50 },
    { date: '2025-12-31', v: 999 }, // last year: never counted
    { date: '2026-04-30', v: 70 }, // after today: never counted
  ];
  const s = yearSeries({ points, of: 1200, today: '2026-03-31' });
  it('adds the sums up month by month and stops at this month', () => {
    expect(s.actual).toEqual([100, 300, 350, null, null, null, null, null, null, null, null, null]);
    expect(s.have).toBe(350);
    expect(s.month).toBe(2);
  });
  it('draws the straight line to the goal', () => {
    expect(s.plan[0]).toBe(100);
    expect(s.plan[11]).toBe(1200);
  });
  it('carries the pace on from this month and is empty before it', () => {
    expect(s.projected.slice(0, 2)).toEqual([null, null]);
    expect(s.projected[2]).toBe(350);
    expect(s.projected[11]).toBeGreaterThan(s.projected[3]);
    expect(s.projected[11]).toBe(Math.round(350 + (350 / 90) * (365 - 90)));
  });
});

describe('weekSeries', () => {
  it('gives hours per week, done only up to this week', () => {
    const w = weekSeries([{ doneMins: 360, plannedMins: 420 }, { doneMins: 0, plannedMins: 480, future: true }, { doneMins: 0, plannedMins: 0, future: true }], 540);
    expect(w).toEqual({ done: [6, null, null], plan: [7, 8, null], goal: 9 });
  });
});

describe('reachOf and realistic', () => {
  it('names how far a pace reaches', () => {
    expect(reachOf(120, 100)).toBe('sure');
    expect(reachOf(95, 100)).toBe('close');
    expect(reachOf(40, 100)).toBe('far');
    expect(reachOf(5, 0)).toBeNull();
  });
  it('offers «Ziel realistisch?» only when the pace is far from the goal', () => {
    expect(realistic({ reach: 'far', projected: 40, target: 100 })).toEqual({ projected: 40, target: 100 });
    expect(realistic({ reach: 'close', projected: 95, target: 100 })).toBeNull();
    expect(realistic(null)).toBeNull();
  });
});
