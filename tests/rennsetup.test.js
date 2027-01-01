// Bereich: Touren
// «Rennsetups» und «Bestes Material» (Noah «1a 2a 3a 4a 5a» 01.01.2027): the rules of the parts of a setup, of the cards and of the template made from a setup.
import { describe, it, expect } from 'vitest';
import { newTeil, teileOf, withTeil, withoutTeil, moveTeil, copyTeil, byBag, byArea, bagsOf, gramsOf, matchGear, templateFromSetup, exampleSetup, MAX_TEILE } from '../src/lib/rennsetup/teile.js';
import { BEREICHE, bereichOfCategory, categoryOfBereich, isBereich } from '../src/lib/bestes/bereiche.js';
import { newCard, cardsOf, inArea, upsertCard, dropCard, moveCard, copyCard, stateOf, itemFromCard, withOwnership, exampleCard } from '../src/lib/bestes/karten.js';
import { STD_CATEGORIES } from '../src/lib/gear.js';

const item = (id, name, ownership = 'owned') => ({ id, name, ownership, category: 'sleep', domains: ['bikepacking'], sets: [], qty: 1 });

describe('the eight areas', () => {
  it('are the eight Noah named and cover only categories of Material', () => {
    expect(BEREICHE.map((b) => b.key)).toEqual(['sleep', 'cook', 'clothes', 'bags', 'elec', 'hyg', 'repair', 'ride']);
    const cats = STD_CATEGORIES.map((c) => c.key);
    for (const b of BEREICHE) {
      for (const c of b.cats) expect(cats).toContain(c);
      expect(b.cats).toContain(b.make);
    }
  });
  it('give every category at most one area', () => {
    const all = BEREICHE.flatMap((b) => b.cats);
    expect(new Set(all).size).toBe(all.length);
    expect(bereichOfCategory('light')).toBe('elec');
    expect(bereichOfCategory('onbike')).toBe('ride');
    expect(bereichOfCategory('food')).toBe(null);
    expect(categoryOfBereich('repair')).toBe('tools');
    expect(isBereich('nope')).toBe(false);
  });
});

describe('the parts of a setup', () => {
  const link = { id: 'l1', title: 'Race', teile: [] };
  const a = newTeil({ name: ' Tent ', bag: 'Saddle bag', area: 'sleep', g: '850' }, { id: 'a' });
  const b = newTeil({ name: 'Pump', bag: 'Frame bag', area: 'nope', g: 'x' }, { id: 'b' });
  const c = newTeil({ name: 'Mat', bag: 'Saddle bag', area: 'sleep', g: 400 }, { id: 'c' });
  it('clean what was typed', () => {
    expect(a).toMatchObject({ name: 'Tent', bag: 'Saddle bag', area: 'sleep', g: 850 });
    expect(b).toMatchObject({ area: '', g: null });
  });
  it('add, change, move, copy and delete without touching the other parts', () => {
    let l = [a, b, c].reduce(withTeil, link);
    expect(teileOf(l)).toHaveLength(3);
    l = withTeil(l, { ...a, name: 'Tent 2' });
    expect(teileOf(l).find((x) => x.id === 'a').name).toBe('Tent 2');
    l = moveTeil(l, 'b', 'Handlebar bag');
    expect(teileOf(l).find((x) => x.id === 'b').bag).toBe('Handlebar bag');
    l = copyTeil(l, 'c', { newId: 'c2' });
    expect(teileOf(l).map((x) => x.id)).toEqual(['a', 'b', 'c', 'c2']);
    l = withoutTeil(l, 'c2');
    expect(teileOf(l)).toHaveLength(3);
    expect(l.title).toBe('Race');
  });
  it('stop at the maximum', () => {
    let l = { id: 'x' };
    for (let i = 0; i < MAX_TEILE + 5; i++) l = withTeil(l, newTeil({ name: `p${i}` }, { id: `p${i}` }));
    expect(teileOf(l)).toHaveLength(MAX_TEILE);
  });
  it('ignore a setting that holds anything', () => {
    expect(teileOf({ teile: 'x' })).toEqual([]);
    expect(teileOf({ teile: [null, { id: 'q' }, { id: 'r', name: 'Ok' }] })).toHaveLength(1);
    expect(teileOf(null)).toEqual([]);
  });
  it('group by bag in the order they appear, loose parts last, with grams', () => {
    const g = byBag([a, b, c, newTeil({ name: 'Loose' }, { id: 'l' })]);
    expect(g.map((x) => x.bag)).toEqual(['Saddle bag', 'Frame bag', '']);
    expect(g[0]).toMatchObject({ g: 1250, missing: 0 });
    expect(g[1]).toMatchObject({ g: 0, missing: 1 });
    expect(bagsOf([a, b, c])).toEqual(['Saddle bag', 'Frame bag']);
  });
  it('group by area in the order of the eight, no area last', () => {
    const g = byArea([b, c, a]);
    expect(g.map((x) => x.area)).toEqual(['sleep', '']);
    expect(gramsOf([a, c])).toEqual({ g: 1250, missing: 0 });
  });
  it('the example is made up and has parts in several bags and areas', () => {
    const ex = exampleSetup();
    expect(teileOf(ex).length).toBeGreaterThan(3);
    expect(byBag(teileOf(ex)).length).toBeGreaterThan(1);
    expect(ex.url).toBe('');
  });
});

