// Bereich: Heute
// «Lieblingsteile» bei den Favoriten (Noah 13.12.2026, Navigationstest, Vorschlag 9): the starred things of the gear, read only. Fictional data.
import { describe, it, expect } from 'vitest';
import { lieblingsteile, MAX_TEILE } from '../src/lib/quick/lieblingsteile.js';

const item = (id, name, extra = {}) => ({ id, name, category: 'onbike', ownership: 'owned', favorite: true, ...extra });
const items = [
  item('a', 'Alpha jacket'),
  item('b', 'Beta gloves'),
  item('c', 'Gamma cap'),
  item('d', 'Delta socks'),
  item('e', 'Epsilon bottle'),
  item('f', 'Zeta bell'),
  item('g', 'No star', { favorite: null }),
  item('h', 'Wish list star', { ownership: 'wishlist' }),
  item('i', 'Gone star', { ownership: 'gone' }),
];
const trips = [
  { id: 't1', startDate: '2026-11-01', entries: [{ itemId: 'f' }, { itemId: 'a' }] },
  { id: 't2', startDate: '2026-12-01', entries: [{ itemId: 'e' }] },
  { id: 't3', startDate: '2026-12-20', entries: [{ itemId: 'b' }] }, // in the future: does not count
];

describe('lieblingsteile', () => {
  it('counts the starred things of the gear once, without the wishlist, gone things and things without a star', () => {
    expect(lieblingsteile(items, trips, '2026-12-13').total).toBe(6);
  });
  it('shows the last taken first, then by name, and at most five', () => {
    const g = lieblingsteile(items, trips, '2026-12-13');
    expect(MAX_TEILE).toBe(5);
    expect(g.rows.map((r) => r.item.id)).toEqual(['e', 'a', 'f', 'b', 'd']);
    expect(g.rows[0].last).toBe('2026-12-01');
    expect(g.rows[3].last).toBeNull();
  });
  it('is empty without a star and without things', () => {
    expect(lieblingsteile([item('x', 'x', { favorite: null })], [], '2026-12-13')).toEqual({ total: 0, rows: [] });
    expect(lieblingsteile(undefined, undefined, '2026-12-13')).toEqual({ total: 0, rows: [] });
  });
});
