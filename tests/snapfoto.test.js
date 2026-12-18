// Bereich: Gipfelbuch und Rückblick
// «Teil per Foto» Paket 2 (Noah 17.12.2026 «4a»): the list «Packing list, as packed» keeps a tiny photo of the packed items.
import { describe, it, expect } from 'vitest';
import { packedList } from '../src/lib/review/ganz.js';
import { snapThumb, snapThumbs, SNAP_PX } from '../src/lib/gear/snapfoto.js';

const P = 'test_data_gtp_';
const items = [
  { id: 'A', name: 'Head light', nameDe: 'Stirnlampe', weightG: 90, photo: 'data:image/jpeg;base64,AAAA' },
  { id: 'B', name: 'Arm warmers', nameDe: 'Armlinge', weightG: 120 },
];
const trip = { id: `${P}t`, entries: [{ itemId: 'A', slot: 'seat', qty: 1 }, { itemId: 'B', slot: 'seat', qty: 1 }], setup: {} };

describe('Teil per Foto Paket 2: Schnappschuss mit kleinem Foto', () => {
  it('the tiny photo is kept with the name; an item without a photo gets no photo key', () => {
    const list = packedList(trip, items, [], null, { A: 'data:image/jpeg;base64,TINY' });
    expect(list[0].items[0]).toEqual({ id: 'A', name: 'Head light', nameDe: 'Stirnlampe', g: 90, qty: 1, photo: 'data:image/jpeg;base64,TINY' });
    expect('photo' in list[0].items[1]).toBe(false);
  });
  it('without thumbnails the list is exactly as before', () => {
    expect(packedList(trip, items, [], null, null)).toEqual(packedList(trip, items, []));
    expect(packedList(trip, items, [], null, {})[0].items.every((x) => !('photo' in x))).toBe(true);
  });
  it('the list kept on the saved debrief stays fixed, with its photos, also when the item changes later', () => {
    const snap = packedList(trip, items, [], null, { A: 'data:image/jpeg;base64,TINY' });
    const later = items.map((i) => ({ ...i, name: 'changed', photo: 'data:image/jpeg;base64,NEW' }));
    expect(packedList(trip, later, [], structuredClone(snap), { A: 'data:image/jpeg;base64,NEW' })).toEqual(snap);
  });
  it('a thing that is not a photo, or a photo this device cannot read, gives no thumbnail (no browser here)', async () => {
    expect(SNAP_PX).toBe(192);
    expect(await snapThumb('')).toBe('');
    expect(await snapThumb('https://example.org/a.jpg')).toBe('');
    expect(await snapThumb('data:image/jpeg;base64,AAAA')).toBe('');
    expect(await snapThumbs(trip, items)).toEqual({});
    expect(await snapThumbs(null, items)).toEqual({});
  });
});
