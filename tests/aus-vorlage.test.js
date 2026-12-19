// Bereich: Touren
// «Aus Vorlage» (Noah «Ja, so umsetzen» 19.12.2026): only the person's own changes against the template count.
import { describe, it, expect } from 'vitest';
import { tplChanges } from '../src/lib/tpl/abweichung.js';

const items = [
  { id: 'A', name: 'test_data_gtp_ A' },
  { id: 'B', name: 'test_data_gtp_ B' },
  { id: 'C', name: 'test_data_gtp_ C' },
  { id: 'W', name: 'test_data_gtp_ Jersey', role: 'worn' },
  { id: 'X', name: 'test_data_gtp_ Rain jacket' },
];
const tpl = { id: 'tpl', name: 'test_data_gtp_ Day', entries: [{ itemId: 'A', slot: 'top', qty: 1 }, { itemId: 'B', slot: 'top', qty: 1 }, { itemId: 'W', slot: 'body', qty: 1 }] };

describe('tplChanges', () => {
  it('no template or no trip: nothing', () => {
    expect(tplChanges(null, tpl, items).n).toBe(0);
    expect(tplChanges({ entries: [] }, null, items).n).toBe(0);
  });
  it('the same list: no change', () => {
    expect(tplChanges({ entries: tpl.entries }, tpl, items)).toEqual({ added: [], removed: [], n: 0 });
  });
  it('an own item added and one taken out count', () => {
    const trip = { entries: [{ itemId: 'A' }, { itemId: 'W' }, { itemId: 'C' }] };
    expect(tplChanges(trip, tpl, items)).toEqual({ added: ['C'], removed: ['B'], n: 2 });
  });
  it('what the weather brought and a worn layer it swapped do not count', () => {
    const trip = { entries: [{ itemId: 'A' }, { itemId: 'B' }, { itemId: 'X', src: 'context' }] };
    expect(tplChanges(trip, tpl, items).n).toBe(0);
  });
  it('an entry of an item that no longer exists does not count', () => {
    const trip = { entries: [...tpl.entries, { itemId: 'gone' }] };
    expect(tplChanges(trip, tpl, items).n).toBe(0);
  });
});
