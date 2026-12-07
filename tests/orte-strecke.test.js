// Bereich: Packen
// «Orte an der Strecke» (Noah «1b» 06.12.2026): eine gemeinsame Stelle für Restaurants, Cafés, Hütten, Läden und Brunnen entlang einer Route. Erfundene Daten.
import { describe, it, expect } from 'vitest';
import 'fake-indexeddb/auto';
import { toPlace, kindOfPlace, mergePlaces, joinPlaces, ALL_KM, keepRoute, keepForTrip, setPlanned, readRoute, plannedOf, EINKEHR_KINDS } from '../src/lib/orte/strecke.js';
import { loadAlong } from '../src/lib/live/stops.js';
import { restStops } from '../src/lib/live/rast.js';

const stop = (o = {}) => ({ id: 'node/1', src: 'osm', kind: 'restaurant', name: 'Gasthaus Test', lat: 46.9, lon: 7.4, km: 12.3, off: 150, open: 'Mo-Su 09:00-18:00', phone: '', web: '', alt: null, ...o });

describe('places along a route: one shape for all', () => {
  it('turns a stop of the tour page into a place of the shared list', () => {
    const p = toPlace(stop());
    expect(p).toMatchObject({ id: 'node/1', kind: 'food', sub: 'restaurant', km: 12.3, offKm: 0.15, hours: 'Mo-Su 09:00-18:00', planned: true });
    expect(toPlace(stop({ kind: 'cafe' })).sub).toBe('cafe');
    expect(toPlace(stop({ kind: 'hut', sac: true, alt: 2100, id: 'h-test' }))).toMatchObject({ kind: 'food', sub: 'alpine_hut', sac: true, alt: 2100 });
    expect(toPlace(stop({ kind: 'shop' })).kind).toBe('shop');
    expect(toPlace(stop({ kind: 'fountain' })).kind).toBe('water');
    expect(toPlace(stop(), { planned: false }).planned).toBeUndefined();
  });
  it('knows the kind a person sees for every place', () => {
    for (const k of EINKEHR_KINDS) expect(kindOfPlace(toPlace(stop({ kind: k })))).toBe(k);
    expect(kindOfPlace({ kind: 'fuel' })).toBeNull();
    expect(kindOfPlace({ kind: 'food', sub: 'fast_food' })).toBe('restaurant');
    expect(kindOfPlace(null)).toBeNull();
  });
  it('merges: the same id is replaced, a planned place stays planned, the rest stays, by km', () => {
    const kept = [{ id: 'a', km: 5, name: 'old' }, { id: 'b', km: 20, planned: true, name: 'mine' }, { id: 'c', km: 30, name: 'far' }];
    const out = mergePlaces(kept, [{ id: 'b', km: 20, name: 'new' }, { id: 'd', km: 10, name: 'extra' }]);
    expect(out.map((p) => p.id)).toEqual(['a', 'd', 'b', 'c']);
    expect(out.find((p) => p.id === 'b')).toMatchObject({ name: 'new', planned: true });
    expect(plannedOf(out).map((p) => p.id)).toEqual(['b']);
  });
  it('a new answer for a stretch replaces the unplanned places there, never the planned ones', () => {
    const kept = [{ id: 'a', km: 5 }, { id: 'b', km: 12, planned: true }, { id: 'c', km: 15 }, { id: 'd', km: 40 }];
    const out = mergePlaces(kept, [{ id: 'n', km: 14 }], { replaceKm: [10, 20] });
    expect(out.map((p) => p.id)).toEqual(['a', 'b', 'n', 'd']);
  });
});

