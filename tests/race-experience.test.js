// Bereich: Rennen
// «Erfahrungen zurück in den Rennatlas» (Noah 02.12.2026 «1b dann c»): what you lived at a race you rode comes back to its row of the race list.
import { describe, it, expect } from 'vitest';
import { experienceOf, rodeYears, SHOW_LEARNS } from '../src/lib/race/experience-lib.js';

const TODAY = '2026-12-03';
const TRIPS = [
  { id: 'a', title: 'Jura Nonstop 2024', startDate: '2024-05-10', days: 3, route: { km: 350.4 } },
  { id: 'b', title: 'Jura Nonstop 2026', startDate: '2026-05-08', days: 2 },
  { id: 'c', title: 'Jura Nonstop 2027', startDate: '2027-05-07', days: 3 },
  { id: 'd', title: 'Jura Nonstop 2025', startDate: '2025-05-09', days: 3, skipped: true },
  { id: 'e', title: 'Anderes Rennen', startDate: '2026-04-01', days: 1 },
  { id: 'f', title: 'Jura Nonstop Training', startDate: '2026-03-01', days: 1 },
];
const RACES = { a: {}, b: { yearNote: ' Regen am zweiten Tag ', route: { km: 201.2 } }, c: {}, d: {}, e: {} };
const LEARN = [
  { id: 1, rule: 'Regenjacke oben im Rahmen', action: 'Beim Packen prüfen', tripId: 'b' },
  { id: 2, rule: 'Mehr Riegel', tripId: 'a' },
  { id: 3, rule: '', tripId: 'b' },
  { id: 4, rule: 'Gehört zu einem anderen Rennen', tripId: 'e' },
];
const row = (name) => ({ name, date: '2027-05-07' });
const go = (name) => experienceOf(row(name), { trips: TRIPS, races: RACES, learnings: LEARN, today: TODAY });

describe('experienceOf', () => {
  it('finds the years you rode, newest first, and leaves out the coming edition, skipped trips and other races', () => {
    expect(go('Jura Nonstop 2027').map((e) => e.year)).toEqual(['2026', '2024']);
  });
  it('gives days, km (rounded) and the note of the year', () => {
    const [b, a] = go('Jura Nonstop');
    expect(b).toMatchObject({ id: 'b', days: 2, km: 201, note: 'Regen am zweiten Tag' });
    expect(a).toMatchObject({ id: 'a', days: 3, km: 350, note: '' });
  });
  it('gives the learnings of that race only, without empty ones', () => {
    const [b, a] = go('Jura Nonstop');
    expect(b.learns).toEqual([{ id: 1, rule: 'Regenjacke oben im Rahmen', action: 'Beim Packen prüfen' }]);
    expect(a.learns.map((l) => l.rule)).toEqual(['Mehr Riegel']);
  });
  it('shows three learnings and counts the rest', () => {
    const many = Array.from({ length: 5 }, (_, i) => ({ id: 10 + i, rule: `Regel ${i}`, tripId: 'b' }));
    const [b] = experienceOf(row('Jura Nonstop'), { trips: TRIPS, races: RACES, learnings: many, today: TODAY });
    expect(SHOW_LEARNS).toBe(3);
    expect(b.learns).toHaveLength(3);
    expect(b.more).toBe(2);
  });
  it('is empty for a race you never rode, a trip that is not a race and a race still running', () => {
    expect(go('Nie gefahren')).toEqual([]);
    expect(go('Jura Nonstop Training')).toEqual([]);
    expect(experienceOf(row('Jura Nonstop'), { trips: TRIPS, races: RACES, today: '2026-05-09' }).map((e) => e.id)).toEqual(['a']);
    expect(experienceOf({ name: '' }, { trips: TRIPS, races: RACES, today: TODAY })).toEqual([]);
    expect(experienceOf(row('Jura'))).toEqual([]);
  });
  it('names the years of the list line', () => {
    expect(rodeYears(go('Jura Nonstop'))).toBe('2024, 2026');
    expect(rodeYears([])).toBe('');
  });
});
