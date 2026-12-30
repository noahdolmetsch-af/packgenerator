// Bereich: Packen
// «Versorgung an der Strecke» (Noah «1d 2d» 29.12.2026): Läden, Tankstellen und Essen in derselben Suche wie die Brunnen, ein gemeinsamer
// Speicher mit dem Rennen, «offen, wenn du ankommst». Erfundene Daten, kein Netz.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { buildQuery, kindOf, parsePois, capSupply, loadPois, readPois, SUPPLY_V, SUPPLY_CAP, MAX_ALL, MAX_POIS } from '../src/lib/route/pois.js';
import { CHIPS, chipOf, subName, toSharedPlace, fromSharedPlace, withShared, mirrorToShared, loadSupply, arrivalOf, openOnArrival } from '../src/lib/orte/versorgung-karte.js';
import { readRoute, keepRoute } from '../src/lib/orte/strecke.js';
import { stopsOf, stopKind } from '../src/lib/map/profilkarte.js';
import { suppliesNear } from '../src/lib/race/climbs-lib.js';

const LINE = Array.from({ length: 11 }, (_, i) => [47 + i * 0.01, 7.5]); // about 11 km going north
const trip = (over = {}) => ({ id: 'test_data_gtp_versorg', title: 'test_data_gtp_ Tour', route: { line: LINE, km: 11.1, ...over } });
const ok = (json) => ({ ok: true, status: 200, json: async () => json, text: async () => '' });
const el = (id, lat, tags, type = 'node') => ({ type, id, lat, lon: 7.5005, tags });
const ANSWER = {
  elements: [
    el(1, 47.01, { amenity: 'drinking_water' }),
    el(2, 47.02, { shop: 'bakery', name: 'test_data_gtp_ Baeckerei', opening_hours: 'Mo-Sa 06:00-12:00' }),
    el(3, 47.03, { shop: 'supermarket', name: 'test_data_gtp_ Markt', opening_hours: 'Mo-Sa 08:00-20:00' }),
    el(4, 47.04, { amenity: 'fuel', name: 'test_data_gtp_ Tanke', shop: 'convenience', opening_hours: '24/7' }),
    el(5, 47.05, { amenity: 'restaurant', name: 'test_data_gtp_ Gasthof' }),
    el(6, 47.06, { amenity: 'cafe', name: 'test_data_gtp_ Cafe' }),
    el(7, 47.07, { shop: 'bicycle', name: 'test_data_gtp_ Velo' }),
    el(8, 47.08, { shop: 'kiosk', name: 'test_data_gtp_ Kiosk' }),
    el(9, 47.09, { amenity: 'fuel', name: 'test_data_gtp_ Tanke 2' }),
  ],
};

