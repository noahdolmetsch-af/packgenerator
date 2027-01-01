// Bereich: Touren
// «Vorschau statt Editor», «Vorlagen vergleichen» und der lesbare Name (Noah «alles verbessern» 01.01.2027): previewOf, compareOf, softParts. Fictional data only.
import { describe, it, expect } from 'vitest';
import { previewOf, compareOf } from '../src/lib/tpl/vorschau.js';
import { softParts } from '../src/lib/tpl/view.js';
import { lang } from '../src/lib/i18n.svelte.js';

lang.v = 'en';
const P = 'test_data_gtp_';
const item = (id, name, g) => ({ id, name: `${P}${name}`, category: 'Clothing', weightG: g, ownership: 'own', domains: ['bikepacking'] });
const ITEMS = [item('a', 'Jacke', 400), item('b', 'Mütze', 60), item('c', 'Zelt', 1800), item('d', 'Kocher', 350), item('e', 'Lampe', 90), item('f', 'Socken', 70), item('g', 'Brille', 30)];
const tpl = (id, extras, blocks = []) => ({ id, name: `${P}${id}`, blocks, extras: extras.map((itemId) => ({ itemId, qty: 1 })), without: {}, slots: {}, qty: {} });

describe('previewOf', () => {
  it('counts the items, adds the weight and names the heaviest first', () => {
    const v = previewOf(tpl('x', ['a', 'b', 'c', 'd', 'e', 'f', 'g']), ITEMS, []);
    expect(v.n).toBe(7);
    expect(v.g).toBe(2800);
    expect(v.heavy.map((h) => h.id)).toEqual(['c', 'a', 'd', 'e', 'f']);
    expect(v.single).toBe(7);
  });
  it('leaves out an item that is gone and one without weight', () => {
    const items = [...ITEMS.slice(0, 2), { ...item('z', 'Weg', 100), ownership: 'gone' }, { ...item('y', 'Leicht', 0), weightG: null }];
    const v = previewOf(tpl('x', ['a', 'b', 'z', 'y']), items, []);
    expect(v.n).toBe(3);
    expect(v.heavy.map((h) => h.id)).toEqual(['a', 'b']);
  });
});

describe('compareOf', () => {
  it('lists what only one of the two holds and counts what both hold', () => {
    const d = compareOf(tpl('x', ['a', 'b', 'c']), tpl('y', ['b', 'c', 'd']), ITEMS, []);
    expect(d.both).toBe(2);
    expect(d.onlyA).toEqual([`${P}Jacke`]);
    expect(d.onlyB).toEqual([`${P}Kocher`]);
    expect(d.exact).toBe(false);
  });
  it('says exact for the same items', () => {
    expect(compareOf(tpl('x', ['a', 'b']), tpl('y', ['b', 'a']), ITEMS, []).exact).toBe(true);
  });
  it('names the blocks only one of them has', () => {
    const d = compareOf(tpl('x', [], ['standard', 'u-a']), tpl('y', [], ['standard']), ITEMS, [{ key: 'u-a', name: `${P}Regen` }]);
    expect(d.blocksA).toEqual([`${P}Regen`]);
    expect(d.blocksB).toEqual([]);
    expect(d.exact).toBe(false);
  });
});

describe('softParts: where a long name may break', () => {
  it('breaks after a slash and between words written together, the text stays', () => {
    const parts = softParts('WinterRideWithRain/Snow');
    expect(parts).toEqual(['Winter', 'Ride', 'With', 'Rain/', 'Snow']);
    expect(parts.join('')).toBe('WinterRideWithRain/Snow');
  });
  it('leaves a normal name in one piece', () => {
    expect(softParts('Daily commute')).toEqual(['Daily commute']);
  });
});
