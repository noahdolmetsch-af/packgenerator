// Bereich: Velos und Pflege
import { describe, it, expect } from 'vitest';
import { dirtyOf, markDirty, longOf, tourNeeds, bikeOfTour, inLookWindow, caredSince, stillOpen, needDaysOf, careRate, doneKinds } from '../src/lib/care/afterride.js';

// «Pflege nach der Fahrt» (Noah 06.12.2026 «1a 2a 3a 4a 5a»). Fictional bikes only.
const TODAY = '2026-12-06';
const ride = (date, km, extra = {}) => ({ id: `r-${date}-${km}`, bikeId: 'b1', kind: 'ride', state: 'counted', date, km, ...extra });
const chainCare = (date) => ({ id: 'b1', parts: [{ key: 'chain', history: [{ date, action: 'service', result: 'done' }] }] });

describe('afterride: dirty marks', () => {
  it('only valid days of a bike survive, sorted, without doubles', () => {
    expect(dirtyOf({ b1: ['2026-12-03', 'x', '2026-12-01', '2026-12-03'], b2: [], '': ['2026-12-01'] })).toEqual({ b1: ['2026-12-01', '2026-12-03'] });
    expect(dirtyOf(null)).toEqual({});
  });
  it('mark and unmark one day, other bikes stay', () => {
    const a = markDirty({ b2: ['2026-12-02'] }, 'b1', '2026-12-05', true, TODAY);
    expect(a).toEqual({ b1: ['2026-12-05'], b2: ['2026-12-02'] });
    expect(markDirty(a, 'b1', '2026-12-05', false, TODAY)).toEqual({ b2: ['2026-12-02'] });
  });
  it('marks older than 120 days drop out', () => {
    expect(markDirty({ b1: ['2026-07-01'] }, 'b1', '2026-12-05', true, TODAY)).toEqual({ b1: ['2026-12-05'] });
  });
});

describe('afterride: limits and reasons', () => {
  it('long: 100 km or 4 hours as the suggestion, own numbers, null = never', () => {
    expect(longOf(undefined)).toEqual({ longKm: 100, longHours: 4 });
    expect(longOf({ longKm: 150, longHours: 5.3 })).toEqual({ longKm: 150, longHours: 5.5 });
    expect(longOf({ longKm: null, longHours: 0 })).toEqual({ longKm: null, longHours: null });
  });
  const wet = (e) => e.wet;
  it('wet comes from the ride, dirty from the mark, long from km or time', () => {
    const entries = [ride('2026-12-05', 40, { wet: true })];
    expect(tourNeeds({ entries, bikeId: 'b1', from: '2026-12-05', to: '2026-12-05', km: 40, isWet: wet })).toMatchObject({ wet: true, dirty: false, long: false, reasons: ['wet'] });
    expect(tourNeeds({ entries, bikeId: 'b1', from: '2026-12-05', to: '2026-12-05', km: 40, dirty: { b1: ['2026-12-05'] } })).toMatchObject({ wet: false, dirty: true, reasons: ['dirty'] });
    expect(tourNeeds({ entries, bikeId: 'b1', from: '2026-12-05', to: '2026-12-05', km: 40, movingS: 4 * 3600 })).toMatchObject({ long: true, reasons: ['long'] });
    expect(tourNeeds({ entries, bikeId: 'b1', from: '2026-12-05', to: '2026-12-05', km: 100 })).toMatchObject({ long: true });
    expect(tourNeeds({ entries, bikeId: 'b1', from: '2026-12-05', to: '2026-12-05', km: 99, movingS: 3.9 * 3600 })).toMatchObject({ any: false, reasons: [] });
  });
  it('all three reasons come in the order wet, dirty, long; a dirty ride also writes a wash', () => {
    const entries = [ride('2026-12-05', 120, { wet: true })];
    const n = tourNeeds({ entries, bikeId: 'b1', from: '2026-12-05', to: '2026-12-05', km: 120, isWet: wet, dirty: { b1: ['2026-12-05'] } });
    expect(n.reasons).toEqual(['wet', 'dirty', 'long']);
    expect(doneKinds(n)).toEqual(['chain', 'wash']);
    expect(doneKinds({ dirty: false })).toEqual(['chain']);
  });
  it('a mark on another day or bike does not count; the long limit can be off', () => {
    const entries = [ride('2026-12-05', 150)];
    expect(tourNeeds({ entries, bikeId: 'b1', from: '2026-12-05', to: '2026-12-05', km: 150, dirty: { b1: ['2026-12-04'], b2: ['2026-12-05'] }, longKm: null, longHours: null }).any).toBe(false);
  });
});

describe('afterride: the bike of a tour and when it is open', () => {
  it('the trip bike when it rode, else the bike with the most km, unclear and removed rides do not count', () => {
    const entries = [ride('2026-12-05', 20), { ...ride('2026-12-05', 80), bikeId: 'b2' }, { ...ride('2026-12-05', 300), bikeId: 'b3', state: 'open' }];
    expect(bikeOfTour(entries, '2026-12-05', '2026-12-05')).toBe('b2');
    expect(bikeOfTour(entries, '2026-12-05', '2026-12-05', 'b1')).toBe('b1');
    expect(bikeOfTour(entries, '2026-12-01', '2026-12-02')).toBeNull();
  });
  it('quiet after two weeks and after a chain service', () => {
    expect(inLookWindow('2026-12-05', TODAY)).toBe(true);
    expect(inLookWindow('2026-11-23', TODAY)).toBe(true);
    expect(inLookWindow('2026-11-22', TODAY)).toBe(false);
    expect(inLookWindow('2026-12-07', TODAY)).toBe(false);
    expect(caredSince(chainCare('2026-12-05'), '2026-12-05')).toBe(true);
    expect(caredSince(chainCare('2026-12-04'), '2026-12-05')).toBe(false);
    expect(stillOpen(chainCare('2026-12-04'), '2026-12-05', TODAY)).toBe(true);
    expect(stillOpen(chainCare('2026-12-06'), '2026-12-05', TODAY)).toBe(false);
  });
});

describe('afterride: the rate of care', () => {
  it('counts the days that called for care and the ones followed by a chain service', () => {
    const entries = [ride('2026-12-01', 120), ride('2026-12-02', 30, { wet: true }), ride('2026-12-03', 20)];
    const bike = { id: 'b1', parts: [{ key: 'chain', history: [{ date: '2026-12-02', action: 'service', result: 'done' }] }] };
    expect(needDaysOf(entries, 'b1', { isWet: (e) => e.wet, dirty: { b1: ['2026-12-03'] } })).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']);
    expect(careRate(bike, entries, TODAY, { isWet: (e) => e.wet, dirty: { b1: ['2026-12-03'] } })).toMatchObject({ of: 3, cared: 2 });
  });
  it('one day alone says nothing yet', () => {
    expect(careRate({ id: 'b1', parts: [] }, [ride('2026-12-05', 150)], TODAY, {})).toBeNull();
  });
});
