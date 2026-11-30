// «Aufholplan» (Noah 29.11.2026 «unbedingt», «4b»): what brings a week that is a little behind back on course. Pure functions, fictional numbers.
// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { aufholPlan, caughtUpPlan, lightSizes, CATCH_MAX, CATCH_MIN } from '../src/lib/training/aufhol.js';
import { weekKurs } from '../src/lib/kurs.js';

const MON = '2026-11-30';
const WED = '2026-12-02';
const base = { today: WED, nowMin: 8 * 60, goalMins: 900 };

describe('lightSizes', () => {
  it('offers nothing under the leeway of the goal', () => {
    expect(lightSizes(0, 900)).toEqual([]);
    expect(lightSizes(40, 900)).toEqual([]); // 5 % of 15 h is 45 min
    expect(lightSizes(15, 0)).toEqual([]); // under CATCH_MIN
  });
  it('splits the rest into a few light sessions of 20 to 75 minutes', () => {
    expect(lightSizes(100, 900)).toEqual([50, 50]);
    expect(lightSizes(60, 900)).toEqual([60]);
    expect(lightSizes(400, 900)).toEqual([CATCH_MAX, CATCH_MAX, CATCH_MAX]);
    for (const g of [50, 90, 130, 200, 300]) for (const m of lightSizes(g, 900)) expect(m >= CATCH_MIN && m <= CATCH_MAX).toBe(true);
  });
});

describe('aufholPlan', () => {
  const missed = [{ id: 'a', day: MON, kind: 'bike', name: '', mins: 60, zone: 2 }];

  it('moves a missed session into this week and fills the rest with new light sessions', () => {
    const plan = [...missed];
    const r = aufholPlan({ ...base, gapMins: 200, missed, plan, doneMins: 120 });
    expect(r.moves).toHaveLength(1);
    expect(r.moves[0].pick.day >= WED).toBe(true);
    expect(r.moves[0].pick.next).toBeFalsy();
    const added = r.adds.reduce((a, s) => a + s.mins, 0);
    expect(r.covered).toBe(60 + added);
    expect(r.gapLeft).toBe(Math.max(0, 200 - r.covered));
    for (const s of r.adds) {
      expect(s).toMatchObject({ kind: 'bike', zone: 2 });
      expect(s.day >= WED && s.day < '2026-12-07').toBe(true);
      expect(s.mins >= CATCH_MIN && s.mins <= CATCH_MAX).toBe(true);
    }
    expect(new Set(r.adds.map((s) => s.id)).size).toBe(r.adds.length);
  });

  it('puts no two new sessions on top of each other and keeps a day with a hard session free of another hard one', () => {
    const plan = [{ id: 'h', day: '2026-12-03', kind: 'bike', name: '', mins: 60, zone: 4, time: '18:00' }];
    const r = aufholPlan({ ...base, gapMins: 200, plan, doneMins: 0 });
    const starts = r.adds.map((s) => `${s.day} ${s.time}`);
    expect(new Set(starts).size).toBe(starts.length);
    for (const s of r.adds) expect(s.zone).toBe(2);
  });

  it('offers nothing when the gap is small, and a session that an activity already covers is not moved', () => {
    expect(aufholPlan({ ...base, gapMins: 30, plan: [] })).toMatchObject({ moves: [], adds: [], covered: 0, gapLeft: 30 });
    const acts = [{ id: 'x', day: WED, kind: 'bike', movingS: 3600, name: 'Ride' }];
    const r = aufholPlan({ ...base, gapMins: 0, missed, plan: missed, acts });
    expect(r.moves).toEqual([]);
  });

  it('says honestly what does not fit: never writes more than the week can hold', () => {
    const r = aufholPlan({ ...base, today: '2026-12-06', gapMins: 400, plan: [], doneMins: 500 }); // Sunday
    const placed = r.adds.reduce((a, s) => a + s.mins, 0);
    expect(r.gapLeft).toBe(400 - placed);
    for (const s of r.adds) expect(s.day).toBe('2026-12-06');
  });

  it('writes one new plan: the moves and the new sessions, nothing else changes', () => {
    const other = { id: 'o', day: '2026-12-04', kind: 'run', name: '', mins: 40, zone: 2 };
    const plan = [...missed, other];
    const r = aufholPlan({ ...base, gapMins: 200, missed, plan, doneMins: 120 });
    const next = caughtUpPlan(plan, r);
    expect(next).toHaveLength(plan.length + r.adds.length);
    expect(next.find((s) => s.id === 'o')).toEqual(other);
    expect(next.find((s) => s.id === 'a').day).toBe(r.moves[0].pick.day);
    expect(plan.find((s) => s.id === 'a').day).toBe(MON); // pure: the old plan stays for Undo
  });

  it('fits the rule of the line: a week that is behind gets the gap the line names', () => {
    const k = weekKurs({ doneMins: 120, planLeftMins: 300, goalMins: 900 });
    expect(k.state).toBe('behind');
    const r = aufholPlan({ ...base, gapMins: k.gap, plan: [], doneMins: 120 });
    expect(r.covered + r.gapLeft).toBe(k.gap);
  });
});
