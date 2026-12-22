// Bereich: Packen
import { describe, it, expect } from 'vitest';
import { doublesOf, mergeDoubles } from '../src/lib/pack/doppelt.js';

const items = {
  a: { id: 'a', name: 'Reflexweste' },
  b: { id: 'b', name: 'reflexweste ' },
  c: { id: 'c', name: 'Pumpe' },
  d: { id: 'd', name: 'Thermohose' },
  e: { id: 'e', name: 'Thermohose' },
};
const trip = { entries: [{ itemId: 'a', qty: 1, packed: false }, { itemId: 'b', qty: 2, packed: true }, { itemId: 'c', qty: 1 }, { itemId: 'd', qty: 1 }, { itemId: 'e', qty: 1 }] };

describe('3.3 Doppeltes zusammenführen', () => {
  it('finds the same name twice, the packed one stays, else the first', () => {
    expect(doublesOf(trip, items)).toEqual([
      { name: 'Reflexweste', keep: 'b', drop: ['a'] },
      { name: 'Thermohose', keep: 'd', drop: ['e'] },
    ]);
  });
  it('finds nothing in a list without doubles, and ignores one piece twice', () => {
    expect(doublesOf({ entries: [{ itemId: 'c' }, { itemId: 'a' }] }, items)).toEqual([]);
    expect(doublesOf({ entries: [{ itemId: 'a' }, { itemId: 'a' }] }, items)).toEqual([]);
  });
  it('merges: the others leave the list, the kept entry is packed and keeps the biggest amount', () => {
    const out = mergeDoubles(trip.entries, doublesOf(trip, items));
    expect(out.map((e) => e.itemId)).toEqual(['b', 'c', 'd']);
    expect(out[0]).toMatchObject({ packed: true, qty: 2 });
  });
});
