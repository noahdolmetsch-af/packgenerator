// Bereich: Training, Woche und Challenge
// «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «1a 2b 3b 4a 5»): fitWeek (Woche voll: sagen und nennen, was weichen könnte),
// dueActs (Vorschläge aus allen Aktivitäten, die in Aktiv abgehakt werden) und sessionOf (Einheit mit Sportart im Trainingsplan). Fiktive Daten, Kalendertage.
import { describe, it, expect } from 'vitest';
import { fitWeek, dueActs, sessionOf, OVER_MARGIN } from '../src/lib/training/einplanen.js';
import { normAct, addDays } from '../src/lib/flow.js';

const TODAY = '2026-12-09'; // Wednesday
const MONDAY = '2026-12-07';
const tick = (actId, day) => ({ id: `${actId}-${day}`, actId, day, n: 1 });
const ticks = (actId, days) => days.map((d) => tick(actId, d));
const back = (n) => addDays(TODAY, -n);

describe('fitWeek: when the week is full', () => {
  it('fits while the week stays under the plan plus the margin', () => {
    expect(fitWeek({ plannedMins: 800, goalMins: 900, addMins: 60 })).toEqual({ full: false });
    expect(fitWeek({ plannedMins: 800, goalMins: 900, addMins: 60 + OVER_MARGIN - 1 }).full).toBe(false);
  });
  it('never full without a weekly plan', () => {
    expect(fitWeek({ plannedMins: 5000, goalMins: null, addMins: 600 })).toEqual({ full: false });
  });
  it('full: says how much over and names the smallest open session that is enough', () => {
    const open = [
      { id: 'a', title: 'Long ride', day: '2026-12-12', mins: 180 },
      { id: 'b', title: 'Gym', day: '2026-12-10', mins: 60 },
      { id: 'c', title: 'Easy run', day: '2026-12-11', mins: 40 },
    ];
    const r = fitWeek({ plannedMins: 900, goalMins: 900, addMins: 50, open });
    expect(r.full).toBe(true);
    expect(r.over).toBe(50);
    expect(r.yield.map((x) => x.id)).toEqual(['b']); // 60 ≥ 50, smaller than the 180
  });
  it('full: when no single session is enough, the longest two give way together', () => {
    const open = [
      { id: 'a', title: 'A', day: '2026-12-12', mins: 50 },
      { id: 'b', title: 'B', day: '2026-12-10', mins: 40 },
      { id: 'c', title: 'C', day: '2026-12-11', mins: 20 },
    ];
    const r = fitWeek({ plannedMins: 900, goalMins: 900, addMins: 80, open });
    expect(r.yield.map((x) => x.id)).toEqual(['a', 'b']);
  });
  it('full with nothing open: says so, names nothing', () => {
    const r = fitWeek({ plannedMins: 900, goalMins: 900, addMins: 60, open: [] });
    expect(r).toEqual({ full: true, over: 60, goal: 900, yield: [] });
  });
});

describe('dueActs: suggestions from every activity you tick', () => {
  const yoga = normAct({ id: 'yoga', name: 'Yoga', ring: 'move' });
  const gym = normAct({ id: 'gym', name: 'Gym', ring: 'move' });
  // yoga every 4 days, last tick 24 days ago; gym every 2 days, last tick yesterday
  const log = [...ticks('yoga', [back(48), back(44), back(40), back(36), back(32), back(28), back(24)]), ...ticks('gym', [back(7), back(5), back(3), back(1)])];
  const base = { acts: [yoga, gym], log, sessions: [], monday: MONDAY, today: TODAY, nameOf: (id) => (id === 'yoga' ? 'Yoga' : 'Gym') };

  it('suggests an activity whose last tick is as old as your own usual gap or older', () => {
    const r = dueActs(base);
    expect(r.map((x) => x.actId)).toContain('yoga');
    const y = r.find((x) => x.actId === 'yoga');
    expect(y).toMatchObject({ name: 'Yoga', since: 24, every: 4 });
    expect(y.mins).toBe(60); // Noah's standard for yoga
  });
  it('leaves out an activity that is not due yet (gym was ticked yesterday, usual gap 2 days)', () => {
    expect(dueActs(base).map((x) => x.actId)).not.toContain('gym');
  });
  it('leaves out an activity that is ticked in the shown week or planned there', () => {
    const ticked = dueActs({ ...base, log: [...log, tick('yoga', MONDAY)] });
    expect(ticked.map((x) => x.actId)).not.toContain('yoga');
    const planned = dueActs({ ...base, sessions: [{ id: 's1', day: '2026-12-11', kind: 'other', mins: 60, sport: 'yoga' }] });
    expect(planned.map((x) => x.actId)).not.toContain('yoga');
  });
  it('needs a few ticks: an activity ticked twice is no habit yet; a paused one never comes', () => {
    const few = dueActs({ ...base, log: ticks('yoga', [back(30), back(26)]) });
    expect(few).toEqual([]);
    const paused = dueActs({ ...base, acts: [{ ...yoga, paused: true }, gym] });
    expect(paused.map((x) => x.actId)).not.toContain('yoga');
  });
  it('most overdue first', () => {
    const swim = normAct({ id: 'swim', name: 'Swimming', ring: 'move' });
    const more = [...log, ...ticks('swim', [back(60), back(50), back(40), back(30), back(20)])]; // every 10 days, last 20 days ago → 2x
    const r = dueActs({ ...base, acts: [yoga, gym, swim], log: more, nameOf: (id) => id });
    expect(r.map((x) => x.actId)).toEqual(['yoga', 'swim']); // yoga 24/4 = 6x, swim 20/10 = 2x
  });
  it('a coming week counts the gap from its own Monday', () => {
    const next = shiftMonday(MONDAY);
    const r = dueActs({ ...base, monday: next });
    expect(r.find((x) => x.actId === 'yoga').since).toBe(29); // from the last tick (15.11.) to next Monday (14.12.)
  });
});

function shiftMonday(m) {
  return addDays(m, 7);
}

describe('sessionOf', () => {
  it('makes a session of your own sport, ticked by its entries in Aktiv', () => {
    const s = sessionOf({ actId: 'yoga', name: 'Yoga', mins: 60, day: '2026-12-11', time: '07:00' });
    expect(s).toMatchObject({ day: '2026-12-11', kind: 'other', name: 'Yoga', mins: 60, sport: 'yoga', time: '07:00' });
  });
  it('without a time the session stays at the end of its day', () => {
    expect(sessionOf({ actId: 'yoga', name: 'Yoga', mins: 60, day: '2026-12-11' }).time).toBeUndefined();
  });
});