describe('keeping places for a trip', () => {
  it('keeps the places of the tour page up to the turning point, and reads them back', async () => {
    const stops = [stop({ id: 'node/1', km: 10 }), stop({ id: 'node/2', km: 40, kind: 'cafe' }), stop({ id: 'node/3', km: 90, kind: 'fountain' })];
    const list = await keepForTrip('orte-test-trip-1', stops, { maxKm: 50 });
    expect(list.map((p) => p.id)).toEqual(['node/1', 'node/2']);
    expect((await readRoute('orte-test-trip-1')).length).toBe(2);
    expect(await readRoute('orte-test-trip-none')).toEqual([]);
  });
  it('only the places that were ticked carry «planned»; the others stay known without it', async () => {
    const stops = [stop({ id: 'node/1', km: 10 }), stop({ id: 'node/2', km: 20, kind: 'cafe' }), stop({ id: 'node/3', km: 30, kind: 'fountain' })];
    const list = await keepForTrip('orte-test-pick-1', stops, { maxKm: 50, picked: new Set(['node/2']) });
    expect(list.map((p) => [p.id, !!p.planned])).toEqual([['node/1', false], ['node/2', true], ['node/3', false]]);
  });
  it('the choice can be changed later: the ticked ids are planned, the other places for a bite are not, a fountain stays as it is', async () => {
    await keepForTrip('orte-test-pick-2', [stop({ id: 'node/1', km: 10 }), stop({ id: 'node/2', km: 20, kind: 'cafe' }), stop({ id: 'node/3', km: 30, kind: 'fountain' })], { picked: new Set(['node/1']) });
    const list = await setPlanned('orte-test-pick-2', ['node/2']);
    expect(list.map((p) => [p.id, !!p.planned])).toEqual([['node/1', false], ['node/2', true], ['node/3', false]]);
    expect((await readRoute('orte-test-pick-2')).find((p) => p.id === 'node/2').planned).toBe(true);
  });
  it('a stop without a place is not kept', async () => {
    expect(await keepForTrip('orte-test-trip-2', [stop({ lat: null })])).toEqual([]);
  });
  it('the live map keeps a planned place when it asks the servers for the same stretch', async () => {
    const route = Array.from({ length: 401 }, (_, i) => ({ lat: 46.9 + i * 0.0009, lon: 7.4, km: i * 0.1 })); // 40 km north
    await keepRoute('orte-test-trip-3', [toPlace(stop({ id: 'h-hut', kind: 'hut', lat: 46.9 + 15 * 0.009, km: 15, sac: true }))]);
    const fetcher = async () => ({ ok: true, status: 200, json: async () => ({ elements: [{ type: 'node', id: 7, lat: 46.9 + 8 * 0.009, lon: 7.4005, tags: { amenity: 'fuel' } }] }) });
    const list = await loadAlong('orte-test-trip-3', route, { fetcher, fromKm: 0, aheadKm: 40 });
    expect(list.map((p) => p.id)).toContain('h-hut');
    expect(list.some((p) => p.id === 'node/7')).toBe(true);
  });
  it('«Rast suchen» finds a planned stop and says it is open when you get there', async () => {
    const places = await keepForTrip('orte-test-trip-4', [stop({ km: 6, off: 100 })]);
    const monday10 = Date.parse('2026-12-07T09:00:00Z');
    const r = restStops({ pois: places, km: 2, now: monday10 });
    expect(r.rows.length).toBe(1);
    expect(r.rows[0]).toMatchObject({ name: 'Gasthaus Test', planned: true });
  });
});

describe('the fuel plan and the race page share the place', () => {
  it('joins two lists: the same shop twice counts once, water next to a shop stays', () => {
    const base = [{ id: 'a', kind: 'shop', lat: 46.9, lon: 7.4, km: 10 }];
    const extra = [
      { id: 'b', kind: 'food', lat: 46.9001, lon: 7.4, km: 10 }, // 11 m from the shop, same group: the same place
      { id: 'c', kind: 'water', lat: 46.9001, lon: 7.4, km: 10 }, // water is another group
      { id: 'd', kind: 'shop', lat: 46.95, lon: 7.4, km: 20 },
      { id: 'e', kind: 'shop', lat: null, lon: null, km: 5 },
    ];
    expect(joinPlaces(base, extra).map((p) => p.id)).toEqual(['a', 'c', 'd']);
  });
  it('a whole new answer of the race page keeps what a person planned', async () => {
    await keepRoute('orte-test-trip-5', [toPlace(stop({ id: 'h-1', km: 12 }))]);
    const list = await keepRoute('orte-test-trip-5', [{ id: 'node/9', kind: 'shop', km: 3, lat: 46.9, lon: 7.4 }], { replaceKm: ALL_KM });
    expect(list.map((p) => p.id)).toEqual(['node/9', 'h-1']);
    const again = await keepRoute('orte-test-trip-5', [{ id: 'node/10', kind: 'shop', km: 4, lat: 46.9, lon: 7.4 }], { replaceKm: ALL_KM });
    expect(again.map((p) => p.id)).toEqual(['node/10', 'h-1']);
  });
  it('«Find a rest» shows a planned stop before a nearer one and keeps closed ones last', () => {
    const pois = [
      { id: 'near', kind: 'shop', name: 'Near', km: 4, offKm: 0, lat: 46.9, lon: 7.4 },
      { id: 'mine', kind: 'food', name: 'Mine', km: 8, offKm: 0.2, lat: 46.9, lon: 7.4, planned: true },
      { id: 'shut', kind: 'food', name: 'Shut', km: 5, offKm: 0, lat: 46.9, lon: 7.4, planned: true, hours: 'Mo-Su 00:00-00:01' },
    ];
    const r = restStops({ pois, km: 2, now: Date.parse('2026-12-07T10:00:00Z') });
    expect(r.rows.map((p) => p.id)).toEqual(['mine', 'near', 'shut']);
  });
});
