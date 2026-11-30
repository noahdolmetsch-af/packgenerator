// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { planMissed, countsAs, movedPlan, countedPlan, addLetGo, cleanLetGo, letGoSummary } from '../src/lib/training/verpasst.js';

// Saturday 28.11.2026: Friday 27.11. had three sessions that were not done (invented data)
const FRI = '2026-11-27';
const SAT = '2026-11-28';
const missed = [
  { id: 'a1', day: FRI, kind: 'other', name: 'Kraft', mins: 45, zone: null },
  { id: 'a2', day: FRI, kind: 'bike', name: 'Intervalle', mins: 65, zone: 4 },
  { id: 'a3', day: FRI, kind: 'bike', name: 'Lange Runde', mins: 130, zone: 2 },
];
const base = { missed, plan: missed, today: SAT, nowMin: 10 * 60, goalMins: 900, doneMins: 500 };

describe('planMissed', () => {
  it('gives every session a day and time and never two hard ones on a day', () => {
    const r = planMissed({ ...base, busy: [{ day: '2026-11-29', time: '10:00', mins: 60, hard: true }] });
    expect(r.items.every((i) => i.pick && /^\d\d:\d\d$/.test(i.pick.time))).toBe(true);
    expect(r.missing).toBe(400);
    const hard = r.items.find((i) => i.s.id === 'a2').pick;
    expect(hard.day).not.toBe('2026-11-29'); // the team date there is hard
  });
  it('skips the days TrainingPeaks keeps free and takes no start in the past today', () => {
    const r = planMissed({ ...base, rest: [SAT], nowMin: 20 * 60 });
    for (const i of r.items) expect(i.pick.day).not.toBe(SAT);
  });
  it('goes to next week when this week holds the hours already', () => {
    const r = planMissed({ ...base, doneMins: 940 });
    for (const i of r.items) {
      expect(i.pick.next).toBe(true);
      expect(i.pick.day >= '2026-11-30').toBe(true);
      expect(i.reason).toBe('week');
    }
  });
  it('offers a shorter version of a hard or long session that only fits that way', () => {
    const r = planMissed({ ...base, missed: [missed[1]], plan: [missed[1]], doneMins: 890 });
    const i = r.items[0];
    expect(i.pick.next).toBe(true);
    expect(i.short.mins).toBeLessThan(65);
    expect(i.short.mins % 5).toBe(0);
    expect(i.short.next).toBe(false);
    // a light session is never shortened
    const k = planMissed({ ...base, missed: [missed[0]], plan: [missed[0]], doneMins: 920 });
    expect(k.items[0].short).toBe(null);
  });
  it('asks «does that count» when a later activity of the kind covers it, and does not place it for «all»', () => {
    const acts = [{ id: 'x1', day: SAT, kind: 'bike', type: 'Ride', name: 'Runde', movingS: 125 * 60 }];
    const r = planMissed({ ...base, acts });
    const lang = r.items.find((i) => i.s.id === 'a3');
    expect(lang.counts).toMatchObject({ id: 'x1', day: SAT, mins: 125 });
    expect(r.all.map((i) => i.s.id)).toEqual(expect.not.arrayContaining(['a3']));
    expect(r.items.find((i) => i.s.id === 'a2').counts).toBe(null); // one activity covers one session
  });
  it('never counts walking, too short activities or another kind', () => {
    expect(countsAs(missed, { acts: [{ id: 'w', day: SAT, kind: 'bike', type: 'Walk', movingS: 7200 }], plan: missed, today: SAT }).size).toBe(0);
    expect(countsAs(missed, { acts: [{ id: 's', day: SAT, kind: 'bike', type: 'Ride', movingS: 600 }], plan: missed, today: SAT }).size).toBe(0);
    expect(countsAs([missed[0]], { acts: [{ id: 'b', day: SAT, kind: 'bike', type: 'Ride', movingS: 3600 }], plan: [missed[0]], today: SAT }).size).toBe(0);
  });
  it('keeps hard sessions apart from each other', () => {
    const two = [{ id: 'h1', day: FRI, kind: 'bike', name: 'H1', mins: 60, zone: 4 }, { id: 'h2', day: FRI, kind: 'bike', name: 'H2', mins: 60, zone: 5 }];
    const r = planMissed({ ...base, missed: two, plan: two });
    expect(r.items[0].pick.day).not.toBe(r.items[1].pick.day);
  });
  it('avoids a rainy day for an outdoor session', () => {
    const one = [missed[2]];
    const dry = planMissed({ ...base, missed: one, plan: one });
    const wx = { [dry.items[0].pick.day]: 'rain' };
    const wet = planMissed({ ...base, missed: one, plan: one, wx });
    expect(wet.items[0].pick.day).not.toBe(dry.items[0].pick.day);
    expect(wet.items[0].dry).toBe(true);
  });
  it('has no pick when nothing fits', () => {
    const rest = Array.from({ length: 14 }, (_, i) => new Date(Date.UTC(2026, 10, 23 + i, 12)).toISOString().slice(0, 10));
    expect(planMissed({ ...base, rest }).items.every((i) => i.pick === null)).toBe(true);
  });
});

describe('plan changes and the let-go record', () => {
  it('moves with time and shortens, or counts with the activity day', () => {
    const p = movedPlan(missed, missed[1], { day: '2026-12-01', time: '18:00', mins: 45 });
    expect(p.find((x) => x.id === 'a2')).toMatchObject({ day: '2026-12-01', time: '18:00', mins: 45 });
    expect(movedPlan(missed, missed[1], { day: '2026-12-01' }).find((x) => x.id === 'a2').mins).toBe(65);
    expect(countedPlan(missed, missed[2], { day: SAT }).find((x) => x.id === 'a3')).toMatchObject({ day: SAT, done: true });
  });
  it('records the reason, cleans bad rows and sums the last six weeks', () => {
    let v = addLetGo(null, { day: '2026-11-20', reason: 'sick', kind: 'bike', mins: 60 });
    v = addLetGo(v, { day: '2026-11-25', reason: 'busy', kind: 'run', mins: 40 });
    v = addLetGo(v, { day: '2026-11-26', reason: 'bogus', kind: 'run', mins: 40 });
    expect(cleanLetGo(v).items).toHaveLength(2);
    expect(letGoSummary(v, SAT)).toEqual({ n: 2, by: { sick: 1, busy: 1, nolust: 0, other: 0 } });
    expect(letGoSummary(v, '2027-03-01')).toBe(null);
  });
});
