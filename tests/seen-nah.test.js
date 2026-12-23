// Bereich: Neuland, Träume und Abenteuer
// «Seen» Schritt 3 (Noah «4b» 23.12.2026): the unknown lakes near home and the lake round. Made-up lakes and home place; no network.
import { describe, it, expect } from 'vitest';
import { lakeAt, unknownLakes, roundLakes, lakeRoundPlan, NAH_MAX_KM, ROUND_MAX_KM } from '../src/lib/neuland/seen-nah.js';

const HOME = { lat: 47.0, lon: 8.0 };
// 1 degree of latitude is about 111 km; 0.1 degree about 11 km
const lake = (id, dLat, dLon = 0, extra = {}) => ({ id, name: id, kind: 'point', lat: 47.0 + dLat, lon: 8.0 + dLon, region: 'LU', ...extra });
const shape = { id: 'sh', name: 'sh', bbox: [8.1, 47.1, 8.2, 47.2], rings: [] };

describe('lakeAt', () => {
  it('a point is its place, a shape is the middle of its box, anything else is nothing', () => {
    expect(lakeAt({ lat: 1, lon: 2 })).toEqual({ lat: 1, lon: 2 });
    expect(lakeAt(shape).lat).toBeCloseTo(47.15, 6);
    expect(lakeAt(shape).lon).toBeCloseTo(8.15, 6);
    expect(lakeAt({ id: 'x' })).toBeNull();
  });
});

describe('unknownLakes', () => {
  const items = [lake('far', 1.0), lake('b', 0.2), lake('a', 0.1), lake('known', 0.05), shape];
  const visited = new Map([['known', { day: '2026-01-01', by: 'auto' }]]);
  it('leaves out the reached ones and the far ones, nearest first', () => {
    const list = unknownLakes(items, visited, HOME);
    expect(list.map((l) => l.id)).toEqual(['a', 'sh', 'b']);
    expect(list[0].km).toBeGreaterThan(10);
    expect(list[0].km).toBeLessThan(12);
    expect(list.every((l) => l.km <= NAH_MAX_KM)).toBe(true);
  });
  it('nothing without a home place', () => {
    expect(unknownLakes(items, visited, null)).toEqual([]);
    expect(unknownLakes(items, visited, { lat: 'x', lon: 1 })).toEqual([]);
  });
});

describe('roundLakes', () => {
  it('the nearest lake first, then the nearest one within the hop, three at most', () => {
    const list = unknownLakes([lake('a', 0.1), lake('b', 0.1, 0.1), lake('c', 0.1, 0.2), lake('d', 0.1, 0.3)], new Map(), HOME);
    const r = roundLakes(list);
    expect(r).toHaveLength(3);
    expect(r[0].id).toBe('a');
    expect(r.map((x) => x.id)).toEqual(['a', 'b', 'c']);
  });
  it('a lake that lies too far from the one before is not taken', () => {
    const list = unknownLakes([lake('a', 0.1), lake('z', 0.1, 0.6)], new Map(), HOME);
    expect(roundLakes(list).map((x) => x.id)).toEqual(['a']);
  });
  it('none near enough, none in the round', () => {
    expect(roundLakes(unknownLakes([lake('a', 0.5)], new Map(), HOME, 100)).length).toBe(0);
    expect(0.5 * 111).toBeGreaterThan(ROUND_MAX_KM);
    expect(roundLakes([])).toEqual([]);
  });
});

describe('lakeRoundPlan', () => {
  const lakes = [lake('a', 0.1), lake('b', 0.1, 0.1)];
  it('home, the lakes in order, home: the via points, the straight km and a direction', () => {
    const p = lakeRoundPlan(HOME, lakes, 1);
    expect(p.via).toEqual([{ lat: 47.1, lon: 8.0 }, { lat: 47.1, lon: 8.1 }]);
    expect(p.km).toBeGreaterThan(30);
    expect(p.km).toBeLessThan(50);
    expect(Number.isInteger(p.sector)).toBe(true);
    expect(p.side).toBe(1);
  });
  it('the other side goes the lakes the other way round', () => {
    const p = lakeRoundPlan(HOME, lakes, -1);
    expect(p.via[0]).toEqual({ lat: 47.1, lon: 8.1 });
    expect(p.side).toBe(-1);
  });
  it('no home, no lakes, or a lake at home: no plan', () => {
    expect(lakeRoundPlan(null, lakes)).toBeNull();
    expect(lakeRoundPlan(HOME, [])).toBeNull();
    expect(lakeRoundPlan(HOME, [lake('h', 0)])).toBeNull();
  });
});
