// Bereich: Training, Woche und Challenge
// «Erste Male» und «Vor einem Jahr» (Noah «19» «21» 09.12.2026): erfundene Fahrten, eine Handzählung.
import { describe, it, expect } from 'vitest';
import { firstTimes, jahrestage, yearsBack } from '../src/lib/flow/erstemale.js';
import de from '../src/lib/i18n/de/erste-male.js';

const BOUNDS = [120, 140, 155, 170]; // first beat of Z2 to Z5; Z4 is 155 to 169
const ride = (day, km, hm = 0, hist = null) => ({ id: `r${day}`, day, kind: 'bike', km, hm, hist });

describe('firstTimes', () => {
  it('names the first ride over 100 km and the first with 1000 m of this year, not the ones of other years', () => {
    const acts = [ride('2025-06-01', 150, 2000), ride('2026-03-01', 60, 300), ride('2026-04-10', 101, 900), ride('2026-05-02', 140, 1500), ride('2026-05-09', 120, 1800)];
    const r = firstTimes({ acts, bounds: BOUNDS, today: '2026-12-09' });
    expect(r.items.find((i) => i.id === 'ride100')).toEqual({ id: 'ride100', day: '2026-04-10', value: 101 });
    expect(r.items.find((i) => i.id === 'climb1000')).toEqual({ id: 'climb1000', day: '2026-05-02', value: 1500 });
  });
  it('says «open» for a first time that has not happened yet, and nothing about zone 4 without any pulse curve', () => {
    const r = firstTimes({ acts: [ride('2026-03-01', 60, 300)], bounds: BOUNDS, today: '2026-12-09' });
    expect(r.items).toEqual([]);
    expect(r.open).toEqual(['ride100', 'climb1000']);
  });
  it('counts 10 minutes in zone 4 from the pulse curve (zone numbers of pulszahlen.js)', () => {
    const short = ride('2026-02-01', 40, 0, { 160: 300, 130: 3000 }); // 5 min in Z4
    const long = ride('2026-02-08', 40, 0, { 160: 660, 130: 3000 }); // 11 min in Z4
    const r = firstTimes({ acts: [short, long], bounds: BOUNDS, today: '2026-12-09' });
    expect(r.items.find((i) => i.id === 'zone4')).toEqual({ id: 'zone4', day: '2026-02-08', value: 11 });
    const only = firstTimes({ acts: [short], bounds: BOUNDS, today: '2026-12-09' });
    expect(only.open).toContain('zone4');
  });
  it('ignores days after today', () => {
    const r = firstTimes({ acts: [ride('2026-12-20', 150, 2000)], bounds: BOUNDS, today: '2026-12-09' });
    expect(r.items).toEqual([]);
  });
});

describe('jahrestage', () => {
  it('sums the seven days up to the same date of each year back, nearest year first, years with nothing stay away', () => {
    const rideKm = new Map([['2025-12-05', 40], ['2025-12-09', 60], ['2025-12-11', 999], ['2023-12-08', 30]]);
    const unitMin = new Map([['2025-12-05', 90], ['2025-12-07', 45], ['2023-12-08', 60]]);
    const acts = [ride('2025-12-05', 40), ride('2025-12-09', 60), ride('2023-12-08', 30)];
    const r = jahrestage({ extra: { rideKm, unitMin }, acts, today: '2026-12-09' });
    expect(r.map((x) => x.years)).toEqual([1, 3]);
    expect(r[0]).toMatchObject({ from: '2025-12-03', to: '2025-12-09', km: 100, min: 135, days: 3, longest: { km: 60, day: '2025-12-09' } });
    expect(r[1]).toMatchObject({ km: 30, min: 60, days: 1 });
  });
  it('gives nothing without data', () => {
    expect(jahrestage({ extra: {}, acts: [], today: '2026-12-09' })).toEqual([]);
  });
  it('moves 29 February to 28 February in a year without it', () => {
    expect(yearsBack('2028-02-29', 1)).toBe('2027-02-28');
    expect(yearsBack('2028-02-29', 4)).toBe('2024-02-29');
  });
});

describe('German words', () => {
  it('has an entry for every text', () => {
    for (const k of ['First times {year}', 'First ride over 100 km', 'First ride with 1,000 m up', 'First time 10 minutes in zone 4', 'not yet|first', 'A year ago', '{n} years ago', '{n} active day', '{n} active days', 'longest ride {km} km']) expect(de[k], k).toBeTruthy();
  });
});
