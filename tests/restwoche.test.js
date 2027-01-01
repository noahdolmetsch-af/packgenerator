// Bereich: Training, Woche und Challenge
// «Rest der Woche verteilen» (Noah «alles umsetzen» 01.01.2027, Impeccable Aktiv): from Thursday the open goals of the week can be planned on the days that are left.
// Fictional data; Friday 16 Oct 2026 is «today».
import { describe, it, expect } from 'vitest';
import { normAct, flowStates } from '../src/lib/flow.js';
import { restOfWeek, withRest, FROM_WD, MIN_OPEN } from '../src/lib/flow/restwoche.js';

const FRI = '2026-10-16';
const THU = '2026-10-15';
const TUE = '2026-10-13';
const acts = [
  normAct({ id: 'gym', name: 'Gym', icon: 'gym', ring: 'move', goals: [{ id: 'g', count: 2, days: 7 }], order: 0 }),
  normAct({ id: 'yoga', name: 'Yoga', icon: 'yoga', ring: 'move', goals: [{ id: 'g', count: 2, days: 7 }], order: 1 }),
  normAct({ id: 'med', name: 'Meditation', icon: 'lotus', ring: 'mind', goals: [{ id: 'g', count: 1, days: 1 }], order: 2 }),
];
const ctx = (today, log = []) => ({ acts, states: flowStates(acts, log, today), log, today });

describe('restOfWeek', () => {
  it('stays empty before Thursday', () => {
    expect(FROM_WD).toBe(4);
    expect(restOfWeek(ctx(TUE)).items).toEqual([]);
  });

  it('offers the open goals on the days left, never the daily one, at most two a day', () => {
    const r = restOfWeek(ctx(FRI));
    expect(r.days).toBe(3); // Friday, Saturday, Sunday
    expect(r.items.length).toBeGreaterThanOrEqual(MIN_OPEN);
    expect(r.items.every((i) => i.actId !== 'med')).toBe(true);
    expect(r.items.every((i) => i.day >= FRI && i.day <= '2026-10-18')).toBe(true);
    const perDay = {};
    r.items.forEach((i) => (perDay[i.day] = (perDay[i.day] ?? 0) + 1));
    expect(Math.max(...Object.values(perDay))).toBeLessThanOrEqual(2);
    // 2× gym + 2× yoga are open, and each act lands on a day once
    expect(r.items.filter((i) => i.actId === 'gym')).toHaveLength(2);
    expect(r.items.filter((i) => i.actId === 'yoga')).toHaveLength(2);
  });

  it('counts what is done and what is planned already', () => {
    const log = [{ actId: 'gym', day: '2026-10-12', n: 1, min: 40 }];
    const r = restOfWeek({ ...ctx(THU, log), plans: [{ day: '2026-10-17', actId: 'yoga' }] });
    expect(r.items.filter((i) => i.actId === 'gym')).toHaveLength(1); // one of two done
    expect(r.items.filter((i) => i.actId === 'yoga')).toHaveLength(1); // one planned, one left
    expect(r.items.some((i) => i.day === '2026-10-17' && i.actId === 'yoga')).toBe(false); // not planned twice
  });

  it('keeps quiet when fewer than two units are open', () => {
    const log = [
      { actId: 'gym', day: '2026-10-12', n: 1, min: 40 },
      { actId: 'gym', day: '2026-10-14', n: 1, min: 40 },
      { actId: 'yoga', day: '2026-10-13', n: 1, min: 30 },
    ];
    expect(restOfWeek(ctx(FRI, log)).items).toEqual([]); // only one yoga left
  });
});

describe('withRest', () => {
  it('adds the items once and keeps the plans it has', () => {
    const have = [{ day: '2026-10-17', actId: 'yoga' }];
    const out = withRest(have, [{ day: '2026-10-17', actId: 'yoga' }, { day: FRI, actId: 'gym' }], FRI);
    expect(out).toEqual([{ day: '2026-10-17', actId: 'yoga' }, { day: FRI, actId: 'gym' }]);
  });
});
