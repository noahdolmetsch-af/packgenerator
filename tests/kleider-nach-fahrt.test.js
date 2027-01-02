// Bereich: Kleider
// «Was hattest du an?» (Noah «1-5a» 01.01.2027): the logic of src/lib/touren/kleider.js with fictional pieces (test_data_gtp_).
import { describe, it, expect } from 'vitest';
import { clothesOn, byZone, similarClothes, withClothes, swapWorn, takeOff, missedChoices, pieceNamed, wishFromName, rekept, clothEntry } from '../src/lib/touren/kleider.js';
import { entriesFor } from '../src/lib/touren/tourgear.js';

const P = 'test_data_gtp_';
const piece = (id, name, f = {}) => ({ id: `${P}${id}`, name: `${P}${name}`, category: 'onbike', weightG: 100, qty: 1, ownership: 'owned', defaultBag: 'top', domains: ['bikepacking'], ...f });
const ITEMS = [
  piece('cap', 'Velokappe', { layer: 'accessory', zone: 'head', tempMin: 8, tempMax: 24 }),
  piece('shirt', 'Trikot kurz', { layer: 'base', zone: 'torso', tempMin: 15, tempMax: 30 }),
  piece('long', 'Trikot lang', { layer: 'base', zone: 'torso', tempMin: 5, tempMax: 15 }),
  piece('vest', 'Windweste', { layer: 'outer', zone: 'torso', tempMin: 4, tempMax: 18 }),
  piece('glovesS', 'Handschuhe duenn', { layer: 'accessory', zone: 'hands', tempMin: 6, tempMax: 16 }),
  piece('shades', 'Sonnenbrille', { layer: 'accessory', zone: 'eyes', tempMin: 5, tempMax: 35 }),
  piece('old', 'Altes Trikot', { layer: 'base', zone: 'torso', ownership: 'gone' }),
  piece('bottle', 'Flasche', { category: 'bottles' }),
];
const byId = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
const id = (n) => `${P}${n}`;
const on = (n, slot = 'body') => ({ itemId: id(n), slot, qty: 1, packed: true });
const trip = (tid, day, entries, wx = { min: 8, max: 12, rain: 'none' }, f = {}) => ({ id: tid, title: tid, startDate: day, days: 1, wx, entries, ...f });

describe('the clothes of a list', () => {
  it('splits worn and bag, head to feet, and leaves out what is no clothing or gone', () => {
    const c = clothesOn([on('vest'), on('cap'), on('long'), on('shirt', 'top'), on('bottle', 'top'), on('old')], byId);
    expect(c.worn.map((r) => r.item.id)).toEqual([id('cap'), id('long'), id('vest')]);
    expect(c.bag.map((r) => r.item.id)).toEqual([id('shirt')]);
    expect(byZone(c.worn).map((g) => g.zone)).toEqual(['head', 'upper']);
  });
});

describe('the suggestion: the last ride in similar weather', () => {
  const target = trip('now', '2027-01-01', [], { min: 7, max: 11, rain: 'none' });
  const a = trip('a', '2026-12-10', [on('cap'), on('long'), on('glovesS'), on('vest', 'top')], { min: 6, max: 12, rain: 'none' });
  const b = trip('b', '2026-12-20', [on('cap'), on('shirt')], { min: 20, max: 26, rain: 'none' });
  const c = trip('c', '2026-12-28', [on('cap'), on('long')], { min: 9, max: 12, rain: 'none' });
  const c2 = trip('c2', '2026-12-29', [on('cap'), on('long')], { min: 6, max: 12, rain: 'none' });
  it('takes the closest ride, the newest on a tie, with worn and bag apart', () => {
    expect(similarClothes(target, [a, b, c], byId, { today: '2027-01-01' }).trip.id).toBe('a');
    expect(similarClothes(target, [a, b, c, c2], byId, { today: '2027-01-01' }).trip.id).toBe('c2');
    expect(similarClothes(target, [a, b], byId, { today: '2027-01-01' })).toMatchObject({ worn: [id('cap'), id('long'), id('glovesS')], bag: [id('vest')] });
  });
  it('is null without a similar ride, without weather, for itself and for a cancelled ride', () => {
    expect(similarClothes(target, [b], byId, { today: '2027-01-01' })).toBeNull();
    expect(similarClothes({ entries: [] }, [a], byId)).toBeNull();
    expect(similarClothes(target, [{ ...a, skipped: true }], byId, { today: '2027-01-01' })).toBeNull();
    expect(similarClothes({ ...target, id: 'a' }, [a], byId, { self: 'a', today: '2027-01-01' })).toBeNull();
  });
  it('counts a wet ride against a dry one as further away', () => {
    const wet = trip('w', '2026-12-29', [on('cap')], { min: 8, max: 12, rain: 'rain' });
    const s = similarClothes(target, [wet, a], byId, { today: '2027-01-01' });
    expect(s.trip.id).toBe('a');
  });
});

