// Bereich: Packen
// «Packen lernt» (Noah 30.11.2026): the same kind of trip, leave out from 20 g, take along when missing on 2 of the last 3.
import { describe, it, expect } from 'vitest';
import { kindOf, sameKind, lengthOf } from '../src/lib/pack/kind.js';
import { lernt, missedLike } from '../src/lib/pack/lernt.js';

const day = (n) => new Date(Date.parse('2026-10-09T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const trip = (id, ago, extra = {}) => ({ id, title: `Tour ${id}`, domain: 'bikepacking', startDate: day(-ago), days: 1, entries: [{ itemId: 'pb' }, { itemId: 'cable' }, { itemId: 'jacket' }], ...extra });
const deb = (id, extra = {}) => ({ tripId: id, status: 'done', items: {}, missing: [], ...extra });
const items = [
  { id: 'pb', name: 'Power bank', category: 'elec', weightG: 180, ownership: 'owned' },
  { id: 'cable', name: 'Cable', category: 'elec', weightG: 15, ownership: 'owned' },
  { id: 'jacket', name: 'Rain jacket', category: 'rain', weightG: 210, ownership: 'owned', rain: true },
  { id: 'gloves', name: 'Gloves', category: 'clothing', weightG: 60, ownership: 'owned' },
];
const unused = { pb: 'unused', cable: 'unused' };

describe('kind of trip', () => {
  it('length: 1 day, 2 to 3 days, 4 and more', () => {
    expect([1, 2, 3, 4, 9].map((d) => lengthOf({ days: d }))).toEqual(['day', 'short', 'short', 'long', 'long']);
    expect(sameKind({ domain: 'bikepacking', days: 2 }, { domain: 'bikepacking', days: 3 })).toBe(true);
    expect(sameKind({ domain: 'bikepacking', days: 1 }, { domain: 'bikepacking', days: 3 })).toBe(false);
    expect(kindOf({ days: 1 })).toContain('day');
  });
});

describe('lernt', () => {
  const now = trip('now', -1, { days: 1, status: 'planned' });
  const past = [trip('a', 30), trip('b', 20), trip('c', 10)];
  const debs = [deb('a', { items: unused }), deb('b', { items: unused }), deb('c', { items: unused })];

  it('leaves out what was not used 3 times, from 20 g, never weather items', () => {
    const r = lernt(now, items, [now, ...past], debs);
    expect(r.weg.map((x) => x.itemId)).toEqual(['pb']); // the cable is 15 g, the jacket is a rain item
    expect(r.weg[0].titles.length).toBe(3);
  });

  it('trips of another kind do not count', () => {
    const other = past.map((p) => ({ ...p, days: 5 }));
    expect(lernt(now, items, [now, ...other], debs).weg).toEqual([]);
  });

  it('an item kept on this trip is not suggested again', () => {
    expect(lernt({ ...now, keep: ['pb'] }, items, [now, ...past], debs).weg).toEqual([]);
  });

  it('suggests what was missing on 2 of the last 3 and not what was missing once', () => {
    const d = [deb('a', { missing: [{ name: 'Gloves' }, { name: 'Sunscreen' }] }), deb('b', { missing: [{ name: 'gloves' }] }), deb('c')];
    expect(missedLike(now, [now, ...past], d).map((x) => [x.key, x.n])).toEqual([['gloves', 2]]);
    const r = lernt(now, items, [now, ...past], d, { resolve: (x) => items.find((i) => i.name.toLowerCase() === x.key) ?? null });
    expect(r.dazu.map((x) => x.itemId)).toEqual(['gloves']);
    expect(r.total).toBe(1);
  });

  it('a hidden thing stays hidden, a thing already on the list is not offered', () => {
    const d = [deb('a', { missing: [{ name: 'Gloves' }] }), deb('b', { missing: [{ name: 'Gloves' }] })];
    expect(missedLike(now, [now, ...past], d, { hidden: ['gloves'] })).toEqual([]);
    const r = lernt({ ...now, entries: [...now.entries, { itemId: 'gloves' }] }, items, [now, ...past], d, { resolve: () => items[3] });
    expect(r.dazu).toEqual([]);
  });

  it('shows at most 3 rows in all', () => {
    const many = Array.from({ length: 6 }, (_, i) => ({ id: `x${i}`, name: `Thing ${i}`, category: 'misc', weightG: 100 + i, ownership: 'owned' }));
    const t2 = { ...now, entries: many.map((m) => ({ itemId: m.id })) };
    const hist = past.map((p) => ({ ...p, entries: t2.entries }));
    const d = hist.map((h) => deb(h.id, { items: Object.fromEntries(many.map((m) => [m.id, 'unused'])) }));
    expect(lernt(t2, many, [t2, ...hist], d).weg.length).toBe(3);
  });
});
