// Bereich: Gipfelbuch und Rückblick
// «Was war dabei» (Noah 18.12.2026 «1b 2a 3a 4a»): the list of one tour with photos, and the tours of one item.
import { describe, it, expect } from 'vitest';
import { snapOf, tripsWith } from '../src/lib/dabei/dabei.js';

const P = 'test_data_gtp_';
const items = [
  { id: 'A', name: 'Head light', nameDe: 'Stirnlampe', weightG: 90, category: 'light', photo: 'data:image/jpeg;base64,TODAY-A' },
  { id: 'B', name: 'Arm warmers', nameDe: 'Armlinge', weightG: 120, category: 'onbike' },
  { id: 'C', name: 'Pump', weightG: 150, category: 'tools' },
];
const trip = (extra = {}) => ({ id: `${P}t1`, title: 'Napf', startDate: '2026-10-06', entries: [{ itemId: 'A', slot: 'seat', qty: 1 }, { itemId: 'B', slot: 'seat', qty: 2 }, { itemId: 'C', slot: 'top', qty: 1 }], setup: {}, ...extra });

describe('snapOf: the list of one tour', () => {
  it('a tour without a saved Rückblick is built from its list and today\'s photos, state unknown', () => {
    const s = snapOf(trip(), null, items);
    expect(s.kept).toBe(false);
    expect(s.n).toBe(3);
    expect(s.photos).toBe(1);
    const a = s.bags[0].items[0];
    expect(a).toMatchObject({ id: 'A', photo: 'data:image/jpeg;base64,TODAY-A', category: 'light', state: null });
    expect(s.bags[0].items[1]).toMatchObject({ id: 'B', qty: 2, photo: '' });
  });
  it('a saved Rückblick keeps its list and its tiny photos, also when the item changes later', () => {
    const kept = [{ slot: 'seat', name: 'Saddle bag', g: 90, n: 1, items: [{ id: 'A', name: 'Old name', nameDe: null, g: 90, qty: 1, photo: 'data:image/jpeg;base64,KEPT-A' }] }];
    const d = { tripId: trip().id, status: 'done', packed: kept, items: {}, gearAnswer: 'all' }; // «Ja, alles» (Noah «1a» 19.12.2026)
    const s = snapOf(trip(), d, items.map((i) => ({ ...i, photo: 'data:image/jpeg;base64,NEW' })));
    expect(s.kept).toBe(true);
    expect(s.n).toBe(1);
    expect(s.bags[0].items[0]).toMatchObject({ name: 'Old name', photo: 'data:image/jpeg;base64,KEPT-A', state: 'used' });
  });
  it('a saved Rückblick without an answer about the gear marks nothing (Noah «1a» 19.12.2026)', () => {
    const kept = [{ slot: 'seat', name: 'Saddle bag', g: 90, n: 1, items: [{ id: 'A', name: 'Head light', g: 90, qty: 1 }] }];
    const s = snapOf(trip(), { tripId: trip().id, status: 'done', packed: kept, items: {} }, items);
    expect(s.bags[0].items[0].state).toBe(null);
  });
  it('a kept item without a tiny photo shows today\'s photo; «unused» comes from the Rückblick', () => {
    const kept = [{ slot: 'seat', name: 'Saddle bag', g: 90, n: 1, items: [{ id: 'A', name: 'Head light', g: 90, qty: 1 }] }];
    const s = snapOf(trip(), { tripId: trip().id, status: 'done', packed: kept, items: { A: 'unused' } }, items);
    expect(s.bags[0].items[0]).toMatchObject({ photo: 'data:image/jpeg;base64,TODAY-A', state: 'unused' });
  });
  it('a draft or an empty kept list does not count as kept', () => {
    expect(snapOf(trip(), { status: 'draft', packed: [{ slot: 'x', items: [] }], items: {} }, items).kept).toBe(false);
    expect(snapOf(trip(), { status: 'done', packed: [], items: {} }, items).kept).toBe(false);
  });
  it('an item that is gone from the gear is left out of a built list, not of a kept one', () => {
    const s = snapOf(trip({ entries: [{ itemId: 'gone', slot: 'seat', qty: 1 }, { itemId: 'A', slot: 'seat', qty: 1 }] }), null, items);
    expect(s.n).toBe(1);
  });
});

describe('tripsWith: the tours of one item', () => {
  const t1 = trip({ id: `${P}t1`, title: 'Napf', startDate: '2026-10-06' });
  const t2 = trip({ id: `${P}t2`, title: 'Gotthard', startDate: '2026-09-01', entries: [{ itemId: 'B', slot: 'seat', qty: 1 }] });
  const t3 = trip({ id: `${P}t3`, title: 'Spaeter', startDate: '2027-01-01' });
  const t4 = trip({ id: `${P}t4`, title: 'Weg', startDate: '2026-08-01', skipped: true });
  const debriefs = [
    { tripId: t1.id, status: 'done', items: { A: 'unused' }, packed: [{ slot: 'seat', name: 's', items: [{ id: 'A' }] }] },
    { tripId: t2.id, status: 'done', items: {}, gearAnswer: 'all' },
    { tripId: t3.id, status: 'draft', items: {} },
  ];
  it('newest first, with used or not used from the Rückblick, nothing for a tour without one', () => {
    const r = tripsWith('A', [t2, t1, t3, t4], debriefs, '2026-12-18');
    expect(r.map((x) => [x.title, x.state, x.kept])).toEqual([['Napf', 'unused', true]]);
    const b = tripsWith('B', [t1, t2], debriefs, '2026-12-18');
    expect(b.map((x) => [x.title, x.state, x.kept])).toEqual([['Gotthard', 'used', false]]);
  });
  it('a tour in the future or skipped is not listed; a tour without a Rückblick has no state', () => {
    expect(tripsWith('A', [t3, t4], [], '2026-12-18')).toEqual([]);
    expect(tripsWith('A', [t1], [], '2026-12-18').map((x) => x.state)).toEqual([null]);
  });
  it('a kept list decides, also when the tour\'s list changed later', () => {
    const changed = { ...t1, entries: [{ itemId: 'C', slot: 'top', qty: 1 }] };
    expect(tripsWith('A', [changed], debriefs, '2026-12-18')).toHaveLength(1);
    expect(tripsWith('C', [changed], debriefs, '2026-12-18')).toHaveLength(0);
  });
});
