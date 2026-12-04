// Bereich: Rennen
// «Anreise-Check» (Noah 02.12.2026 «1b dann c und a»): what the journey of a race still misses.
import { describe, it, expect } from 'vitest';
import { travelOf, withLeg, withBed, needsBike, needsBooking, HOWS, BOOK_DAYS } from '../src/lib/race/travel-lib.js';
import { comingItems } from '../src/lib/race/coming-lib.js';

const TRIP = { id: 't1', title: 'Jura Nonstop', startDate: '2027-05-08', days: 3 };
const ids = (v) => v.issues.map((i) => i.id);
const leg = (how, day, extra = {}) => ({ how, day, ...extra });

describe('travelOf', () => {
  it('says nothing yet when nothing is entered, and lists both ways as missing', () => {
    const v = travelOf({}, TRIP, '2027-01-01');
    expect(v.state).toBe('none');
    expect(v.planned).toBe(0);
    expect(ids(v)).toEqual(['out', 'back']);
  });
  it('a way counts only with the way and the day', () => {
    expect(ids(travelOf({ travel: { out: { how: 'train' } } }, TRIP, '2027-01-01'))).toContain('out');
    expect(travelOf({ travel: { out: leg('car', '2027-05-07') } }, TRIP, '2027-01-01').planned).toBe(1);
  });
  it('is ok when both ways fit, the bike has its place and the start is far', () => {
    const travel = { out: leg('train', '2027-05-07', { bike: true }), back: leg('car', '2027-05-10') };
    expect(travelOf({ travel }, TRIP, '2027-01-01')).toMatchObject({ state: 'ok', planned: 2, issues: [] });
  });
  it('finds a late arrival and a way home before the race can be over', () => {
    const v = travelOf({ travel: { out: leg('car', '2027-05-09'), back: leg('car', '2027-05-09') } }, TRIP, '2027-01-01');
    expect(ids(v)).toEqual(['late', 'early']);
    expect(v.state).toBe('open');
  });
  it('wants a place for the bike on a train or a plane, not in a car', () => {
    const v = travelOf({ travel: { out: leg('train', '2027-05-07'), back: leg('plane', '2027-05-11') } }, TRIP, '2027-01-01');
    expect(ids(v)).toEqual(['bike-out', 'bike-back']);
    expect(needsBike('train')).toBe(true);
    expect(needsBike('car')).toBe(false);
    expect(needsBike('bike')).toBe(false);
  });
  it('warns about an open booking only in the last days before the start', () => {
    const travel = { out: leg('train', '2027-05-07', { bike: true }), back: leg('train', '2027-05-10', { bike: true }) };
    expect(ids(travelOf({ travel }, TRIP, '2027-04-01'))).toEqual([]);
    expect(ids(travelOf({ travel }, TRIP, '2027-04-20'))).toEqual(['book-out', 'book-back']);
    expect(ids(travelOf({ travel: { ...travel, out: { ...travel.out, booked: true } } }, TRIP, '2027-04-20'))).toEqual(['book-back']);
    expect(BOOK_DAYS).toBe(21);
    expect(needsBooking('car')).toBe(false);
    expect(needsBooking('train')).toBe(true);
  });
  it('a bed entered alone is a start: not none, but the ways still missing', () => {
    const v = travelOf({ travel: { bed: { where: 'Hotel', booked: true } } }, TRIP, '2027-01-01');
    expect(v.state).toBe('open');
  });
  it('knows its ways', () => {
    expect(HOWS.map((h) => h.key)).toEqual(['train', 'car', 'bike', 'plane', 'other']);
  });
});

describe('withLeg and withBed', () => {
  it('merge a change without touching the stored value', () => {
    const stored = { travel: { out: { how: 'train' } } };
    const next = withLeg(stored, 'out', { day: '2027-05-07' });
    expect(next.travel.out).toEqual({ how: 'train', day: '2027-05-07' });
    expect(stored.travel.out).toEqual({ how: 'train' });
    expect(withBed({}, { where: 'Hotel' }).travel.bed).toEqual({ where: 'Hotel' });
    expect(withLeg({ other: 1 }, 'back', { how: 'car' })).toMatchObject({ other: 1, travel: { back: { how: 'car' } } });
  });
});

describe('the tick in Kommende', () => {
  it('reaches the race of the app', () => {
    const races = { t1: { travel: { out: leg('car', '2027-05-07'), back: leg('car', '2027-05-10') } } };
    const [it] = comingItems({ trips: [TRIP], races, atlas: [], today: '2027-01-01' });
    expect(it.prep.travel.state).toBe('ok');
    const [none] = comingItems({ trips: [TRIP], races: { t1: {} }, atlas: [], today: '2027-01-01' });
    expect(none.prep.travel.state).toBe('none');
  });
});
