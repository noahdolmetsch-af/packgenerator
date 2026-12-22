// Bereich: Touren
import { describe, it, expect } from 'vitest';
import { wishLine, windKind, skyKind, cellOf, addDays } from '../src/lib/vorschlaege/wetter.js';

const tour = { id: 'x', line: [[47.3, 8.5]], max: 500 };
const today = '2026-12-23'; // Wednesday
const days = (over = {}) => Array.from({ length: 16 }, (_, i) => ({ date: addDays('2026-12-21', i), code: 3, tmax: 7, tmin: 3, rain: 0, chance: 10, gust: 15, ...over }));
const wx = (d) => ({ [cellOf(tour)]: { elevation: 450, days: d } });

describe('Wetter am Wunschtag', () => {
  it('without a chip it takes the coming Saturday', () => {
    const w = wishLine(tour, wx(days()), null, today);
    expect(w.date).toBe('2026-12-26');
    expect(w).toMatchObject({ sky: 'dry', wind: 'light', tmin: 3, tmax: 7 });
  });
  it('the chip decides the day', () => {
    expect(wishLine(tour, wx(days()), 'tomorrow', today).date).toBe('2026-12-24');
  });
  it('rain and wind are named by their limits', () => {
    expect(skyKind({ rain: 0.2 })).toBe('dry');
    expect(skyKind({ rain: 1 })).toBe('light');
    expect(skyKind({ rain: 4 })).toBe('rain');
    expect(skyKind({ rain: 12 })).toBe('heavy');
    expect(skyKind({ code: 96, rain: 0 })).toBe('thunder');
    expect(windKind(10)).toBe('light');
    expect(windKind(30)).toBe('moderate');
    expect(windKind(50)).toBe('strong');
    expect(windKind(80)).toBe('storm');
  });
  it('no forecast for the day gives no line', () => {
    expect(wishLine(tour, null, null, today)).toBe(null);
    expect(wishLine(tour, wx(days().slice(0, 2)), null, today)).toBe(null);
  });
});