describe('choosing and changing', () => {
  it('puts a new worn piece on the body and a bag piece into its bag, never the body', () => {
    const next = withClothes([on('bottle', 'top')], { worn: [id('cap')], bag: [id('vest')] }, byId);
    expect(next.find((e) => e.itemId === id('cap')).slot).toBe('body');
    expect(next.find((e) => e.itemId === id('vest')).slot).toBe('top');
    expect(clothEntry(piece('x', 'X', { defaultBag: 'body' }), 'bag').slot).toBe('top');
    expect(next.some((e) => e.itemId === id('bottle'))).toBe(true);
  });
  it('moves a piece of the bag to the body', () => {
    const next = withClothes([on('vest', 'top')], { worn: [id('vest')] }, byId);
    expect(next).toHaveLength(1);
    expect(next[0].slot).toBe('body');
  });
  it('swaps a worn piece and keeps where and whether it was packed; takes one off', () => {
    const swapped = swapWorn([{ ...on('shirt'), packed: true }], id('shirt'), id('long'));
    expect(swapped).toEqual([expect.objectContaining({ itemId: id('long'), slot: 'body', packed: true, swappedFrom: id('shirt') })]);
    expect(takeOff([on('cap'), on('long')], id('cap')).map((e) => e.itemId)).toEqual([id('long')]);
  });
  it('a ride made into a trip gets its worn pieces on the body (entriesFor)', () => {
    const e = entriesFor([id('cap'), id('vest')], [], ITEMS, [id('cap')], [id('vest')]);
    expect(e.map((x) => [x.itemId, x.slot])).toEqual([[id('cap'), 'body'], [id('vest'), 'top']]);
  });
});

describe('what did you miss: pieces of the wardrobe that were not along', () => {
  const t1 = trip('t', '2027-01-01', [on('cap'), on('long')], { min: 7, max: 11, rain: 'none' });
  it('puts places where nothing was worn first (no gloves: the gloves first), not what is along or gone or no clothing', () => {
    const rows = missedChoices(t1, ITEMS);
    const ids = rows.map((r) => r.item.id);
    expect(ids.slice(0, 2).sort()).toEqual([id('glovesS'), id('shades')].sort());
    expect(ids).not.toContain(id('cap'));
    expect(ids).not.toContain(id('old'));
    expect(ids).not.toContain(id('bottle'));
  });
  it('leaves out what is said already', () => {
    expect(missedChoices(t1, ITEMS, [{ itemId: id('glovesS') }]).map((r) => r.item.id)).not.toContain(id('glovesS'));
  });
  it('knows a typed name of the wardrobe, any case', () => {
    expect(pieceNamed(`  ${P}sonnenbrille `, ITEMS).id).toBe(id('shades'));
    expect(pieceNamed('Unbekannt', ITEMS)).toBeNull();
    expect(pieceNamed(`${P}Altes Trikot`, ITEMS)).toBeNull();
  });
  it('a thing you do not own is a wishlist piece of the wardrobe with a guessed place', () => {
    const w = wishFromName('Dünne Handschuhe', ITEMS, { reason: 'Napf' });
    expect(w).toMatchObject({ name: 'Dünne Handschuhe', ownership: 'wishlist', zone: 'hands', layer: 'accessory', note: 'Napf' });
    expect(ITEMS.some((i) => i.id === w.id)).toBe(false);
  });
});

describe('the kept list of a saved Rückblick follows the new list', () => {
  it('is made again from the list, the tiny photos stay', () => {
    const tr = trip('k', '2026-12-10', [on('cap'), on('long')]);
    const deb = { packed: [{ slot: 'body', name: 'body', n: 1, g: 100, items: [{ id: id('cap'), name: 'x', qty: 1, g: 100, photo: 'data:x' }] }] };
    const r = rekept(deb, tr, ITEMS, []);
    const all = r.packed.flatMap((b) => b.items);
    expect(all.map((x) => x.id)).toEqual([id('cap'), id('long')]);
    expect(all.find((x) => x.id === id('cap')).photo).toBe('data:x');
    expect(rekept({ packed: [] }, tr, ITEMS, [])).toEqual({});
    expect(rekept(null, tr, ITEMS, [])).toEqual({});
  });
});
