// Bereich: Packen
// «Packen lernt Mengen» (Noah 05.12.2026 «5a»): how much food and drink was used per day, suggested, never changed by itself.
import { describe, it, expect } from 'vitest';
import { mengen, usedOn, askable, MIN_TRIPS } from '../src/lib/pack/mengen.js';
import { lernt } from '../src/lib/pack/lernt.js';

const day = (n) => new Date(Date.parse('2026-10-09T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const items = [
  { id: 'bar', name: 'Energy bar', category: 'food', ownership: 'owned' },
  { id: 'tool', name: 'Multitool', category: 'tools', weightG: 120, ownership: 'owned' },
];
const trip = (id, ago, days, qty, extra = {}) => ({ id, title: `Tour ${id}`, domain: 'bikepacking', startDate: day(-ago), days, entries: [{ itemId: 'bar', qty }, { itemId: 'tool', qty: 1 }], ...extra });
const deb = (id, extra = {}) => ({ tripId: id, status: 'done', items: {}, missing: [], ...extra });
const now = trip('now', -3, 2, 4, { status: 'planned' });
// three trips: 6 of 8 in 2 days = 3 a day, 3 of 6 in 1 day = 3 a day (qty 6), 6 of 10 in 2 days = 3 a day
const past = [trip('a', 30, 2, 8), trip('b', 20, 1, 6), trip('c', 10, 2, 10)];
const debs = [deb('a', { amounts: { bar: 6 } }), deb('b', { amounts: { bar: 3 } }), deb('c', { amounts: { bar: 6 } })];

describe('usedOn', () => {
  it('an answer is a number, «not used» is 0 and wins, no answer is null', () => {
    expect(usedOn(deb('a', { amounts: { bar: 4 } }), 'bar')).toBe(4);
    expect(usedOn(deb('a', { items: { bar: 'unused' }, amounts: { bar: 4 } }), 'bar')).toBe(0);
    expect(usedOn(deb('a'), 'bar')).toBeNull();
    expect(usedOn({ status: 'done', items: {} }, 'bar')).toBeNull(); // an old debrief has no amounts at all
    expect(usedOn(deb('a', { amounts: { bar: -1 } }), 'bar')).toBeNull();
  });
  it('only consumables packed twice or more are asked', () => {
    expect(askable({ qty: 3 }, items[0])).toBe(true);
    expect(askable({ qty: 1 }, items[0])).toBe(false);
    expect(askable({ qty: 3 }, items[1])).toBe(false);
    expect(askable({ qty: 3 }, null)).toBe(false);
  });
});

describe('mengen', () => {
  it('suggests per day times the days, rounded up, from the last trips', () => {
    const r = mengen(now, items, [now, ...past], debs);
    expect(r).toEqual([{ itemId: 'bar', name: 'Energy bar', qty: 4, want: 6, perDay: 3, n: 3, used: 5 }]);
  });
  it('needs at least three answers', () => {
    expect(MIN_TRIPS).toBe(3);
    expect(mengen(now, items, [now, ...past], debs.slice(0, 2))).toEqual([]);
  });
  it('says nothing when the list already has the suggested amount', () => {
    expect(mengen(trip('now', -3, 2, 6), items, [now, ...past], debs)).toEqual([]);
  });
  it('an amount set by hand stays', () => {
    const hand = { ...now, entries: now.entries.map((e) => (e.itemId === 'bar' ? { ...e, qtyManual: true } : e)) };
    expect(mengen(hand, items, [hand, ...past], debs)).toEqual([]);
  });
  it('debriefs without an answer and trips of other items do not count', () => {
    const d = [deb('a'), deb('b', { amounts: { bar: 3 } }), deb('c', { amounts: { bar: 6 } })];
    expect(mengen(now, items, [now, ...past], d)).toEqual([]);
  });
  it('«not used» counts as 0 and lowers the suggestion; never used is left to the ballast rule', () => {
    const d = [deb('a', { items: { bar: 'unused' } }), deb('b', { amounts: { bar: 3 } }), deb('c', { amounts: { bar: 6 } })];
    expect(mengen(trip('now', -3, 2, 6), items, [now, ...past], d)[0].want).toBe(4); // (0 + 3 + 3) / 3 = 2 a day, 2 days
    const none = [deb('a', { items: { bar: 'unused' } }), deb('b', { items: { bar: 'unused' } }), deb('c', { items: { bar: 'unused' } })];
    expect(mengen(now, items, [now, ...past], none)).toEqual([]);
  });
  it('the shared card counts them and an old debrief shape changes nothing else', () => {
    const r = lernt(now, items, [now, ...past], debs);
    expect(r.menge.map((x) => x.itemId)).toEqual(['bar']);
    expect(r.total).toBe(1);
    const old = lernt(now, items, [now, ...past], past.map((p) => deb(p.id)));
    expect(old.menge).toEqual([]);
    expect(old.total).toBe(0);
  });
});
