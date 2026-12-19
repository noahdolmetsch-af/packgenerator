// Bereich: Packen
// «Wisch-Stapel» (Noah «1-5a» 19.12.2026, docs/decisions/ux-mutiger.md): which items come as cards, which way a card was thrown,
// the arrow keys and the bags to choose from. Fictional data only.
import { describe, it, expect } from 'vitest';
import { stackCards, throwOf, keyThrow, otherBags, STACK_LINE } from '../src/lib/pack/stapel.js';

const steps = [
  { key: 'seat', title: 'Seat pack', entries: [{ itemId: 'a', qty: 1, packed: true }, { itemId: 'b', qty: 2, packed: false }] },
  { key: 'bar', title: 'Front roll', entries: [{ itemId: 'c', packed: false }, { itemId: 'b', packed: false }] },
];

describe('the card stack of the packing day', () => {
  it('shows every item not packed yet, bag by bag, each once', () => {
    expect(stackCards(steps)).toEqual([
      { itemId: 'b', key: 'seat', bag: 'Seat pack', qty: 2 },
      { itemId: 'c', key: 'bar', bag: 'Front roll', qty: 1 },
    ]);
    expect(stackCards([])).toEqual([]);
  });
  it('knows the way of a throw: right in, left at home, up another bag, a short move snaps back', () => {
    expect(throwOf(STACK_LINE, 0)).toBe('in');
    expect(throwOf(-STACK_LINE - 20, 30)).toBe('home');
    expect(throwOf(20, -STACK_LINE - 5)).toBe('bag');
    expect(throwOf(STACK_LINE - 1, 0)).toBe(null);
    expect(throwOf(40, 60)).toBe(null); // downwards never counts
  });
  it('the arrow keys do the same', () => {
    expect(keyThrow('ArrowRight')).toBe('in');
    expect(keyThrow('ArrowLeft')).toBe('home');
    expect(keyThrow('ArrowUp')).toBe('bag');
    expect(keyThrow('Enter')).toBe(null);
  });
  it('offers the other bags of the trip, then the empty ones, never the own bag twice', () => {
    expect(otherBags('seat', steps, [{ key: 'frame', title: 'Frame bag' }, { key: 'bar', title: 'Front roll' }])).toEqual([
      { key: 'bar', title: 'Front roll' },
      { key: 'frame', title: 'Frame bag' },
    ]);
  });
});
