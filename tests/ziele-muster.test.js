// «Ziele im Blick» Stufe 3 (Noah 05.12.2026): patterns, observation only. Pure functions, invented numbers.
// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { weekdayPattern, streakPattern, weeksPattern, muster } from '../src/lib/ziele/muster.js';

// 2026-12-05 is a Saturday; the Tuesdays before it: 1, 8, 15, 22, 29 Nov, 24 Nov ...
const TODAY = '2026-12-05';
const tuesdays = ['2026-12-01', '2026-11-24', '2026-11-17', '2026-11-10', '2026-11-03', '2026-10-27'];
const others = ['2026-12-02', '2026-11-26', '2026-11-20', '2026-11-13', '2026-11-08', '2026-11-05'];

describe('weekdayPattern', () => {
  it('names the weekday that stands out', () => {
    const p = weekdayPattern([...tuesdays, ...others], TODAY);
    expect(p).toEqual({ dow: 1, n: 6, total: 12, weeks: 8 });
  });
  it('says nothing with too few ticks', () => {
    expect(weekdayPattern(tuesdays, TODAY)).toBeNull();
  });
  it('says nothing when no weekday stands out', () => {
    const even = Array.from({ length: 14 }, (_, i) => `2026-11-${String(10 + i).padStart(2, '0')}`);
    expect(weekdayPattern(even, TODAY)).toBeNull();
  });
  it('ignores days older than eight weeks and days after today', () => {
    expect(weekdayPattern([...tuesdays.slice(0, 2), ...others, '2026-06-02', '2026-06-09', '2026-12-08'], TODAY)).toBeNull();
  });
});

describe('streakPattern', () => {
  it('finds the longest run of reached days', () => {
    expect(streakPattern(['ok', 'ok', 'miss', 'ok', 'ok', 'ok', 'ok', 'today', 'todo'])).toEqual({ best: 4 });
  });
  it('lets a day still open today not break the run', () => {
    expect(streakPattern(['ok', 'ok', 'today', 'ok'])).toEqual({ best: 3 });
  });
  it('says nothing under three days', () => {
    expect(streakPattern(['ok', 'ok', 'miss', 'ok'])).toBeNull();
    expect(streakPattern([])).toBeNull();
  });
});

describe('weeksPattern', () => {
  const h = (done, goal = 8) => ({ kind: 'weeks', done, plan: [], goal });
  it('counts the finished weeks that reached the goal and leaves this week out', () => {
    expect(weeksPattern(h([9, 7, 8.5, 6, 9, 2, null, null]))).toEqual({ n: 3, of: 5 });
  });
  it('says nothing under three finished weeks or without a goal', () => {
    expect(weeksPattern(h([9, 7, 2, null]))).toBeNull();
    expect(weeksPattern(h([9, 7, 8, 8, 2], 0))).toBeNull();
    expect(weeksPattern(null)).toBeNull();
  });
  it('says nothing when no finished week reached the goal', () => {
    expect(weeksPattern(h([2, 3, 1, 4, 2, null]))).toBeNull();
  });
});

describe('muster', () => {
  it('collects at most three, each with the source of its number', () => {
    const items = [
      { id: 'outdoor', trail: ['ok', 'ok', 'ok', 'today'] },
      { id: 'weekhours', history: { kind: 'weeks', done: [9, 7, 8.5, 6, 3, null], plan: [], goal: 8 } },
    ];
    const m = muster({ today: TODAY, tickDays: [...tuesdays, ...others], items });
    expect(m.map((x) => x.kind)).toEqual(['weekday', 'streak', 'weeks']);
    expect(m.every((x) => x.source?.kind)).toBe(true);
  });
  it('gives nothing without data', () => {
    expect(muster({ today: TODAY })).toEqual([]);
  });
});