describe('what you have', () => {
  const teile = [newTeil({ name: 'Tent' }, { id: '1' }), newTeil({ name: 'Stove' }, { id: '2' }), newTeil({ name: 'Mat' }, { id: '3' }), newTeil({ name: 'Bell' }, { id: '4' })];
  const items = [item('i1', 'tent'), item('i2', 'Stove', 'wishlist'), item('i3', 'Mat', 'gone')];
  it('sorts the parts into have, wishlist and missing, by name without case', () => {
    const m = matchGear(teile, items);
    expect(m.have.map((x) => x.teil.id)).toEqual(['1']);
    expect(m.wish.map((x) => x.teil.id)).toEqual(['2']);
    expect(m.missing.map((x) => x.id)).toEqual(['3', '4']);
  });
  it('makes a template of what you have: no block, named after the setup, a free name', () => {
    const link = { id: 'l1', title: 'Race', teile };
    const { tpl, n } = templateFromSetup(link, items, [{ name: 'Race' }], { id: 't1', now: '2027-01-01T00:00:00Z' });
    expect(n).toBe(1);
    expect(tpl.name).toBe('Race 2');
    expect(tpl.blocks).toEqual([]);
    expect(tpl.extras.map((x) => x.itemId)).toEqual(['i1']);
    expect(tpl.entries.map((x) => x.itemId)).toEqual(['i1']);
    expect(tpl.fromSetup).toBe('l1');
  });
  it('makes nothing when none of the parts is in Material', () => {
    const { n } = templateFromSetup({ id: 'l', title: 'X', teile }, [], [], { id: 't' });
    expect(n).toBe(0);
  });
});

describe('the cards of the best pieces', () => {
  const a = newCard({ area: 'sleep', name: 'Tent', url: 'shop.example/tent', g: '850', priceChf: '499,5' }, { id: 'a', now: '2027-01-01T10:00:00Z' });
  it('complete the address, read numbers with a comma and fall back to the site', () => {
    expect(a).toMatchObject({ url: 'https://shop.example/tent', g: 850, priceChf: 499.5, itemId: null });
    expect(newCard({ area: 'nope', name: '', url: 'https://www.shop.example/x' }, { id: 'b' })).toMatchObject({ area: 'sleep', name: 'shop.example' });
  });
  it('are added, changed, copied, moved and deleted one at a time', () => {
    let l = upsertCard([], a);
    l = upsertCard(l, { ...a, name: 'Tent 2' });
    expect(l).toHaveLength(1);
    expect(l[0].name).toBe('Tent 2');
    l = copyCard(l, 'a', { newId: 'a2' });
    l = moveCard(l, 'a2', 'cook');
    expect(inArea(l, 'cook').map((c) => c.id)).toEqual(['a2']);
    expect(inArea(l, 'sleep').map((c) => c.id)).toEqual(['a']);
    expect(dropCard(l, 'a')).toHaveLength(1);
    expect(moveCard(l, 'a', 'nope')[0].area).toBe('sleep');
  });
  it('clean a setting that holds anything', () => {
    expect(cardsOf('x')).toEqual([]);
    expect(cardsOf([null, { id: 'z', area: 'nope', name: 'x' }, a])).toHaveLength(1);
  });
  it('read their state from Material: own piece first, else the same name', () => {
    const owned = item('i1', 'Tent');
    const wished = item('i2', 'Tent', 'wishlist');
    expect(stateOf(a, [])).toEqual({ state: null, item: null });
    expect(stateOf(a, [owned]).state).toBe('owned');
    expect(stateOf(a, [wished]).state).toBe('wish');
    expect(stateOf({ ...a, itemId: 'i2' }, [owned, wished]).state).toBe('wish');
    expect(stateOf({ ...a, itemId: 'gone' }, [owned]).state).toBe('owned');
    expect(stateOf(a, [item('i3', 'Tent', 'gone')]).state).toBe(null);
  });
  it('make the piece in Material with weight, category of the area and the link in its note', () => {
    const wish = itemFromCard({ ...a, note: 'light' }, false, [], '2027-01-01T10:00:00Z');
    expect(wish).toMatchObject({ name: 'Tent', ownership: 'wishlist', weightG: 850, category: 'sleep', priceChf: 499.5 });
    expect(wish.note).toContain('https://shop.example/tent');
    expect(wish.note).toContain('CHF 499.5');
    const own = itemFromCard(newCard({ area: 'repair', name: 'Pump' }, { id: 'p' }), true, [wish]);
    expect(own).toMatchObject({ ownership: 'owned', category: 'tools' });
    expect(own.id).not.toBe(wish.id);
    expect(withOwnership(wish, true).ownership).toBe('owned');
  });
  it('have a made-up example', () => {
    expect(exampleCard().id).toBe('beispiel');
  });
});