describe('the search asks for the supplies too', () => {
  it('the query holds the shop, petrol station and food lines only when asked', () => {
    const plain = buildQuery(LINE);
    expect(plain).not.toContain('fuel');
    const q = buildQuery(LINE, { supply: true });
    expect(q).toContain('["amenity"~"^fuel$"]');
    expect(q).toContain('["shop"~"^(supermarket|convenience|bakery|kiosk|general|deli|farm)$"]');
    expect(q).toContain('["amenity"~"^(restaurant|cafe|fast_food)$"]');
    expect(q).toContain(`out center tags ${MAX_ALL + 100};`);
    expect(plain).toContain(`out center tags ${MAX_POIS + 100};`);
  });
  it('knows the kind: a petrol station that sells things stays a petrol station, a bike shop stays a bike shop', () => {
    expect(kindOf({ amenity: 'fuel', shop: 'convenience' })).toBe('fuel');
    expect(kindOf({ shop: 'bakery' })).toBe('store');
    expect(kindOf({ shop: 'bicycle' })).toBe('shop');
    expect(kindOf({ amenity: 'cafe' })).toBe('food');
    expect(kindOf({ amenity: 'fast_food' })).toBe('food');
    expect(kindOf({ shop: 'clothes' })).toBeNull();
    expect(kindOf({ amenity: 'bench' })).toBeNull();
  });
  it('parses sub kind, opening hours and «petrol station with a shop»', () => {
    const list = parsePois(ANSWER, LINE, 11.1);
    expect(list.map((p) => p.kind)).toEqual(['water', 'store', 'store', 'fuel', 'food', 'food', 'shop', 'store', 'fuel']);
    expect(list.find((p) => p.id === 'node/2')).toMatchObject({ kind: 'store', sub: 'bakery', open: 'Mo-Sa 06:00-12:00' });
    expect(list.find((p) => p.id === 'node/4')).toMatchObject({ kind: 'fuel', shop: true, open: '24/7' });
    expect(list.find((p) => p.id === 'node/9').shop).toBeUndefined();
    expect(list.find((p) => p.id === 'node/6')).toMatchObject({ kind: 'food', sub: 'cafe' });
    expect(list.find((p) => p.id === 'node/1').sub).toBeUndefined();
  });
  it('keeps only the best few of a supply kind per 5 km, never cuts fountains or bike shops', () => {
    const lots = Array.from({ length: 10 }, (_, i) => ({ type: 'node', id: 100 + i, lat: 47.001 + i * 0.0003, lon: 7.5 + (i % 3) * 0.0004, tags: { shop: 'bakery', name: `test_data_gtp_ B${i}`, ...(i === 7 ? { opening_hours: 'Mo-Su 06:00-18:00' } : {}) } }));
    const water = Array.from({ length: 6 }, (_, i) => ({ type: 'node', id: 200 + i, lat: 47.001 + i * 0.0003, lon: 7.5, tags: { amenity: 'drinking_water' } }));
    const list = parsePois({ elements: [...lots, ...water] }, LINE, 11.1, { max: Infinity });
    expect(list.filter((p) => p.kind === 'store')).toHaveLength(SUPPLY_CAP.store);
    expect(list.filter((p) => p.kind === 'water')).toHaveLength(6);
    expect(list.find((p) => p.id === 'node/107')).toBeTruthy(); // the one with opening hours stays
    expect(capSupply(list)).toHaveLength(list.length);
  });
  it('stores the supplies with sv; a list from before is asked once more; the search for workshops only stays as it was', async () => {
    const db = createDb(`versorg-${Math.random()}`);
    let n = 0;
    const fetcher = async () => (n++, ok(ANSWER));
    const first = await loadPois(db, trip(), { fetcher });
    expect(first.sv).toBe(SUPPLY_V);
    expect(first.items.map((p) => p.kind)).toContain('fuel');
    await loadPois(db, trip(), { fetcher });
    expect(n).toBe(1); // up to date: from the cache
    // an old list (no sv) of the same route
    const old = await readPois(db, trip().id);
    const { sv, ...without } = old;
    await db.meta.put({ key: `pois.${trip().id}`, value: without });
    await loadPois(db, trip(), { fetcher });
    expect(n).toBe(2);
    // the workshop-only search never asks for the supplies and never needs them
    const w = await loadPois(db, { ...trip(), id: 'test_data_gtp_nur-werkstatt' }, { fetcher: async (url, init) => (expect(decodeURIComponent(init.body)).not.toContain('fuel'), ok(ANSWER)), supply: false });
    expect(w.sv).toBeUndefined();
    db.close();
  });
});

