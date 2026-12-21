// Bereich: Material
// «Material in Ordnung bringen» (Noah «1-5a» 20.12.2026, Material einfacher Schritt 4): the questions and their order.
import { describe, it, expect } from 'vitest';
import { tidyQueue, orderTasks, hasCategory } from '../src/lib/gear/ordnung.js';

const TODAY = '2026-12-20';
const item = (id, more = {}) => ({ id, name: `Item ${id}`, ownership: 'owned', category: 'tools', weightG: 100, ...more });
const items = [
  item('a', { weightG: null }), // no weight
  item('b', { category: 'other' }), // no category the app knows
  item('c', { weightG: null, category: '' }), // both: weight first, then category
  item('d', { reviewedAt: '2026-01-02T10:00:00Z' }), // checked, along on a trip: nothing to ask
  item('e'), // never checked, along on a trip
  item('f', { weightG: 500 }), // on no trip for a year: «still there?»
  item('g', { weightG: 300, reviewedAt: '2026-06-01T10:00:00Z' }), // on no trip for a year, but checked this year
  item('w', { ownership: 'wishlist', weightG: null }), // a wish: never asked
];
// trips: one old trip (so the history is long enough) and one recent trip with a, b, c, d, e
const trips = [
  { id: 't0', startDate: '2025-06-01', entries: [{ itemId: 'f' }, { itemId: 'g' }] },
  { id: 't1', startDate: '2026-11-01', entries: ['a', 'b', 'c', 'd', 'e'].map((itemId) => ({ itemId })) },
];

describe('tidyQueue', () => {
  const q = tidyQueue({ items, trips, today: TODAY });
  it('asks weights first, then categories, then what was long not along, then what was never checked', () => {
    expect(q.tasks.map((x) => x.key)).toEqual(['weight:item:a', 'weight:item:c', 'category:b', 'category:c', 'unused:f', 'check:a', 'check:b', 'check:c', 'check:e']);
  });
  it('counts per question; the badge counts only what is missing', () => {
    expect(q.counts).toEqual({ weight: 2, category: 2, unused: 1, check: 4 });
    expect(q.open).toBe(4);
  });
  it('never asks about a wish, and an item checked this year is not «long not along»', () => {
    expect(q.tasks.some((x) => x.id === 'w')).toBe(false);
    expect(q.tasks.some((x) => x.id === 'g')).toBe(false);
  });
  it('knows a category', () => {
    expect(hasCategory({ category: 'tools' })).toBe(true);
    expect(hasCategory({ category: 'other' })).toBe(false);
    expect(hasCategory({ category: 'nonsense' })).toBe(false);
    expect(hasCategory({})).toBe(false);
  });
  it('without a year of trips nothing counts as long not along', () => {
    expect(tidyQueue({ items, trips: trips.slice(1), today: TODAY }).counts.unused).toBe(0);
  });
});

describe('orderTasks', () => {
  const tasks = ['x', 'y', 'z'].map((key) => ({ key }));
  it('puts skipped tasks at the end and an undone one in front', () => {
    expect(orderTasks(tasks, ['x']).map((t) => t.key)).toEqual(['y', 'z', 'x']);
    expect(orderTasks(tasks, ['x', 'y'], 'z').map((t) => t.key)).toEqual(['z', 'x', 'y']);
    expect(orderTasks(tasks, ['x'], 'x').map((t) => t.key)).toEqual(['x', 'y', 'z']);
  });
});
