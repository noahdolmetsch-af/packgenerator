// Bereich: Velos und Pflege
// Werkstatt-Seite, zweite Runde (Noah «4c» 01.01.2027): what the visits cost in one place, the refunds still to come, the visits without a receipt photo.
import { describe, it, expect } from 'vitest';
import { yearCosts, openRefunds, withoutReceipt } from '../src/lib/werkstatt/kosten.js';

const v = (id, bikeId, date, totalChf, extra = {}) => ({ id, bikeId, date, totalChf, parts: [], photos: [], ...extra });

describe('yearCosts', () => {
  const visits = [v('a', 'b1', '2026-05-01', 100), v('b', 'b2', '2026-06-01', 250), v('c', 'b1', '2026-07-01', 50), v('d', 'b1', '2025-01-01', 999), v('e', 'b2', '2026-08-01', null)];
  it('adds the running year up per bike, the biggest first', () => {
    const c = yearCosts(visits, '2026-10-09');
    expect(c.year).toBe('2026');
    expect(c.byBike).toEqual([{ bikeId: 'b2', chf: 250 }, { bikeId: 'b1', chf: 150 }]);
    expect(c.total).toBe(400);
  });
  it('shows the year before while the new year is still empty (1 January)', () => {
    const c = yearCosts(visits, '2027-01-01');
    expect(c.year).toBe('2026');
    expect(c.total).toBe(400);
  });
  it('stays on the running year when neither year has a price', () => {
    const c = yearCosts([v('x', 'b1', '2020-01-01', 10)], '2027-01-01');
    expect(c).toEqual({ year: '2027', total: 0, byBike: [] });
  });
});

describe('openRefunds', () => {
  it('lists the noted refunds that have not come, the oldest first', () => {
    const list = openRefunds([
      v('a', 'b1', '2026-08-01', 100, { refund: { chf: 80, from: 'Versicherung', got: false } }),
      v('b', 'b1', '2026-05-01', 100, { refund: { chf: 40, from: '', got: false } }),
      v('c', 'b1', '2026-06-01', 100, { refund: { chf: 30, from: 'Garantie', got: true } }),
      v('d', 'b1', '2026-07-01', 100),
      v('e', 'b1', '2026-09-01', 100, { refund: { chf: null, from: 'x', got: false } }),
    ]);
    expect(list.map((x) => [x.visit.id, x.chf, x.from])).toEqual([['b', 40, ''], ['a', 80, 'Versicherung']]);
  });
});

describe('withoutReceipt', () => {
  it('counts the visits with no photo', () => {
    expect(withoutReceipt([v('a', 'b', '2026-01-01', 1, { photos: ['x'] }), v('b', 'b', '2026-01-02', 1), v('c', 'b', '2026-01-03', 1, { photos: [] })]).map((x) => x.id)).toEqual(['b', 'c']);
  });
});
