// Bereich: Heute
import { describe, it, expect } from 'vitest';
import { dayNum, dayText, shiftDays, weekdayOf } from '../src/lib/daymath.js';
import { addDays, daysBetween } from '../src/lib/flow.js';
import { shiftDay } from '../src/lib/training.js';
import { zurichAt } from '../src/lib/flow/fitbittraining.js';

// the old formulas, copied as they were before the days were remembered (Tempo 29.11.2026)
const oldAdd = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const oldShift = (day, n) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const oldDow = (day) => new Date(`${day}T00:00:00Z`).getUTCDay();
const days = ['2024-02-28', '2024-02-29', '2026-03-01', '2026-10-25', '2026-12-31', '2027-01-01', '2000-02-29', '1999-12-31', '1970-01-01', '1969-12-31'];

describe('daymath: same answers as the old date arithmetic', () => {
  it('shiftDays, addDays and shiftDay equal the old formulas for many days and steps', () => {
    for (const d of days) {
      for (const n of [-400, -90, -31, -7, -1, 0, 1, 6, 7, 30, 365, 800]) {
        expect(shiftDays(d, n)).toBe(oldAdd(d, n));
        expect(addDays(d, n)).toBe(oldAdd(d, n));
        expect(shiftDay(d, n)).toBe(oldShift(d, n));
      }
    }
  });
  it('weekdayOf equals getUTCDay, also before 1970', () => {
    for (let i = -800; i < 4000; i += 3) {
      const d = dayText(i);
      expect(weekdayOf(d)).toBe(oldDow(d));
    }
  });
  it('daysBetween counts calendar days', () => {
    expect(daysBetween('2026-11-22', '2026-11-29')).toBe(7);
    expect(daysBetween('2026-11-29', '2026-11-22')).toBe(-7);
    expect(daysBetween('2024-02-28', '2024-03-01')).toBe(2);
  });
  it('a text that is no day still throws like before, and the answer is the same the second time', () => {
    expect(() => addDays('nonsense', 1)).toThrow();
    expect(() => shiftDay('2026-13-45', 1)).toThrow();
    expect(dayNum('2026-11-29')).toBe(dayNum('2026-11-29'));
    expect(shiftDays('2026-11-29', 1)).toBe('2026-11-30');
    expect(shiftDays('2026-11-29', 1)).toBe('2026-11-30');
  });
});

describe('zurichAt after the formatter is built once', () => {
  it('gives the same instants for summer time, winter time and the switch days', () => {
    expect(zurichAt('2026-07-01', '08:30')).toBe('2026-07-01T06:30:00.000Z');
    expect(zurichAt('2026-12-01', '08:30')).toBe('2026-12-01T07:30:00.000Z');
    expect(zurichAt('2026-03-29', '10:00')).toBe('2026-03-29T08:00:00.000Z');
    expect(zurichAt('2026-10-25', '10:00')).toBe('2026-10-25T09:00:00.000Z');
    expect(zurichAt('2026-07-01', '08:30')).toBe('2026-07-01T06:30:00.000Z');
  });
});
