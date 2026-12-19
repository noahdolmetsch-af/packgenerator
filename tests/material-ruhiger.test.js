// Bereich: Material
// Klicktest Material 18.12.2026 (B8): a search finds the things with the word in their own name first.
import { describe, it, expect } from 'vitest';
import { nameHit, rankByName } from '../src/lib/gear.js';

const wear = { key: 'rain', name: 'Rain & cold', items: [{ id: 'a', name: 'test_data_gtp_ Windvest', category: 'rain' }, { id: 'b', name: 'test_data_gtp_ Rain jacket', category: 'rain' }] };
const cook = { key: 'cook', name: 'Cooking', items: [{ id: 'c', name: 'test_data_gtp_ Rain cover for stove', category: 'cook' }] };

describe('nameHit', () => {
  it('looks only at the item itself', () => {
    expect(nameHit(wear.items[1], 'rain')).toBe(true);
    expect(nameHit(wear.items[0], 'rain')).toBe(false);
    expect(nameHit(wear.items[0], '  ')).toBe(false);
  });
});

describe('rankByName', () => {
  it('puts name hits first inside a group and groups with name hits first', () => {
    const out = rankByName([{ ...wear, items: [wear.items[0], wear.items[1]] }, cook], 'rain');
    expect(out.map((g) => g.key)).toEqual(['rain', 'cook']);
    expect(out[0].items.map((i) => i.id)).toEqual(['b', 'a']);
    const cat = rankByName([{ key: 'x', name: 'X', items: [{ id: 'z', name: 'Zelt' }] }, { key: 'y', name: 'Y', items: [{ id: 'k', name: 'Kocher' }] }], 'kocher');
    expect(cat.map((g) => g.key)).toEqual(['y', 'x']);
  });
  it('changes nothing without a search text or without a name hit', () => {
    const groups = [wear, cook];
    expect(rankByName(groups, '')).toBe(groups);
    expect(rankByName(groups, 'cold')).toBe(groups);
  });
});
