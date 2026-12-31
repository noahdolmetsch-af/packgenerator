// Bereich: Unterwegs und Karte
import { describe, it, expect } from 'vitest';
import { easterOf, holidaysOf, restDayOf, restDaysOf, reserveOf, RESERVE } from '../src/lib/orte/versorgung-ruhetag.js';

describe('Sonntag und Feiertag', () => {
  it('knows Easter', () => {
    expect(easterOf(2027)).toEqual([3, 28]);
    expect(easterOf(2026)).toEqual([4, 5]);
    expect(easterOf(2025)).toEqual([4, 20]);
  });
  it('lists the national holidays of a country, none for an unknown one', () => {
    const ch = holidaysOf('CH', 2027);
    expect(ch.has('2027-03-26')).toBe(true); // Karfreitag
    expect(ch.has('2027-03-29')).toBe(true); // Ostermontag
    expect(ch.has('2027-05-06')).toBe(true); // Auffahrt
    expect(ch.has('2027-05-17')).toBe(true); // Pfingstmontag
    expect(ch.has('2027-08-01')).toBe(true);
    expect(holidaysOf('DE', 2027).has('2027-08-01')).toBe(false);
    expect(holidaysOf('XX', 2027).size).toBe(0);
  });
  it('a holiday wins over a Sunday, a Sunday is a rest day, a plain day is none', () => {
    expect(restDayOf('2027-03-28', 'CH')).toBe('sunday'); // Ostersonntag is no listed holiday, but a Sunday
    expect(restDayOf('2027-03-29', 'CH')).toBe('holiday');
    expect(restDayOf('2027-01-01', 'CH')).toBe('holiday');
    expect(restDayOf('2027-01-03', 'CH')).toBe('sunday');
    expect(restDayOf('2027-01-04', 'CH')).toBe(null);
    expect(restDayOf('kaputt', 'CH')).toBe(null);
  });
  it('finds the rest days of a tour in the country of the start', () => {
    const trip = { startDate: '2027-01-02', days: 3, route: { start: { lat: 47.37, lon: 8.54 } } };
    const r = restDaysOf(trip);
    expect(r.code).toBe('CH');
    expect(r.days).toEqual([{ day: '2027-01-03', kind: 'sunday' }]);
    expect(r.shops).toMatch(/closed/i);
    expect(restDaysOf({ ...trip, startDate: '2027-01-04', days: 1 })).toBe(null);
    expect(restDaysOf({ startDate: '2027-01-03', route: {} })).toBe(null);
    expect(restDaysOf({ route: { start: { lat: 47.37, lon: 8.54 } } })).toBe(null);
  });
  it('reserve is a quarter of the plan, food in steps of 5 g', () => {
    expect(RESERVE).toBe(0.25);
    expect(reserveOf({ carbs: 400, waterL: 6.2 })).toEqual({ carbs: 100, waterL: 1.6 });
    expect(reserveOf({ carbs: 130, waterL: 2 })).toEqual({ carbs: 35, waterL: 0.5 });
    expect(reserveOf(null)).toEqual({ carbs: 0, waterL: 0 });
  });
});
