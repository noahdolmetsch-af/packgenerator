// Bereich: Heute
// «Der Tourtag» auf Heute (Noah 19.12.2026 «1-5a», Frage 4): welche Skitour heute oben steht, ihre Zeilen und der nächste Schritt. Erfundene Daten.
import { describe, it, expect } from 'vitest';
import { skiTourToday, tourtagRows, tourtagStep, startDone } from '../src/lib/ski/tourtag.js';
import { FIXED_BLOCKS } from '../src/lib/home/order.js';

const D = '2026-12-26';
const trip = (extra = {}) => ({ id: 'test_data_gtp_t1', domain: 'ski', title: 'test_data_gtp_ Muster-Gipfel', startDate: D, entries: [], ready: [], ...extra });

describe('skiTourToday', () => {
  it('finds the ski tour of the day only', () => {
    expect(skiTourToday([trip()], D)?.id).toBe('test_data_gtp_t1');
    expect(skiTourToday([trip({ startDate: '2026-12-27' })], D)).toBeNull();
    expect(skiTourToday([trip({ domain: 'bike' })], D)).toBeNull();
    expect(skiTourToday([trip({ finished: true })], D)).toBeNull();
    expect(skiTourToday([trip({ skipped: true })], D)).toBeNull();
  });
  it('takes the earlier one of two', () => {
    const a = trip({ id: 'a', ski: { plan: { leaveAt: '08:10' } } });
    const b = trip({ id: 'b', ski: { plan: { leaveAt: '06:40' } } });
    expect(skiTourToday([a, b], D).id).toBe('b');
  });
});

describe('tourtagRows', () => {
  it('shows only the times that are there, never a judgement', () => {
    const rows = tourtagRows(trip({ ski: { turnAt: '12:30', plan: { leaveAt: '07:12', level: 2, sub: '+' } } }), []);
    expect(rows.map((r) => r.key)).toEqual(['leaveAt', 'turnAt', 'danger']);
    expect(rows.find((r) => r.key === 'turnAt').value).toBe('12:30');
    expect(rows.find((r) => r.key === 'danger').value).toBe('2+');
  });
  it('says when the danger level is not entered and counts the backpack', () => {
    const items = [{ id: 'i1', name: 'Felle', category: 'ski' }, { id: 'i2', name: 'LVS', category: 'safety' }];
    const entries = [{ itemId: 'i1', slot: 'a', packed: true }, { itemId: 'i2', slot: 'a', packed: false }];
    const rows = tourtagRows(trip({ entries }), items);
    expect(rows.find((r) => r.key === 'danger').value).toBe('');
    expect(rows.find((r) => r.key === 'pack')).toMatchObject({ packed: 1, total: 2 });
  });
});

describe('tourtagStep', () => {
  it('leads to the start check, then on the way', () => {
    expect(tourtagStep(trip())).toEqual({ key: 'start', href: '#/ski/start/test_data_gtp_t1', label: 'Start check at the car park' });
    expect(tourtagStep(trip({ ski: { startedAt: `${D}T07:30:00Z` } })).key).toBe('way');
  });
  it('counts the five checks at the car park', () => {
    expect(startDone(trip({ ready: [{ id: 'lvs', done: true }, { id: 'turn', done: true }, { id: 'other', done: true }] }))).toBe(2);
  });
  it('is a fixed block of Heute', () => {
    expect(FIXED_BLOCKS).toContain('SkiTourtag');
  });
});
