// Bereich: Training, Woche und Challenge
// «Wochenlast-Sprung» (Noah 09.12.2026 «Analysen 1 2 3 7»): the weeks whose load is clearly above the mean of the 4 weeks before.
import { describe, it, expect } from 'vitest';
import { shiftDay, mondayOf } from '../src/lib/training.js';
import { weekLoads, loadJumps, JUMP_FACTOR, JUMP_MIN } from '../src/lib/training/week/weeks.js';

const TODAY = '2026-10-14'; // a Wednesday
const MON = mondayOf(TODAY);
const act = (id, day, effort) => ({ id, day, km: 40, hm: 500, movingS: 3600, hrAvg: 130, wNorm: null, effort });
/** Efforts per week, oldest first, ending with the week before this one; this week gets one small activity. */
const weeksOf = (efforts) => {
  const acts = efforts.map((e, i) => (e == null ? null : act(`w${i}`, shiftDay(MON, -7 * (efforts.length - i) + 1), e))).filter(Boolean); // null = a week without activity
  acts.push(act('now', TODAY, 20));
  return weekLoads(acts, TODAY);
};

describe('loadJumps', () => {
  it('names a week at least 30 % and 50 above the mean of the 4 weeks before (hand count: 100, 100, 100, 100 → 160 = +60 %)', () => {
    const j = loadJumps(weeksOf([100, 100, 100, 100, 160]));
    expect(j).toHaveLength(1);
    expect(j[0]).toMatchObject({ load: 160, prev: 100, pct: 60 });
  });
  it('says nothing under 30 % or under 50 points above (hand count: 100 → 125 = +25 %; 20 → 40 = +100 % but only +20)', () => {
    expect(loadJumps(weeksOf([100, 100, 100, 100, 125]))).toEqual([]);
    expect(loadJumps(weeksOf([20, 20, 20, 20, 40]))).toEqual([]);
    expect(JUMP_FACTOR).toBe(1.3);
    expect(JUMP_MIN).toBe(50);
  });
  it('needs 3 of the 4 weeks before with activities, and never counts the running week', () => {
    const acts = [act('a', shiftDay(MON, -7), 300), act('b', TODAY, 400)]; // one full week, a huge running week
    expect(loadJumps(weekLoads(acts, TODAY))).toEqual([]);
    // KW 37..41: 100, none, 100, 100, 200 → before KW 41: 100, 0, 100, 100 (3 of 4 with activities), mean 75, 200 is +167 %
    const j = loadJumps(weeksOf([100, null, 100, 100, 200]));
    expect(j.at(-1)).toMatchObject({ kw: 41, load: 200, prev: 75, pct: 167 });
    // KW 37..41: 100, none, none, 100, 200 → only 2 of the 4 weeks before KW 41 have activities
    expect(loadJumps(weeksOf([100, null, null, 100, 200])).some((x) => x.kw === 41)).toBe(false);
  });
});
