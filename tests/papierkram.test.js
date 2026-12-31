// Bereich: Rennen
// Papierkram nach Dringlichkeit (Noah «b» 31.12.2026): die offenen Papiere in Jetzt dran, Bald und Später.
import { describe, it, expect } from 'vitest';
import { paperGroups } from '../src/lib/race/prep-lib.js';

const rows = [
  { id: 'a', text: 'Signup', due: '2026-12-20' },
  { id: 'b', text: 'Fee', due: '2026-12-31' },
  { id: 'c', text: 'Tracker', due: '2027-01-03' },
  { id: 'd', text: 'Insurance', due: '2027-01-07' },
  { id: 'e', text: 'Doctor', due: '2027-01-08' },
  { id: 'f', text: 'No date' },
  { id: 'g', text: 'Licence', due: '2026-12-01', done: true },
];

describe('paperGroups', () => {
  const g = paperGroups(rows, { start: '2027-02-01', today: '2026-12-31' });
  it('puts the open papers into three groups by their day', () => {
    expect(g.now.map((r) => r.id)).toEqual(['a', 'b']);
    expect(g.soon.map((r) => r.id)).toEqual(['c', 'd']);
    expect(g.later.map((r) => r.id)).toEqual(['e', 'f']);
  });
  it('keeps the done ones apart and counts the overdue ones', () => {
    expect(g.done.map((r) => r.id)).toEqual(['g']);
    expect(g.total).toBe(7);
    expect(g.overdue).toBe(1);
  });
  it('counts days from today', () => {
    expect(g.now[0].days).toBe(-11);
    expect(g.soon[1].days).toBe(7);
  });
  it('counts a day before the race was put into the app from today, not as overdue', () => {
    const late = paperGroups([{ id: 'x', text: 'Signup', daysBefore: 60 }], { start: '2027-01-08', since: '2026-12-14', today: '2026-12-31' });
    expect(late.now[0]).toMatchObject({ shifted: true, due: '2026-12-31', days: 0 });
    expect(late.overdue).toBe(0);
  });
  it('uses the start minus the days before when there is no own date', () => {
    const r = paperGroups([{ id: 'x', text: 'Hotels', daysBefore: 15 }], { start: '2027-01-20', today: '2026-12-31' });
    expect(r.soon[0].due).toBe('2027-01-05');
    expect(r.later).toEqual([]);
  });
});
