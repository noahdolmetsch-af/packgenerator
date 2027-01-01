// Bereich: Tests, Regeln und Doku
// «Silvester-Wächter» (Noah «alles umsetzen» 01.01.2027, Idee aus dem Jahreswechsel: acht Tests rechneten am 1. Januar ins Vorjahr, PR 2832; «Winter seit Invalid Date»
// am 2. Januar 2027, PR 2222): the shared date helpers are run at every edge of the calendar and must give whole dates, a Monday to Sunday week and a round trip.
// It runs with every unit run (so in every PR and in the night), with the clock set by vi.setSystemTime. No data.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { localDay } from '../src/lib/localday.js';
import { weekOf, weekdayOf, weekPlan } from '../src/lib/flowweek.js';
import { mondayOf, shiftDay } from '../src/lib/training.js';
import { addDays, normAct, activeGoals, halfEnds, halfSince, restsUntil, flowStates } from '../src/lib/flow.js';
import { rangeOf, MODES } from '../src/lib/flow/zeitraum.js';

// New Year's Eve and day, the first week of 2027 (week 53 of 2026), leap day 2028, the two clock changes, the end of the year
const EDGES = ['2026-12-31', '2027-01-01', '2027-01-03', '2027-01-04', '2027-02-28', '2027-03-01', '2027-03-28', '2027-10-31', '2027-12-31', '2028-01-01', '2028-02-28', '2028-02-29', '2028-03-01', '2028-12-31'];
const WHOLE = /^\d{4}-\d{2}-\d{2}$/;
const valid = (d) => WHOLE.test(d) && !Number.isNaN(Date.parse(`${d}T12:00:00Z`)) && new Date(`${d}T12:00:00Z`).toISOString().slice(0, 10) === d;
const at = (day, h, m) => {
  const [y, mo, d] = day.split('-').map(Number);
  return new Date(y, mo - 1, d, h, m);
};

afterEach(() => vi.useRealTimers());

describe('the calendar edges', () => {
  it.each(EDGES)('localDay is the device day just after midnight and just before the next one (%s)', (day) => {
    vi.useFakeTimers();
    vi.setSystemTime(at(day, 0, 1));
    expect(localDay()).toBe(day);
    vi.setSystemTime(at(day, 23, 59));
    expect(localDay()).toBe(day);
  });

  it.each(EDGES)('the week of %s is Monday to Sunday, seven whole days, and holds the day', (day) => {
    const w = weekOf(day);
    expect(w).toHaveLength(7);
    expect(w.every(valid)).toBe(true);
    expect(weekdayOf(w[0])).toBe(1);
    expect(weekdayOf(w[6])).toBe(7);
    expect(w).toContain(day);
    expect(mondayOf(day)).toBe(w[0]);
    w.slice(1).forEach((d, i) => expect(addDays(w[i], 1)).toBe(d));
  });

  it.each(EDGES)('shifting %s by a day, a week, a month and a year is whole and comes back', (day) => {
    for (const n of [1, 7, 30, 365, -1, -7, -30, -365]) {
      const there = addDays(day, n);
      expect(valid(there), `${day} + ${n}`).toBe(true);
      expect(addDays(there, -n)).toBe(day);
      expect(shiftDay(day, n)).toBe(there);
    }
  });

  it.each(EDGES)('every period of Auswerten gives a whole range from ≤ to on %s', (day) => {
    for (const mode of MODES.filter((m) => m !== 'custom')) {
      for (const back of [0, 1, 2, 13]) {
        const r = rangeOf({ mode, back }, day);
        expect(valid(r.from) && valid(r.to), `${mode} back ${back}`).toBe(true);
        expect(r.from <= r.to, `${mode} back ${back}: ${r.from} ≤ ${r.to}`).toBe(true);
        expect(r.to <= day).toBe(true);
      }
    }
  });

  it.each(EDGES)('a sport with a season says whole dates on %s (no «Invalid Date»)', (day) => {
    const act = normAct({ id: 'ski', name: 'Ski', icon: 'ski', ring: 'move', goals: [{ id: 'g', count: 2, days: 7 }], season: { summer: [4, 5, 6, 7, 8, 9], winter: [] } });
    for (const d of [halfEnds(act, day), halfSince(act, day), restsUntil(act, day)]) expect(d === null || valid(d), String(d)).toBe(true);
    expect(Array.isArray(activeGoals(act, day))).toBe(true);
  });

  it.each(EDGES)('the week plan of %s has seven days, Monday first, and no past day after today', (day) => {
    const acts = [normAct({ id: 'gym', name: 'Gym', icon: 'gym', ring: 'move', goals: [{ id: 'g', count: 2, days: 7 }] })];
    const w = weekPlan({ acts, states: flowStates(acts, [], day), log: [], today: day }).days;
    expect(w).toHaveLength(7);
    expect(weekdayOf(w[0].day)).toBe(1);
    expect(w.filter((d) => d.today)).toHaveLength(1);
    expect(w.every((d) => d.past === d.day < day)).toBe(true);
  });
});