describe('chips, names and the profile', () => {
  it('five chips; a place belongs to exactly one', () => {
    expect(CHIPS.map((c) => c.key)).toEqual(['water', 'store', 'fuel', 'food', 'bike']);
    expect(chipOf({ kind: 'water' })).toBe('water');
    expect(chipOf({ kind: 'shop' })).toBe('bike');
    expect(chipOf({ kind: 'repair' })).toBe('bike');
    expect(chipOf({ kind: 'store' })).toBe('store');
    expect(chipOf({ kind: 'nonsense' })).toBeNull();
  });
  it('the word for a row comes from what OpenStreetMap says', () => {
    expect(subName({ kind: 'store', sub: 'bakery' })).toBe('Bakery|poi');
    expect(subName({ kind: 'store', sub: 'supermarket' })).toBe('Supermarket|poi');
    expect(subName({ kind: 'store', sub: 'kiosk' })).toBe('Kiosk|poi');
    expect(subName({ kind: 'store', sub: 'deli' })).toBe('Small shop|poi');
    expect(subName({ kind: 'fuel', shop: true })).toBe('Petrol station with shop|poi');
    expect(subName({ kind: 'fuel' })).toBe('Petrol station');
    expect(subName({ kind: 'food', sub: 'cafe' })).toBe('Café|poi');
    expect(subName({ kind: 'food', sub: 'fast_food' })).toBe('Snack bar|poi');
    expect(subName({ kind: 'water' })).toBeNull();
  });
  it('the profile and the map show the new kinds with their own sign', () => {
    const list = parsePois(ANSWER, LINE, 11.1);
    const stops = stopsOf({ pois: list });
    expect(new Set(stops.map((s) => s.kind))).toEqual(new Set(['water', 'store', 'fuel', 'food', 'cafe', 'shop']));
    expect(stopKind({ kind: 'food', sub: 'restaurant' })).toBe('food');
    expect(stopKind({ kind: 'nonsense' })).toBeNull();
  });
  it('the climbs see shops and petrol stations at the foot and the top too', () => {
    const near = suppliesNear([{ kind: 'store', km: 5.1 }, { kind: 'fuel', km: 5.3 }, { kind: 'water', km: 5 }, { kind: 'repair', km: 5 }], 5);
    expect(near.shop.map((p) => p.kind)).toEqual(['store', 'fuel']);
    expect(near.water).toHaveLength(1);
  });
});

describe('one list for the tour page, the race page and the stops', () => {
  it('a place of the card goes into the shared list and comes back the same', () => {
    const items = parsePois(ANSWER, LINE, 11.1);
    for (const p of items) {
      const shared = toSharedPlace(p);
      expect(shared.id).toBe(p.id);
      const back = fromSharedPlace(shared);
      expect(back).toMatchObject({ id: p.id, kind: p.kind, name: p.name, km: p.km, open: p.open });
      expect(Math.abs(back.off - p.off)).toBeLessThanOrEqual(5); // the shared list keeps the distance in 10 m
    }
    expect(toSharedPlace({ id: 'node/2', kind: 'store', sub: 'bakery', lat: 47, lon: 7.5, km: 1, off: 120, open: 'x' })).toMatchObject({ kind: 'shop', sub: 'bakery', offKm: 0.12, hours: 'x' });
    expect(toSharedPlace({ id: 'node/7', kind: 'shop', lat: 47, lon: 7.5, km: 1, off: 0 })).toMatchObject({ kind: 'bike', sub: 'bicycle' });
    expect(toSharedPlace({ id: 'x', kind: 'nonsense' })).toBeNull();
  });
  it('the shared list brings what the race page found; beds and stations stay out; far places stay out; twins stay once', () => {
    const items = [{ id: 'node/3', kind: 'store', sub: 'supermarket', name: 'A', lat: 47.03, lon: 7.5, km: 3.3, off: 20, open: '' }];
    const shared = [
      { id: 'node/3', kind: 'shop', sub: 'supermarket', lat: 47.03, lon: 7.5, km: 3.3, offKm: 0.02 }, // the same
      { id: 'node/30', kind: 'shop', sub: 'supermarket', lat: 47.03001, lon: 7.50001, km: 3.3, offKm: 0.02 }, // the same shop, drawn twice
      { id: 'node/31', kind: 'fuel', lat: 47.05, lon: 7.5, km: 5.5, offKm: 0.1, hours: '24/7', name: 'Tanke' },
      { id: 'node/32', kind: 'sleep', lat: 47.06, lon: 7.5, km: 6.6, offKm: 0.1 },
      { id: 'node/33', kind: 'station', lat: 47.06, lon: 7.5, km: 6.6, offKm: 0.1 },
      { id: 'node/34', kind: 'food', sub: 'cafe', lat: 47.07, lon: 7.5, km: 7.7, offKm: 1.2 }, // the race page looks 1.5 km wide: too far for this card
      { id: 'node/35', kind: 'bike', lat: 47.08, lon: 7.5, km: 8.8, offKm: 0.05, name: 'Velo' },
    ];
    const list = withShared(items, shared);
    expect(list.map((p) => p.id)).toEqual(['node/3', 'node/31', 'node/35']);
    expect(list[1]).toMatchObject({ kind: 'fuel', open: '24/7', off: 100 });
    expect(list[2].kind).toBe('shop'); // a bike shop of the shared list is a bike shop on the card
  });
  it('the search keeps its places in the shared list too, planned ones stay planned, a failure of the keeping does not spoil the answer', async () => {
    const db = createDb(`versorg-${Math.random()}`);
    const id = 'test_data_gtp_versorg-geteilt';
    await keepRoute(id, [{ id: 'node/5', kind: 'food', sub: 'restaurant', name: 'Gasthof', lat: 47.05, lon: 7.5, km: 5.5, offKm: 0.05, planned: true }]);
    const r = await loadSupply(db, { ...trip(), id }, { fetcher: async () => ok(ANSWER) });
    expect(r.items.length).toBeGreaterThan(5);
    const kept = await readRoute(id);
    expect(kept.find((p) => p.id === 'node/5').planned).toBe(true);
    expect(kept.find((p) => p.id === 'node/2')).toMatchObject({ kind: 'shop', sub: 'bakery', hours: 'Mo-Sa 06:00-12:00' });
    expect(kept.find((p) => p.id === 'node/4')).toMatchObject({ kind: 'fuel', shop: true });
    expect(await mirrorToShared(id, [])).toBeNull();
    db.close();
  });
});

