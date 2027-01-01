// Bereich: Heute
// «Ruhige Karten» (Noah «1-5a» 01.01.2027, 4a): which calm card stands on Heute in the first days, and the quiet red backup line.
import { describe, it, expect } from 'vitest';
import { nextCard, newcomerQuiet, ageDays, restUntil, daysBetween, REST_DAYS, BACKUP_FROM_DAY } from '../src/lib/firststart/karten.js';

const TODAY = '2027-01-10';
const base = { today: TODAY, firstAt: '2027-01-01T08:00:00.000Z', hasData: true };
const saved = { ...base, lastBackup: '2027-01-05T00:00:00Z' }; // a backup exists: the backup card stays away, the others are looked at

describe('calendar days', () => {
  it('counts by the calendar', () => {
    expect(daysBetween('2027-01-01', '2027-01-04')).toBe(3);
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3);
    expect(ageDays(null, TODAY)).toBeNull();
  });
  it('rests 30 days', () => {
    expect(restUntil('2027-01-10')).toBe('2027-02-09');
    expect(REST_DAYS).toBe(30);
  });
});

describe('the backup card', () => {
  it('waits until day 3', () => {
    expect(nextCard({ ...base, today: '2027-01-03' })).toBeNull();
    expect(nextCard({ ...base, today: '2027-01-04' })).toBe('backup');
    expect(BACKUP_FROM_DAY).toBe(3);
  });
  it('is gone once a backup exists, without data, or without a first start (older app)', () => {
    expect(nextCard({ ...base, lastBackup: '2027-01-05T10:00:00Z' })).toBeNull();
    expect(nextCard({ ...base, hasData: false })).toBeNull();
    expect(nextCard({ ...base, firstAt: null })).toBeNull();
  });
  it('«Not now» rests it until the day written, then it may come back', () => {
    expect(nextCard({ ...base, rest: { backup: '2027-02-09' } })).toBeNull();
    expect(nextCard({ ...base, today: '2027-02-09', rest: { backup: '2027-02-09' } })).toBe('backup');
  });
});

describe('the reminder card', () => {
  const trip = { id: 't1', startDate: '2027-01-20', status: 'planned' };
  it('needs an own planned tour in the future and the message off', () => {
    expect(nextCard({ ...saved, pushOn: false, trips: [trip] })).toBe('reminder');
    expect(nextCard({ ...saved, pushOn: true, trips: [trip] })).toBeNull();
    expect(nextCard({ ...saved, pushOn: false, trips: [] })).toBeNull();
    expect(nextCard({ ...saved, pushOn: false, trips: [{ ...trip, startDate: '2027-01-09' }] })).toBeNull();
    expect(nextCard({ ...saved, pushOn: false, trips: [{ ...trip, status: 'cancelled' }] })).toBeNull();
  });
  it('an example tour never counts', () => {
    expect(nextCard({ ...saved, pushOn: false, trips: [{ ...trip, id: 'ex-trip' }] })).toBeNull();
  });
});

describe('the Strava card', () => {
  it('needs a ride of your own and no Strava', () => {
    expect(nextCard({ ...saved, stravaOn: false, rides: 1 })).toBe('strava');
    expect(nextCard({ ...saved, stravaOn: false, rides: 0 })).toBeNull();
    expect(nextCard({ ...saved, stravaOn: true, rides: 3 })).toBeNull();
  });
});

describe('only one card at a time', () => {
  it('data first, then the reminder, then Strava', () => {
    const all = { ...base, pushOn: false, stravaOn: false, rides: 2, trips: [{ id: 't1', startDate: '2027-01-20' }] };
    expect(nextCard(all)).toBe('backup');
    expect(nextCard({ ...all, rest: { backup: '2027-02-09' } })).toBe('reminder');
    expect(nextCard({ ...all, rest: { backup: '2027-02-09', reminder: '2027-02-09' } })).toBe('strava');
  });
});

describe('the red backup line stays quiet for a newcomer', () => {
  it('only within the first 14 days and without any backup', () => {
    expect(newcomerQuiet('2027-01-01T08:00:00Z', null, '2027-01-14')).toBe(true);
    expect(newcomerQuiet('2027-01-01T08:00:00Z', null, '2027-01-15')).toBe(false);
    expect(newcomerQuiet('2027-01-01T08:00:00Z', '2027-01-05T00:00:00Z', '2027-01-06')).toBe(false);
    expect(newcomerQuiet(null, null, '2027-01-06')).toBe(false); // an older app: as before
  });
});

describe('without a known first start no calm card stands (repair 01.01.2027)', () => {
  it('an app from before, a backup or a test with data gets none: the cards would push «Heute abhaken» down', () => {
    const all = { today: TODAY, firstAt: null, hasData: true, pushOn: false, stravaOn: false, rides: 3, trips: [{ id: 'a', startDate: '2027-01-20', status: 'planned' }], lastBackup: null };
    expect(nextCard(all)).toBeNull();
    expect(nextCard({ ...all, firstAt: '2027-01-08T08:00:00Z' })).toBe('reminder'); // the same data with a known first start asks
  });
});
