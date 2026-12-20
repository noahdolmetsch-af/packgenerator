// Bereich: Touren
// «Etappen planen» (Noah «1-5a» 18.12.2026): the days of a tour shared out by riding time. Fictional data only.
import { describe, it, expect } from 'vitest';
import { suggestCuts, dayFacts, dayLines, sliceLine, hoursBetween, arriveMin, minOf, clockOf, PAUSE_PCT, MAX_DAYS } from '../src/lib/route/etappen.js';
import { tourOfTrip } from '../src/lib/route/eigene.js';
import { stageCuts } from '../src/lib/stages.js';

// 100 km line going north, with a profile that climbs only in the second half (400 m → 1400 m between km 50 and 80)
const line = Array.from({ length: 101 }, (_, i) => [47 + i * 0.009, 8.5]);
// a profile has a point every 2 km (as the stored profiles do)
const eleAt = (km) => (km <= 50 ? 400 : km >= 80 ? 1400 : 400 + ((km - 50) / 30) * 1000);
const profile = Array.from({ length: 51 }, (_, i) => [i * 2, eleAt(i * 2)]);
const route = { name: 'Testroute', km: 100, gainM: 1000, line, profile };

describe('hoursBetween', () => {
  it('counts km at the pace and climbing at the climbing rate', () => {
    const flat = hoursBetween(route, 0, 32, { kmh: 16, climbMh: 600 });
    expect(flat).toBeCloseTo(2, 1);
    const climb = hoursBetween(route, 50, 80, { kmh: 20, climbMh: 500 });
    expect(climb).toBeCloseTo(30 / 20 + 1000 / 500, 1);
  });
});

describe('suggestCuts', () => {
  it('gives no cut for one day or without a route', () => {
    expect(suggestCuts(route, 1)).toEqual([]);
    expect(suggestCuts({}, 3)).toEqual([]);
  });
  it('gives days-1 rising cuts inside the route', () => {
    for (const n of [2, 3, 5, 9]) {
      const c = suggestCuts(route, n);
      expect(c).toHaveLength(n - 1);
      expect(c.every((v, i) => v > (c[i - 1] ?? 0) && v < 100)).toBe(true);
    }
  });
  it('shares the effort evenly: the day with the climb is shorter in km', () => {
    const pace = { kmh: 20, climbMh: 500 };
    const c = suggestCuts(route, 2, pace);
    const days = dayFacts(route, c, pace);
    expect(Math.abs(days[0].hours - days[1].hours)).toBeLessThan(0.15);
    expect(days[0].km).toBeGreaterThan(days[1].km); // the first day is flat, so it carries more km
  });
  it('a flat route is shared out evenly', () => {
    const flat = { ...route, gainM: 0, profile: Array.from({ length: 51 }, (_, i) => [i * 2, 400]) };
    expect(suggestCuts(flat, 4, { kmh: 16, climbMh: 600 })).toEqual([25, 50, 75]);
  });
  it('offers no more than MAX_DAYS days', () => {
    expect(suggestCuts(route, 40)).toHaveLength(MAX_DAYS - 1);
  });
});

describe('dayFacts and dayLines', () => {
  it('the days add up to the route', () => {
    const f = dayFacts(route, [30, 70]);
    expect(f.map((d) => d.km)).toEqual([30, 40, 30]);
    expect(f.at(-1).toKm).toBe(100);
    expect(f.reduce((s, d) => s + d.km, 0)).toBe(100);
  });
  it('gives nothing without a route', () => {
    expect(dayFacts({}, [10])).toEqual([]);
    expect(dayLines({}, [10])).toEqual([]);
  });
  it('slices the line by km, each slice starts where the one before ended', () => {
    const lines = dayLines(route, [30, 70]);
    expect(lines.map((l) => l.n)).toEqual([1, 2, 3]);
    expect(lines[0].pts[0]).toEqual(line[0]);
    expect(lines[0].pts.at(-1)[0]).toBeCloseTo(lines[1].pts[0][0], 6);
    expect(lines[2].pts.at(-1)[0]).toBeCloseTo(line.at(-1)[0], 6);
    const mid = sliceLine(line, 100, 30, 70);
    expect(mid[0][0]).toBeCloseTo(47 + 0.009 * 30, 3);
  });
  it('gives an empty slice for a line without points', () => {
    expect(sliceLine([], 100, 0, 10)).toEqual([]);
  });
});

describe('the own route page looks for beds where the days end', () => {
  const trip = (over = {}) => ({ id: 't1', title: 'Zwei Tage', days: 2, route: { ...route }, ...over });
  it('a tour of one day has no cuts', () => {
    expect(tourOfTrip(trip({ days: 1 })).cuts).toBeUndefined();
  });
  it('a tour of two days has the cut of the even split', () => {
    expect(tourOfTrip(trip()).cuts).toEqual([50]);
  });
  it('own stages are used', () => {
    const t = trip({ days: 3, stages: { start: '', days: [{ km: 35, name: 'A' }, { km: 70, name: 'B' }, { km: null, name: '' }] } });
    expect(tourOfTrip(t).cuts).toEqual(stageCuts(t).slice(0, -1));
    expect(tourOfTrip(t).cuts).toEqual([35, 70]);
  });
});

describe('about when a day ends', () => {
  it('start plus riding time plus the stops', () => {
    expect(PAUSE_PCT).toBe(25);
    // 6 h riding + 25 % stops = 7 h 30 min after 08:00
    expect(arriveMin(8 * 60, 6)).toBe(15 * 60 + 30);
    expect(arriveMin(8 * 60, 6, 0)).toBe(14 * 60);
  });
  it('gives null without a start or without hours', () => {
    expect(arriveMin(null, 6)).toBeNull();
    expect(arriveMin(480, NaN)).toBeNull();
  });
  it('reads and writes a clock time', () => {
    expect(minOf('08:30')).toBe(510);
    expect(minOf('8:05')).toBe(485);
    expect(minOf('24:00')).toBeNull();
    expect(minOf('')).toBeNull();
    expect(clockOf(915)).toBe('15:15');
    expect(clockOf(1500)).toBe('01:00');
  });
});
