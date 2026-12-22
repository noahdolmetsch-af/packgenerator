// Bereich: Packen
import { describe, it, expect } from 'vitest';
import { partsIn, swapSource, isSentence } from '../src/lib/pack/forgotparts.js';

const items = [
  { id: 'a', name: 'Gloves thin', nameDe: 'Handschuhe dünn' },
  { id: 'b', name: 'Gloves warm', nameDe: 'Handschuhe warm' },
  { id: 'c', name: 'Fleece', nameDe: 'Fleece' },
  { id: 'd', name: 'Fleece jacket', nameDe: 'Fleece-Jacke' },
  { id: 'e', name: 'Jacket', nameDe: 'Jacke' },
  { id: 'f', name: 'Pump', nameDe: 'Pumpe' },
  { id: 'i', name: 'Gloves warm (descent)', nameDe: 'Handschuhe warm (Abfahrt)' },
  { id: 'g', name: 'Warmers', nameDe: 'Wärmepads' },
  { id: 'h', name: 'Fleece pullover', nameDe: 'Fleecepulli' },
];
const nm = (i) => i.nameDe;
const S = 'Bizeli zu kalt: wärmere handschuhe und fleece jacke';

describe('4.3 Satz mit Teilen verknüpfen', () => {
  it('finds the parts the sentence names, the most specific first, no subsets', () => {
    expect(partsIn(S, items, nm).map((p) => p.item.id).sort()).toEqual(['b', 'd']);
  });
  it('ignores what stands in brackets', () => {
    expect(partsIn(S, [items.find((i) => i.id === 'i')], nm).map((p) => p.item.id)).toEqual(['i']);
  });
  it('does not take a word that only looks alike (Wärmepads, Fleecepulli)', () => {
    const ids = partsIn(S, items, nm).map((p) => p.item.id);
    expect(ids).not.toContain('g');
    expect(ids).not.toContain('h');
  });
  it('finds nothing for a sentence without a part, or for a short name', () => {
    expect(partsIn('Bizeli zu müde am Schluss gewesen', items, nm)).toEqual([]);
    expect(partsIn('Pumpe', items, nm)).toEqual([]);
  });
  it('a sentence has four words or more', () => {
    expect(isSentence(S)).toBe(true);
    expect(isSentence('Pumpe')).toBe(false);
    expect(isSentence('Handschuhe warm')).toBe(false);
  });
  it('offers the thinner pair as the swap source', () => {
    const by = Object.fromEntries(items.map((i) => [i.id, i]));
    expect(swapSource(by.b, [{ itemId: 'a' }, { itemId: 'f' }], by, nm)).toBe('a');
    expect(swapSource(by.b, [{ itemId: 'b' }, { itemId: 'f' }], by, nm)).toBe(null);
    expect(swapSource(by.d, [{ itemId: 'e' }], by, nm)).toBe(null);
  });
});