describe('open when you get there', () => {
  // a start day (Wed 8 July 2026, 08:00 start), 11 km at 20 km/h: the first km are at about 8:03 + breaks
  const startTrip = { ...trip(), startDate: '2026-07-08', hours: 1, route: { ...trip().route, profile: [], gainM: 0 } };
  it('says nothing without a start day or a route', () => {
    expect(arrivalOf({ ...startTrip, startDate: '' })).toBeNull();
    expect(arrivalOf({ ...startTrip, route: { line: LINE, km: 0 } })).toBeNull();
  });
  it('the arrival grows with the km, from the start hour of the day', () => {
    const at = arrivalOf(startTrip, { pace: { kmh: 20, climbMh: 600 } });
    expect(typeof at).toBe('function');
    expect(at(0)).toBeLessThan(at(5));
    expect(at(5)).toBeLessThan(at(11));
    expect(new Date(at(0)).getHours()).toBeGreaterThanOrEqual(5); // a start hour of the day, not midnight
  });
  it('open or closed at that moment; unknown hours say nothing', () => {
    const at = (h) => () => new Date(2026, 6, 8, h, 0).getTime(); // 8 July 2026 is a Wednesday
    const bakery = { open: 'Mo-Sa 06:00-12:00', km: 2 };
    expect(openOnArrival(bakery, at(9))).toMatchObject({ state: 'open', closes: '12:00' });
    expect(openOnArrival(bakery, at(14))).toMatchObject({ state: 'closed', opens: null }); // it opens tomorrow: no «opens at» for today
    expect(openOnArrival({ open: 'Mo-Su 11:30-14:00', km: 2 }, at(9))).toMatchObject({ state: 'closed', opens: '11:30' });
    expect(openOnArrival({ open: '24/7', km: 2 }, at(3))).toMatchObject({ state: 'open', closes: null });
    expect(openOnArrival({ open: '', km: 2 }, at(9))).toBeNull();
    expect(openOnArrival({ open: 'wann es passt', km: 2 }, at(9))).toBeNull();
    expect(openOnArrival(bakery, null)).toBeNull();
  });
});
