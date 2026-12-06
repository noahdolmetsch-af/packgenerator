// «Auf Kurs?» (Noah 29.11.2026): the rules of the quiet line under a goal. Pure functions, fictional numbers.
// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { weekKurs, challengeKurs, challengeForecast, gemeindenTempo, weekReached, challengeEnd, GAP_MIN } from '../src/lib/kurs.js';

describe('weekKurs', () => {
  it('has no verdict without a goal', () => {
    expect(weekKurs({ doneMins: 100, planLeftMins: 60, goalMins: 0 })).toBeNull();
    expect(weekKurs()).toBeNull();
  });
  it('says done when the goal is reached', () => {
    expect(weekKurs({ doneMins: 900, planLeftMins: 0, goalMins: 900 })).toEqual({ state: 'done', missing: 0, planLeft: 0, gap: 0 });
  });
  it('is on course when done plus the rest of the plan reach the goal', () => {
    const k = weekKurs({ doneMins: 382, planLeftMins: 600, goalMins: 900 }); // 6:22 done, 10 h in the plan
    expect(k).toMatchObject({ state: 'ok', missing: 518, planLeft: 600, gap: 0 });
  });
  it('is a little behind when the plan falls short by more than 5 %', () => {
    const k = weekKurs({ doneMins: 382, planLeftMins: 345, goalMins: 900 }); // 8:38 missing, 5:45 in the plan: 2:53 short
    expect(k).toMatchObject({ state: 'behind', missing: 518, planLeft: 345, gap: 173 });
  });
  it('lets a small gap pass (5 % of the goal, at least 10 minutes)', () => {
    expect(weekKurs({ doneMins: 0, planLeftMins: 860, goalMins: 900 }).state).toBe('ok'); // 40 short, leeway 45
    expect(weekKurs({ doneMins: 0, planLeftMins: 850, goalMins: 900 }).state).toBe('behind'); // 50 short
    expect(weekKurs({ doneMins: 0, planLeftMins: 85, goalMins: 100 }).state).toBe('behind'); // 15 short, leeway is the 10 minimum
    expect(GAP_MIN).toBe(10);
  });
  it('never counts negative or odd numbers', () => {
    expect(weekKurs({ doneMins: -5, planLeftMins: NaN, goalMins: 60 })).toMatchObject({ state: 'behind', missing: 60, planLeft: 0 });
  });
});

describe('challengeKurs', () => {
  const st = (over = {}) => ({ phase: 'running', today: { left: 35, done: false }, ...over });
  it('has no course outside a running challenge', () => {
    expect(challengeKurs(null)).toBeNull();
    expect(challengeKurs(st({ phase: 'over' }))).toBeNull();
    expect(challengeKurs(st({ phase: 'soon' }))).toBeNull();
  });
  it('is done when today is reached', () => {
    expect(challengeKurs(st({ today: { left: 0, done: true } }), 600)).toEqual({ state: 'done', left: 0 });
  });
  it('is on course while the rest still fits into the day', () => {
    expect(challengeKurs(st(), 17 * 60)).toEqual({ state: 'ok', left: 35 });
    expect(challengeKurs(st(), 23 * 60 + 25)).toEqual({ state: 'ok', left: 35 });
  });
  it('is behind only when the rest no longer fits into the day', () => {
    expect(challengeKurs(st(), 23 * 60 + 40)).toEqual({ state: 'behind', left: 35 });
  });
  // Noah «Weiter» 06.12.2026 (Gesamtklicktest B4): «On course» only when the forecast reaches all days
  it('is on course with a forecast only when the pace reaches all days', () => {
    expect(challengeKurs(st({ doneN: 10, missed: 0, total: 40 }), 17 * 60)).toEqual({ state: 'ok', left: 35 });
  });
  it('is a little behind when the forecast falls short, early in the day too, and says it is the pace', () => {
    expect(challengeKurs(st({ doneN: 9, missed: 1, total: 40 }), 10 * 60)).toEqual({ state: 'behind', left: 35, pace: true }); // 36 of 40
    expect(challengeKurs(st({ doneN: 2, missed: 12, total: 40 }), 10 * 60)).toEqual({ state: 'behind', left: 35, pace: true }); // 2 of 14 days: not «On course»
  });
  it('keeps the day rule before the forecast exists, and a reached today stays «done»', () => {
    expect(challengeKurs(st({ doneN: 1, missed: 1, total: 40 }), 10 * 60)).toEqual({ state: 'ok', left: 35 });
    expect(challengeKurs(st({ doneN: 2, missed: 12, total: 40, today: { left: 0, done: true } }), 10 * 60)).toEqual({ state: 'done', left: 0 });
  });
});

describe('challengeForecast', () => {
  it('needs a few decided days', () => {
    expect(challengeForecast({ phase: 'running', doneN: 2, missed: 0, total: 40 })).toBeNull();
    expect(challengeForecast(null)).toBeNull();
    expect(challengeForecast({ phase: 'over', doneN: 30, missed: 10, total: 40 })).toBeNull();
  });
  it('carries the share of the decided days over the days that are left', () => {
    expect(challengeForecast({ phase: 'running', doneN: 9, missed: 1, total: 40 })).toEqual({ projected: 36, total: 40 }); // 90 % of 40
    expect(challengeForecast({ phase: 'running', doneN: 8, missed: 2, total: 40 })).toEqual({ projected: 32, total: 40 });
  });
  it('never goes above the total', () => {
    expect(challengeForecast({ phase: 'running', doneN: 10, missed: 0, total: 40 })).toEqual({ projected: 40, total: 40 });
  });
});

describe('gemeindenTempo', () => {
  it('gives the pace per month and the year at that pace', () => {
    const t = gemeindenTempo({ been: 849, total: 2134, last12: 144, today: '2026-12-02' }); // 12 a month, 1285 left: about 107 months
    expect(t).toEqual({ left: 1285, perMonth: 12, etaYear: 2035 });
  });
  it('has no forecast without a pace or when nothing is left', () => {
    expect(gemeindenTempo({ been: 849, total: 2134, last12: 0, today: '2026-12-02' })).toEqual({ left: 1285, perMonth: 0, etaYear: null });
    expect(gemeindenTempo({ been: 2134, total: 2134, last12: 50, today: '2026-12-02' }).etaYear).toBeNull();
    expect(gemeindenTempo({ been: 849, total: 2134, last12: 2, today: '2026-12-02' }).etaYear).toBeNull(); // 1285 left at 2 a year: far beyond 50 years
  });
});

describe('«Ziel erreicht»', () => {
  it('the week is reached by the tick that takes it over the goal, once', () => {
    expect(weekReached({ mins: 905, goalMins: 900, justMins: 60 })).toBe(true); // 845 before, 905 with the tick
    expect(weekReached({ mins: 960, goalMins: 900, justMins: 30 })).toBe(false); // was reached before this tick
    expect(weekReached({ mins: 600, goalMins: 900, justMins: 60 })).toBe(false);
    expect(weekReached({ mins: 600, goalMins: 0, justMins: 60 })).toBe(false); // no goal
    expect(weekReached()).toBe(false);
  });
  it('a challenge is through when its time is over, with every day counted or not, never before', () => {
    expect(challengeEnd({ phase: 'over', total: 40, doneN: 40 })).toEqual({ all: true, doneN: 40, total: 40 });
    expect(challengeEnd({ phase: 'over', total: 40, doneN: 36 })).toEqual({ all: false, doneN: 36, total: 40 });
    expect(challengeEnd({ phase: 'running', total: 40, doneN: 40 })).toBeNull();
    expect(challengeEnd(null)).toBeNull();
  });
});
