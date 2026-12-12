// Bereich: Rennen
// «Rennen gefahren» (Noah 12.12.2026 «ja»): the rules of src/lib/race/ridden.js. Fictional data only.
import { describe, it, expect } from 'vitest';
import { canTick, riddenDay, riddenSatz } from '../src/lib/race/ridden.js';
import { raceOf } from '../src/lib/race/race.js';

describe('Race ridden: canTick', () => {
  it('is possible from the day of the race on, never before and never without a start day', () => {
    expect(canTick({ startDate: '2026-06-10' }, '2026-06-09')).toBe(false);
    expect(canTick({ startDate: '2026-06-10' }, '2026-06-10')).toBe(true);
    expect(canTick({ startDate: '2026-06-10' }, '2026-06-30')).toBe(true);
    expect(canTick({}, '2026-06-30')).toBe(false);
    expect(canTick(null, '2026-06-30')).toBe(false);
    expect(canTick({ startDate: '2026-06-10' }, '')).toBe(false);
  });
});

describe('Race ridden: riddenDay', () => {
  it('reads only a real day', () => {
    expect(riddenDay({ ridden: '2026-06-12' })).toBe('2026-06-12');
    expect(riddenDay({ ridden: null })).toBe('');
    expect(riddenDay({ ridden: 'gestern' })).toBe('');
    expect(riddenDay({})).toBe('');
    expect(riddenDay(null)).toBe('');
  });
  it('goes through raceOf untouched', () => {
    expect(raceOf({ ridden: '2026-06-12' }, { startDate: '2026-06-10' }).ridden).toBe('2026-06-12');
  });
});

describe('Race ridden: riddenSatz', () => {
  it('names km and days when both are known', () => {
    const s = riddenSatz({ km: 1004.6, days: 4 });
    expect(s).toMatch(/1[,’'.]?005/);
    expect(s).toContain('4');
  });
  it('one day, no km: still one calm sentence', () => {
    expect(riddenSatz({ km: 200, days: 1 })).toContain('200');
    expect(riddenSatz({}).length).toBeGreaterThan(10);
    expect(riddenSatz({ km: 0, days: 3 })).not.toMatch(/NaN|undefined/);
  });
});
