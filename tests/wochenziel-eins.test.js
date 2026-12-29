// Bereich: Training, Woche und Challenge
// «Ein Ziel pro Sportart» (Noah «2a» 28.12.2026): the goal «n× in 7 days» of a sport and its goal of the week keep one number.
import { describe, it, expect } from 'vitest';
import { weeklyGoalOf, actsToAlign, weekGoalsFromAct } from '../src/lib/flow/wochenziel-eins.js';

const act = (id, goals, extra = {}) => ({ id, name: id, goals, ...extra });
const week = (actId, of) => ({ id: `act:${actId}`, kind: 'act', actId, of });

describe('weeklyGoalOf: which sport is tied', () => {
  it('exactly one goal of 7 days, no season', () => {
    expect(weeklyGoalOf(act('tennis', [{ id: 'g', count: 1, days: 7 }]))?.count).toBe(1);
  });
  it('not a daily goal, not two goals, not a season, not a resting goal', () => {
    expect(weeklyGoalOf(act('a', [{ id: 'g', count: 1, days: 1 }]))).toBe(null);
    expect(weeklyGoalOf(act('a', [{ id: 'g', count: 1, days: 7 }, { id: 'h', count: 1, days: 7 }]))).toBe(null);
    expect(weeklyGoalOf(act('a', [{ id: 'g', count: 1, days: 7 }], { season: { winter: [] } }))).toBe(null);
    expect(weeklyGoalOf(act('a', [{ id: 'g', count: 0, days: 7 }]))).toBe(null);
    expect(weeklyGoalOf(null)).toBe(null);
  });
});

describe('actsToAlign: the goal of the week wins at the start', () => {
  const acts = [act('tennis', [{ id: 'g', count: 1, days: 7 }]), act('gym', [{ id: 'g', count: 2, days: 7 }]), act('yoga', [{ id: 'g', count: 3, days: 10 }])];
  it('Tennis 1× against the goal of the week 2×: the sport becomes 2×', () => {
    const list = actsToAlign(acts, [week('tennis', 2), week('gym', 2), week('yoga', 2), { id: 'km', kind: 'km', of: 150 }]);
    expect(list.map((x) => [x.act.id, x.act.goals[0].count])).toEqual([['tennis', 2]]);
  });
  it('a sport of another window or without a goal of the week stays', () => {
    expect(actsToAlign(acts, [week('yoga', 2)])).toEqual([]);
    expect(actsToAlign(acts, [])).toEqual([]);
  });
});

describe('weekGoalsFromAct: the sport was changed, the goal of the week follows', () => {
  it('takes the new number', () => {
    const list = [week('tennis', 2), week('gym', 2)];
    const next = weekGoalsFromAct(list, act('tennis', [{ id: 'g', count: 3, days: 7 }]));
    expect(next.map((w) => w.of)).toEqual([3, 2]);
    expect(list.map((w) => w.of)).toEqual([2, 2]); // the old list is not touched
  });
  it('the same list when nothing differs or the sport has none', () => {
    const list = [week('tennis', 2)];
    expect(weekGoalsFromAct(list, act('tennis', [{ id: 'g', count: 2, days: 7 }]))).toBe(list);
    expect(weekGoalsFromAct(list, act('gym', [{ id: 'g', count: 5, days: 7 }]))).toBe(list);
  });
});
