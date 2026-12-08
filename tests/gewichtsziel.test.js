// Bereich: Packen
// «Gewichtsziel» (Noah 06.12.2026 «1.1»): Ziel pro Tour, wie weit drüber, die schwersten Teile mit leichterem Ersatz. Erfundene Daten.
import { describe, it, expect } from 'vitest';
import { goalOf, parseGoal, goalState, lighterFor, heaviestIdeas } from '../src/lib/pack/gewichtsziel.js';

const item = (id, o = {}) => ({ id, name: id, category: 'tools', ownership: 'owned', weightG: 100, ...o });
const byId = (list) => Object.fromEntries(list.map((i) => [i.id, i]));

describe('the target', () => {
  it('reads kilograms and grams the way people write them', () => {
    expect(parseGoal('12')).toBe(12000);
    expect(parseGoal('12,5')).toBe(12500);
    expect(parseGoal(' 12.5 kg ')).toBe(12500);
    expect(parseGoal('800 g')).toBe(800);
    expect(parseGoal('800g')).toBe(800);
  });
  it('refuses what is no usable number', () => {
    for (const bad of ['', '  ', 'abc', '0', '-3', '12 kilo', '100', '99,5', '1,2,3', null, undefined]) expect(parseGoal(bad)).toBe(null);
  });
  it('is kept on the trip in grams', () => {
    expect(goalOf({ weightGoalG: 12500 })).toBe(12500);
    expect(goalOf({ weightGoalG: 0 })).toBe(null);
    expect(goalOf({ weightGoalG: null })).toBe(null);
    expect(goalOf(null)).toBe(null);
  });
  it('says how far over or under the tour is', () => {
    expect(goalState(12000, 13300)).toEqual({ over: true, diff: 1300, ok: false });
    expect(goalState(12000, 11600)).toEqual({ over: false, diff: 400, ok: true });
    expect(goalState(12000, 12000)).toEqual({ over: false, diff: 0, ok: true });
    expect(goalState(null, 5000)).toBe(null);
  });
});

describe('a lighter piece from your own gear', () => {
  const pump = item('pump', { weightG: 300 });
  it('takes the most similar piece that still saves enough', () => {
    const all = [pump, item('mini', { weightG: 120 }), item('mid', { weightG: 200 }), item('almost', { weightG: 280 })];
    expect(lighterFor(pump, all)).toEqual({ id: 'mid', saveG: 100 });
  });
  it('ignores pieces that are not owned, on the tour already, of another kind or role, clothing or food', () => {
    const all = [
      pump,
      item('wish', { weightG: 100, ownership: 'wishlist' }),
      item('gone', { weightG: 100, ownership: 'gone' }),
      item('on', { weightG: 100 }),
      item('other', { weightG: 100, category: 'cook' }),
      item('role', { weightG: 100, role: 'worn' }),
      item('jersey', { weightG: 100, zone: 'upper' }),
      item('bar', { weightG: 100, category: 'food' }),
    ];
    expect(lighterFor(pump, all, new Set(['on']))).toBe(null);
  });
  it('wants a real saving: at least 30 g and 15 %', () => {
    expect(lighterFor(item('a', { weightG: 100 }), [item('b', { weightG: 80 })])).toBe(null);
    expect(lighterFor(item('a', { weightG: 100 }), [item('b', { weightG: 70 })])).toEqual({ id: 'b', saveG: 30 });
    expect(lighterFor(item('a', { weightG: 1000 }), [item('b', { weightG: 880 })])).toBe(null);
    expect(lighterFor(item('a', { weightG: 1000 }), [item('b', { weightG: 850 })])).toEqual({ id: 'b', saveG: 150 });
  });
  it('knows nothing for a piece without a weight', () => {
    expect(lighterFor(item('a', { weightG: null }), [item('b', { weightG: 1 })])).toBe(null);
  });
});

describe('the heaviest things of a tour', () => {
  const items = [
    item('tent', { category: 'sleep', weightG: 1400 }),
    item('tent-lite', { category: 'sleep', weightG: 900 }),
    item('stove', { category: 'cook', weightG: 600 }),
    item('pump', { weightG: 300 }),
    item('pump-mini', { weightG: 90 }),
    item('lock', { weightG: 250 }),
    item('water', { category: 'food', weightG: 3000 }),
    item('jacket', { category: 'rain', zone: 'upper', weightG: 700 }),
    item('unweighed', { weightG: null }),
  ];
  const trip = { entries: ['tent', 'stove', 'pump', 'lock', 'water', 'jacket', 'unweighed'].map((id) => ({ itemId: id, slot: 'top', qty: 1 })) };
  it('names the three heaviest, without food, clothing and unweighed things, each with its lighter piece', () => {
    const r = heaviestIdeas(trip, byId(items));
    expect(r.map((x) => x.itemId)).toEqual(['tent', 'stove', 'pump']);
    expect(r[0]).toMatchObject({ g: 1400, alt: { id: 'tent-lite', saveG: 500, saveEntryG: 500 } });
    expect(r[1].alt).toBe(null);
    expect(r[2].alt).toEqual({ id: 'pump-mini', saveG: 210, saveEntryG: 210 });
  });
  it('weighs an entry with its amount and saves per amount', () => {
    const t2 = { entries: [{ itemId: 'pump', slot: 'top', qty: 2 }] };
    const r = heaviestIdeas(t2, byId(items));
    expect(r[0]).toMatchObject({ g: 600, qty: 2, alt: { id: 'lock', saveEntryG: 100 } }); // the lock (250 g) is the most similar lighter piece
  });
  it('offers one lighter piece only once', () => {
    const list = [item('p1', { weightG: 400 }), item('p2', { weightG: 380 }), item('mini', { weightG: 100 })];
    const r = heaviestIdeas({ entries: [{ itemId: 'p1', qty: 1 }, { itemId: 'p2', qty: 1 }] }, byId(list));
    expect(r.map((x) => x.alt?.id ?? null)).toEqual(['mini', null]);
  });
  it('is empty for a tour without anything usable', () => {
    expect(heaviestIdeas({ entries: [] }, {})).toEqual([]);
    expect(heaviestIdeas(null, null)).toEqual([]);
  });
});
