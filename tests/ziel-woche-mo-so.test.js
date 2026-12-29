// Bereich: Training, Woche und Challenge
// «Wochenziele zählen Montag bis Sonntag» (Noah «1a» 28.12.2026): a goal of 7 days is the calendar week, like hours and units; other windows still roll back from today.
import { describe, it, expect } from 'vitest';
import { seedActs, normAct, actState, rings } from '../src/lib/flow.js';

const MON = '2026-10-12'; // Monday
const tennis = (days = 7, count = 1) => normAct({ id: 'tennis', name: 'Tennis', ring: 'move', goals: [{ id: 'g', count, days }] });
const tick = (day, actId = 'tennis') => ({ id: `${actId}${day}`, actId, day, n: 1 });

describe('a goal of 7 days is the week Monday to Sunday', () => {
  it('on Monday nothing of last week counts, even yesterday', () => {
    const st = actState(tennis(), [tick('2026-10-11')], MON); // Sunday of the week before
    expect(st.goals[0].done).toBe(0);
    expect(st.met).toBe(false);
  });
  it('a tick of Monday counts on Monday and on Sunday, not in the next week', () => {
    const log = [tick(MON)];
    expect(actState(tennis(), log, MON).met).toBe(true);
    expect(actState(tennis(), log, '2026-10-18').met).toBe(true);
    expect(actState(tennis(), log, '2026-10-19').met).toBe(false);
  });
  it('the goal stops being met on the next Monday: dueIn counts the days to it', () => {
    const st = actState(tennis(), [tick('2026-10-14')], '2026-10-14'); // Wednesday
    expect(st.met).toBe(true);
    expect(st.goals[0].dueIn).toBe(5); // Thursday 15th … Monday 19th
  });
  it('other windows roll as before (10 days back from today)', () => {
    const st = actState(tennis(10), [tick('2026-10-04')], MON);
    expect(st.goals[0].done).toBe(1); // 8 days back, inside 10 days
  });
});

describe('the rings follow the week', () => {
  it('the mind ring counts the days of this week with an entry, out of 7', () => {
    const acts = seedActs().map(normAct);
    const mind = acts.find((a) => a.ring === 'mind');
    const states = acts.map((a) => actState(a, [], MON));
    const log = [tick('2026-10-11', mind.id), tick(MON, mind.id)];
    const r = rings(states, log, MON);
    expect(r.mind.n).toBe(1); // Sunday of the week before does not count
    expect(r.mind.of).toBe(7);
  });
});
