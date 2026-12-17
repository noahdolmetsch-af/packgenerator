// Bereich: Material
// «Teil per Foto» (Noah 17.12.2026 «1a 2b 3a 4a 5a»): what the app suggests from a photo. Fictional data only.
import { describe, it, expect } from 'vitest';
import { readLabel, codeOf, suggestCategory, findOwned, nameFrom, fotoItem, brandList, ITEM_PHOTO_MAX } from '../src/lib/gear/fototeil.js';

const own = [
  { id: 'E-1', name: 'Powerbank 10000', brand: 'Anker', category: 'elec', ownership: 'owned', barcode: '4006381333931' },
  { id: 'T-1', name: 'Back-Roller Classic', brand: 'Ortlieb', model: 'Back-Roller', category: 'bags', ownership: 'owned' },
  { id: 'T-2', name: 'Seat-Pack', brand: 'Ortlieb', category: 'bags', ownership: 'owned' },
  { id: 'X-1', name: 'Alte Tasche', brand: 'Ortlieb', model: 'Back-Roller', category: 'bags', ownership: 'gone' },
];

describe('readLabel', () => {
  it('finds a known brand, the model on the same line and an item number', () => {
    const r = readLabel('ORTLIEB Back-Roller Plus\nArt.-Nr. F5301\nMade in Germany', own);
    expect(r.brand).toBe('Ortlieb');
    expect(r.model).toBe('Back-Roller Plus');
    expect(r.artNo).toBe('F5301');
  });
  it('reads the battery size and the printed weight, and only as a hint', () => {
    const r = readLabel('Anker PowerCore\n10 000 mAh\nGewicht: 1,0 kg', own);
    expect(r.mah).toBe(10000);
    expect(r.weightG).toBe(1000);
    expect(r.brand).toBe('Anker');
  });
  it('uses the line below the brand when the brand stands alone', () => {
    expect(readLabel('Petzl\nActik Core', []).model).toBe('Actik Core');
  });
  it('gives nothing for empty or meaningless text', () => {
    expect(readLabel('', own)).toEqual({});
    expect(readLabel('  \n ', own)).toEqual({});
    expect(readLabel('xx', own)).toEqual({});
  });
  it('does not take part of a word as a brand', () => {
    expect(readLabel('Gorenje Kühlschrank', []).brand).toBeUndefined();
  });
  it('puts own brands before the known list', () => {
    const l = brandList([{ brand: 'Eigenmarke' }]);
    expect(l[0]).toBe('Eigenmarke');
    expect(l).toContain('Ortlieb');
  });
  it('ignores absurd battery sizes', () => {
    expect(readLabel('Gorilla 5 mAh', []).mah).toBeUndefined();
  });
});

describe('codeOf', () => {
  it('takes the first bar code reading', () => {
    expect(codeOf([{ rawValue: ' 4006-3813 33931 ' }])).toBe('4006381333931');
    expect(codeOf([])).toBe('');
    expect(codeOf(undefined)).toBe('');
  });
});

describe('suggestCategory', () => {
  it('learns from your own items of the same brand', () => {
    expect(suggestCategory({ brand: 'Ortlieb', name: 'Irgendwas' }, own)).toEqual({ category: 'bags', why: 'brand' });
  });
  it('falls back to the typical device of the name', () => {
    expect(suggestCategory({ name: 'Stirnlampe Actik' }, own)?.category).toBe('light');
  });
  it('gives null when nothing is known', () => {
    expect(suggestCategory({ name: 'Zzzz', brand: 'Unbekannt' }, own)).toBeNull();
  });
});

describe('findOwned', () => {
  it('finds the same bar code first, and never a gone item', () => {
    const r = findOwned({ code: '4006381333931' }, own);
    expect(r).toEqual([{ item: own[0], why: 'code' }]);
  });
  it('finds the same brand and model', () => {
    const r = findOwned({ brand: 'ortlieb', model: 'back-roller' }, own);
    expect(r.map((x) => x.item.id)).toEqual(['T-1']);
    expect(r[0].why).toBe('model');
  });
  it('finds nothing for a new thing', () => {
    expect(findOwned({ brand: 'Petzl', model: 'Actik', name: 'Petzl Actik' }, own)).toEqual([]);
  });
});

describe('nameFrom and fotoItem', () => {
  it('suggests a name only when brand and model are both known', () => {
    expect(nameFrom({ brand: 'Petzl', model: 'Actik Core' })).toBe('Petzl Actik Core');
    expect(nameFrom({ brand: 'Petzl' })).toBe('');
  });
  it('makes a full record with photo, code, number and battery', () => {
    const it = fotoItem({ name: ' Stirnlampe ', brand: 'Petzl', model: 'Actik', artNo: 'E065AA', category: 'light', photo: 'data:image/jpeg;base64,AAAA', code: '3342540836', mah: '1100' }, own, '2026-12-17T10:00:00.000Z');
    expect(it.name).toBe('Stirnlampe');
    expect(it.brand).toBe('Petzl');
    expect(it.artNo).toBe('E065AA');
    expect(it.barcode).toBe('3342540836');
    expect(it.photo).toMatch(/^data:image\/jpeg/);
    expect(it.mah).toBe(1100);
    expect(it.sources).toBe('photo');
    expect(it.weightG).toBeNull();
    expect(it.weightStatus).toBe('missing');
    expect(own.some((o) => o.id === it.id)).toBe(false);
  });
  it('needs a name, nothing else', () => {
    expect(() => fotoItem({ name: '  ' }, own)).toThrow();
    const it = fotoItem({ name: 'Etwas' }, own);
    expect(it.brand).toBe('');
    expect(it.photo).toBeUndefined();
  });
  it('keeps the stored photo small', () => {
    expect(ITEM_PHOTO_MAX).toBeLessThanOrEqual(640);
  });
});
