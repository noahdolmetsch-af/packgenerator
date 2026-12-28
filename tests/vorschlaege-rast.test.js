// Bereich: Touren
// «Wasser und Rast» (Noah 27.12.2026 «A und c»): the places to fill the bottle, shelter, a toilet and picnic spots along the tour, with the km.
import { describe, it, expect } from 'vitest';
import { rastQuery, rastKindOf, parseRast, countRast, waterGap, loadRast, rastKey, RAST_FRESH_MS } from '../src/lib/vorschlaege/rast.js';
import { lineHash } from '../src/lib/route/pois.js';

// a line of about 11 km east, one point every 0.0147 degrees (about 1.1 km)
const line = Array.from({ length: 11 }, (_, i) => [47.0, 8.0 + i * 0.0147]);
const node = (id, tags, lon, lat = 47.0) => ({ type: 'node', id, lat, lon, tags });

describe('rastKindOf', () => {
  it('names the kinds and keeps a bus shelter out', () => {
    expect(rastKindOf({ amenity: 'drinking_water' })).toBe('water');
    expect(rastKindOf({ natural: 'spring', drinking_water: 'yes' })).toBe('water');
    expect(rastKindOf({ natural: 'spring' })).toBe(null);
    expect(rastKindOf({ man_made: 'water_tap', drinking_water: 'no' })).toBe(null);
    expect(rastKindOf({ amenity: 'shelter', shelter_type: 'weather_shelter' })).toBe('shelter');
    expect(rastKindOf({ amenity: 'shelter', shelter_type: 'public_transport' })).toBe(null);
    expect(rastKindOf({ amenity: 'shelter', bus: 'yes' })).toBe(null);
    expect(rastKindOf({ amenity: 'toilets' })).toBe('toilet');
    expect(rastKindOf({ leisure: 'picnic_table' })).toBe('picnic');
    expect(rastKindOf({ amenity: 'bench' })).toBe(null);
  });
});

describe('rastQuery', () => {
  it('asks every kind around the line and gives nothing for a short line', () => {
    const q = rastQuery(line);
    expect(q).toContain('"amenity"="drinking_water"');
    expect(q).toContain('"amenity"="toilets"');
    expect(q).toContain('around:150');
    expect(rastQuery([[47, 8]])).toBe('');
  });
});

describe('parseRast', () => {
  it('puts the places at their km, drops the ones far away and the twins, and sorts by km', () => {
    const json = { elements: [
      node(1, { amenity: 'toilets' }, 8.0735),
      node(2, { amenity: 'drinking_water', name: 'Dorfbrunnen' }, 8.0147),
      node(3, { amenity: 'drinking_water' }, 8.0147, 47.0002), // twin within 30 m
      node(4, { amenity: 'drinking_water' }, 8.0441, 47.05), // about 5 km beside the line
      node(5, { amenity: 'bench' }, 8.03),
    ] };
    const items = parseRast(json, line, 11);
    expect(items.map((p) => p.id)).toEqual(['node/2', 'node/1']);
    expect(items[0].kind).toBe('water');
    expect(items[0].km).toBeGreaterThan(0.9);
    expect(items[0].km).toBeLessThan(1.3);
    expect(items[0].name).toBe('Dorfbrunnen');
  });
  it('counts the kinds', () => {
    expect(countRast([{ kind: 'water' }, { kind: 'water' }, { kind: 'toilet' }])).toEqual({ water: 2, shelter: 0, toilet: 1, picnic: 0 });
  });
});

describe('waterGap', () => {
  it('finds the longest stretch between water places, the start and the end', () => {
    const items = [{ kind: 'water', km: 4 }, { kind: 'toilet', km: 6 }, { kind: 'water', km: 5 }];
    expect(waterGap(items, 20)).toEqual({ fromKm: 5, toKm: 20, km: 15 });
    expect(waterGap([], 12)).toEqual({ fromKm: 0, toKm: 12, km: 12 });
    expect(waterGap(items, 0)).toBe(null);
  });
});

describe('loadRast', () => {
  const tour = { id: 'sm-1', km: 11, line };
  const mkDb = (value) => {
    const store = new Map(value ? [[rastKey(tour.id), { key: rastKey(tour.id), value }]] : []);
    return { meta: { get: async (k) => store.get(k), put: async (row) => void store.set(row.key, row) }, store };
  };
  const answer = (calls) => async (url) => (calls.push(url), { ok: true, json: async () => ({ elements: [node(2, { amenity: 'drinking_water' }, 8.0147)] }) });

  it('asks once, keeps the answer for a month and asks again with force', async () => {
    const db = mkDb();
    const calls = [];
    const t0 = 1_000_000;
    const a = await loadRast(db, tour, { fetcher: answer(calls), now: t0 });
    expect(a.items.length).toBe(1);
    expect(a.error).toBe(false);
    const n1 = calls.length;
    expect(n1).toBeGreaterThan(0);
    await loadRast(db, tour, { fetcher: answer(calls), now: t0 + 1000 });
    expect(calls.length).toBe(n1);
    await loadRast(db, tour, { fetcher: answer(calls), now: t0 + 1000, force: true });
    expect(calls.length).toBeGreaterThan(n1);
    const stale = calls.length;
    await loadRast(db, tour, { fetcher: answer(calls), now: t0 + RAST_FRESH_MS + 1000 });
    expect(calls.length).toBeGreaterThan(stale);
  });
  it('gives the older answer with an error when OpenStreetMap does not answer', async () => {
    const hash = lineHash(line, 11);
    const db = mkDb({ hash, at: 1, items: [{ id: 'node/9', kind: 'water', km: 3 }] });
    const down = async () => { throw new Error('offline'); };
    const r = await loadRast(db, tour, { fetcher: down, now: 1 + RAST_FRESH_MS + 5, urls: ['https://x.invalid/'] });
    expect(r.error).toBe(true);
    expect(r.items.length).toBe(1);
    const none = await loadRast(mkDb(), tour, { fetcher: down, urls: ['https://x.invalid/'] });
    expect(none).toEqual({ items: null, error: true, partial: 0 });
  });
});
