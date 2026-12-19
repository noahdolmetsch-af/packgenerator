// Bereich: Touren
// «Bei dir» (Idee, Geplant, Gefahren) der Tourenvorschläge (Noah «fortfahren» 18.12.2026): the stand of a tour comes from the trips made from it,
// their debriefs and the kept list. The one rule of tripstate.js decides what is ridden; the highest stand wins; nothing is stored.
import { describe, it, expect } from 'vitest';
import { standOfTrip, standFn, standOk, standMode, standCounts } from '../src/lib/vorschlaege/stand.js';

const today = '2026-12-18';
const trip = (o) => ({ id: 't', fromTour: 'sm-1', days: 1, ...o });

describe('stand of one trip', () => {
  it('a date ahead is planned, no date is an idea', () => {
    expect(standOfTrip(trip({ startDate: '2027-05-01' }), { today })).toBe('planned');
    expect(standOfTrip(trip({ startDate: null, idea: true }), { today })).toBe('idea');
    expect(standOfTrip(trip({}), { today })).toBe('idea');
  });
  it('finished, rated or ridden from a file is ridden', () => {
    expect(standOfTrip(trip({ startDate: '2026-12-01', finished: true }), { today })).toBe('ridden');
    expect(standOfTrip(trip({ startDate: '2026-12-01' }), { today, debrief: { tripId: 't', status: 'done' } })).toBe('ridden');
    expect(standOfTrip(trip({ startDate: '2026-12-01', fromRide: 7 }), { today })).toBe('ridden');
  });
  it('a skipped or archived trip counts for nothing', () => {
    expect(standOfTrip(trip({ startDate: '2027-05-01', skipped: true }), { today })).toBeNull();
    expect(standOfTrip(trip({ startDate: '2027-05-01', archivedAt: 1 }), { today })).toBeNull();
  });
});

describe('stand of the tours', () => {
  const tours = [{ id: 'sm-1' }, { id: 'sm-2' }, { id: 'sm-3' }, { id: 'sm-4' }];
  const of = standFn({
    today,
    kept: ['sm-3'],
    trips: [
      trip({ id: 'a', fromTour: 'sm-1', startDate: '2027-05-01' }),
      trip({ id: 'b', fromTour: 'sm-1', startDate: '2026-11-01', finished: true }),
      trip({ id: 'c', fromTour: 'sm-2', startDate: '2027-06-01' }),
      trip({ id: 'd', fromTour: 'sm-3', startDate: '2027-06-01', skipped: true }),
      { id: 'e', startDate: '2027-06-01' }, // not made from a tour
    ],
  });
  it('the highest stand wins: ridden before planned before idea', () => {
    expect(of(tours[0])).toBe('ridden');
    expect(of(tours[1])).toBe('planned');
  });
  it('a kept tour is an idea, a skipped trip does not change it', () => {
    expect(of(tours[2])).toBe('idea');
  });
  it('a tour that nothing touches is still open', () => {
    expect(of(tours[3])).toBeNull();
    expect(standCounts(tours, of)).toEqual({ none: 1, idea: 1, planned: 1, ridden: 1 });
  });
  it('a short variant has its own stand', () => {
    const v = standFn({ today, trips: [trip({ fromTour: 'sm-1', fromVariant: 'short', startDate: '2027-05-01' })] });
    expect(v({ id: 'sm-1', variant: 'short' })).toBe('planned');
    expect(v({ id: 'sm-1' })).toBeNull();
  });
});

describe('the choice', () => {
  it('any lets everything pass, none only the open ones, a stand only that stand', () => {
    expect(standOk(null, 'ridden')).toBe(true);
    expect(standOk('none', null)).toBe(true);
    expect(standOk('none', 'idea')).toBe(false);
    expect(standOk('planned', 'planned')).toBe(true);
    expect(standOk('planned', null)).toBe(false);
  });
  it('a value that is not a choice reads as any', () => {
    expect(standMode('ridden')).toBe('ridden');
    expect(standMode('x')).toBeNull();
    expect(standMode(undefined)).toBeNull();
  });
});
