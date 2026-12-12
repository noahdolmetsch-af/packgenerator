// Bereich: Rennen
// «Routenbuch» (Noah 12.12.2026): stops by km, comfort hotels, how dense the supply is. Invented places only.
import { describe, it, expect } from 'vitest';
import { mergePois } from '../src/lib/race/more.js';
import { groupOf, stopsOf, stopsAhead, detourKm, comfortTier, comfortList, comfortAhead, coverage, longestGaps, supplyOf, spaHint } from '../src/lib/race/routenbuch-lib.js';

const P = (kind, sub, km, extra = {}) => ({ id: `${kind}${km}${sub}`, kind, sub, name: extra.name ?? `${sub} ${km}`, km, offKm: 0.1, ...extra });

describe('groups and stops', () => {
  it('puts shops, food and fuel into food; roofs are no beds', () => {
    expect(groupOf({ kind: 'shop' })).toBe('food');
    expect(groupOf({ kind: 'fuel' })).toBe('food');
    expect(groupOf({ kind: 'water' })).toBe('water');
    expect(groupOf({ kind: 'sleep' })).toBe('sleep');
    expect(groupOf({ kind: 'shelter' })).toBe(null);
  });
  it('makes neighbours within 1.5 km one food stop and picks the best as lead', () => {
    const pois = [P('food', 'restaurant', 10), P('shop', 'supermarket', 10.8), P('food', 'cafe', 30)];
    const s = stopsOf(pois, 'food');
    expect(s).toHaveLength(2);
    expect(s[0].m).toHaveLength(2);
    expect(s[0].lead.sub).toBe('supermarket');
    expect(s[0].km).toBe(10);
  });
  it('takes the next stops from a kilometre on', () => {
    const s = stopsOf([P('water', 'x', 5), P('water', 'x', 9), P('water', 'x', 20)], 'water');
    expect(stopsAhead(s, 6, 2).map((x) => x.km)).toEqual([9, 20]);
    expect(stopsAhead(s, 9, 5).map((x) => x.km)).toEqual([9, 20]);
  });
  it('doubles the offset for the detour there and back', () => {
    expect(detourKm({ offKm: 1.23 })).toBe(2.5);
    expect(detourKm({})).toBe(0);
  });
});

describe('comfort of a hotel', () => {
  it('ranks stars, spa hints and websites', () => {
    expect(comfortTier(P('sleep', 'hotel', 1, { stars: 4 }))).toBe(3);
    expect(comfortTier(P('sleep', 'hotel', 1, { name: 'Wellness Hotel Alpenblick' }))).toBe(3);
    expect(comfortTier(P('sleep', 'hotel', 1, { name: 'Wellness Hotel', stars: 2 }))).toBe(1);
    expect(comfortTier(P('sleep', 'hotel', 1, { stars: 3 }))).toBe(2);
    expect(comfortTier(P('sleep', 'hotel', 1, { web: 'https://example.org' }))).toBe(2);
    expect(comfortTier(P('sleep', 'hotel', 1))).toBe(1);
    expect(comfortTier(P('sleep', 'guest_house', 1))).toBe(1);
    expect(comfortTier(P('sleep', 'camp_site', 1))).toBe(0);
    expect(comfortTier(P('food', 'restaurant', 1))).toBe(0);
  });
  it('knows a spa hint from the name or the tag', () => {
    expect(spaHint({ name: 'Schloss Beispiel' })).toBe(true);
    expect(spaHint({ name: 'Gasthaus Linde', spa: true })).toBe(true);
    expect(spaHint({ name: 'Gasthaus Linde' })).toBe(false);
  });
  it('lists only comfort 2 and 3 within the detour limit', () => {
    const pois = [P('sleep', 'hotel', 5, { stars: 4 }), P('sleep', 'hotel', 8, { stars: 3, offKm: 4 }), P('sleep', 'hotel', 9), P('sleep', 'hotel', 12, { web: 'x.ch' })];
    expect(comfortList(pois).map((p) => p.km)).toEqual([5, 12]);
  });
  it('fills up with simpler beds when fewer than 3 comfort hotels lie in the next 40 km', () => {
    const pois = [P('sleep', 'hotel', 10, { stars: 4 }), P('sleep', 'guest_house', 15), P('sleep', 'motel', 22), P('sleep', 'guest_house', 90)];
    const r = comfortAhead(pois, 0);
    expect(r.map((p) => p.km)).toEqual([10, 15, 22]);
    expect(r.map((p) => p.tier)).toEqual([3, 1, 1]);
  });
  it('shows no simpler beds when 3 comfort hotels are near', () => {
    const pois = [10, 20, 30].map((km) => P('sleep', 'hotel', km, { stars: 3 })).concat([P('sleep', 'guest_house', 12)]);
    expect(comfortAhead(pois, 0).map((p) => p.tier)).toEqual([2, 2, 2]);
  });
});

describe('supply at a glance', () => {
  it('counts the share of kilometres with a stop in reach', () => {
    const items = [{ km: 10 }, { km: 50 }];
    // km 0..100 in steps of 1: a stop within the next 10 km from km 0..10 and 40..50
    expect(coverage(items, 1, 10, 100)).toBe(Math.round((100 * (11 + 11)) / 101));
    expect(coverage([], 1, 10, 100)).toBe(0);
    expect(coverage(items, 1, 10, 0)).toBe(0);
  });
  it('finds the longest stretches without a stop', () => {
    const g = longestGaps([{ km: 5 }, { km: 30 }, { km: 38 }], 100, 10, 2);
    expect(g).toEqual([
      { from: 38, to: 100, len: 62 },
      { from: 5, to: 30, len: 25 },
    ]);
  });
  it('sums up a race', () => {
    const pois = [P('food', 'restaurant', 5), P('food', 'restaurant', 40), P('water', 'x', 8), P('sleep', 'hotel', 20, { stars: 4 })];
    const s = supplyOf(pois, 60);
    expect(s.food).toBeGreaterThan(0);
    expect(s.foodGaps[0].len).toBeGreaterThanOrEqual(20);
    expect(s).toHaveProperty('comfortGaps');
  });
});

describe('own places and OpenStreetMap places', () => {
  it('an own hotel keeps the stars and the spa of the same hotel in OpenStreetMap', () => {
    const own = [{ id: 'o1', kind: 'sleep', name: 'Hotel A', lat: 46.5, lon: 8, km: 10, own: true }];
    const osm = [{ id: 'n1', kind: 'sleep', sub: 'hotel', lat: 46.5002, lon: 8.0003, km: 10, stars: 4, spa: true, phone: '+41 55 000 00 00' }];
    const m = mergePois(own, osm);
    expect(m).toHaveLength(1);
    expect(m[0]).toMatchObject({ name: 'Hotel A', stars: 4, spa: true, phone: '+41 55 000 00 00' });
  });
});
