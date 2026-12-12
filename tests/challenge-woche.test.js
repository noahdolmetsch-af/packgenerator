// Bereich: Training, Woche und Challenge
// «Frühaufsteher» und «Zone-2-Woche» (Noah «15» «13» 09.12.2026): invented trainings, one hand count.
import { describe, it, expect } from 'vitest';
import { wocheOf, newWoche, earlyUnits, weekStand, stand } from '../src/lib/challenges/woche.js';

const MONDAY = '2026-12-07';
const BOUNDS = [114, 133, 152, 171]; // Z2 is 114 to 132, Z4 is 152 to 170
const at = (day, hhmm) => `${day}T${hhmm}:00+01:00`; // winter time in Zurich
const unit = (day, hhmm) => ({ day, at: hhmm ? at(day, hhmm) : `${day}T12:00:00.000Z`, id: `${day}${hhmm}` });
const act = (day, hist) => ({ id: `a${day}`, day, hist });

describe('Frühaufsteher', () => {
  const sessions = [unit('2026-12-07', '06:30'), unit('2026-12-08', '07:59'), unit('2026-12-09', '08:00'), unit('2026-12-10', '06:00'), unit('2026-12-11', null), unit('2026-12-14', '06:00')];
  it('counts the trainings of the week that began before 8, not 8:00 itself, not one without a time, not another week', () => {
    expect(earlyUnits(sessions, MONDAY).map((u) => u.day)).toEqual(['2026-12-07', '2026-12-08', '2026-12-10']);
  });
  it('is reached at the goal', () => {
    const c = newWoche({ kind: 'early', goal: 3, today: MONDAY });
    expect(weekStand(c, { sessions }, MONDAY)).toEqual({ have: 3, goal: 3, reached: true });
    expect(weekStand({ ...c, goal: 5 }, { sessions }, MONDAY)).toMatchObject({ have: 3, reached: false });
  });
});

describe('Zone-2-Woche', () => {
  const c = newWoche({ kind: 'zone2', goal: 60, today: MONDAY });
  it('counts the minutes in zone 2 of the week', () => {
    const acts = [act('2026-12-07', { 120: 2400 }), act('2026-12-09', { 120: 1500 }), act('2026-12-15', { 120: 6000 })];
    expect(weekStand(c, { acts, bounds: BOUNDS }, MONDAY)).toMatchObject({ have: 65, hard: 0, reached: true, blocked: false });
  });
  it('does not count the week when the hard minutes are over the limit, and says so', () => {
    const acts = [act('2026-12-07', { 120: 3600, 160: 1500 })]; // 60 min easy, 25 min hard (limit 20)
    expect(weekStand(c, { acts, bounds: BOUNDS }, MONDAY)).toMatchObject({ have: 60, hard: 25, reached: false, blocked: true });
  });
  it('adds nothing for a training without a pulse curve', () => {
    expect(weekStand(c, { acts: [act('2026-12-07', null)], bounds: BOUNDS }, MONDAY)).toMatchObject({ have: 0, reached: false });
  });
});

describe('stand and storage', () => {
  it('counts the weeks reached since the start', () => {
    const c = newWoche({ kind: 'early', goal: 1, today: '2026-11-23' });
    const src = (monday) => ({ sessions: monday === '2026-11-30' || monday === '2026-12-07' ? [unit(monday, '06:00')] : [] });
    const s = stand(c, src, '2026-12-09');
    expect(s.now.reached).toBe(true);
    expect(s.weeks).toBe(2);
    expect(s.of).toBe(3);
  });
  it('makes stored rows safe', () => {
    expect(wocheOf([{ id: 'x', kind: 'early', goal: 99, from: '2026-12-01' }, { id: 'y', kind: 'nope', from: '2026-12-01' }, null])).toEqual([{ id: 'x', kind: 'early', goal: 14, from: '2026-12-01', stopped: false }]);
    expect(newWoche({ kind: 'zone2', today: MONDAY })).toMatchObject({ goal: 120, hardMax: 20 });
  });
});
