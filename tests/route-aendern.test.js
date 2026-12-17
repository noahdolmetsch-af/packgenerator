// Bereich: Touren
// «Route ändern» (Noah «1 2 4 5» 16.12.2026, Idee 2): the stretch around a tapped place is replaced by the way of the router.
import { describe, it, expect } from 'vitest';
import { kmsOf, nearestOnLine, windowOf, eleAt, pointsOf, spliceRoute, deltaOf, wayOf, NEAR_M } from '../src/lib/route/aendern.js';

// a straight line going north, one point every 500 m (0.0045 degrees of latitude), 20 km
const line = Array.from({ length: 41 }, (_, i) => [47 + i * 0.0045, 8]);
const profile = [[0, 400], [10, 600], [20, 400]];
const route = { name: 'Test', km: 20, gainM: 200, lossM: 200, line, profile, file: 'x.gpx', start: { lat: 47, lon: 8 }, end: { lat: 47.18, lon: 8 } };

describe('kmsOf, nearestOnLine', () => {
  it('counts the km from the start', () => {
    const k = kmsOf(line);
    expect(k[0]).toBe(0);
    expect(k.at(-1)).toBeGreaterThan(19.9);
    expect(k.at(-1)).toBeLessThan(20.1);
  });
  it('finds the nearest place', () => {
    const n = nearestOnLine(line, [47.09, 8.02]);
    expect(n.i).toBe(20);
    expect(n.km).toBeCloseTo(10, 0);
    expect(n.offM).toBeGreaterThan(1400);
    expect(n.offM).toBeLessThan(1600);
  });
  it('is null without a line or a place', () => {
    expect(nearestOnLine([], [1, 2])).toBe(null);
    expect(nearestOnLine(line, [NaN, 2])).toBe(null);
  });
});

describe('windowOf', () => {
  it('replaces about two km on each side of the nearest place', () => {
    const w = windowOf(line, [47.09, 8.02]);
    expect(w.kmB - w.kmA).toBeGreaterThanOrEqual(4);
    expect(w.kmB - w.kmA).toBeLessThanOrEqual(5);
    expect(w.a).toBeLessThan(20);
    expect(w.b).toBeGreaterThan(20);
  });
  it('is shorter at the start of the route', () => {
    const w = windowOf(line, [47.001, 8.02]);
    expect(w.a).toBe(0);
  });
  it('is null for a place on the route and for a place far away', () => {
    expect(windowOf(line, [47.09, 8.0 + (NEAR_M / 2) / 75700])).toBe(null);
    expect(windowOf(line, [47.09, 8.5])).toBe(null);
  });
});

describe('eleAt, pointsOf', () => {
  it('reads the height between two points of the profile', () => {
    expect(eleAt(profile, 5)).toBe(500);
    expect(eleAt(profile, 0)).toBe(400);
    expect(eleAt(profile, 99)).toBe(400);
    expect(eleAt([], 5)).toBe(null);
  });
  it('gives every point a height', () => {
    const p = pointsOf(route);
    expect(p).toHaveLength(line.length);
    expect(p[20].ele).toBeGreaterThan(590);
    expect(pointsOf({ line, profile: [] })[0].ele).toBe(null);
  });
});

describe('spliceRoute', () => {
  const via = [47.09, 8.02];
  const win = windowOf(line, via);
  // the way of the router: out to the east and back, 8 km, with heights
  const routed = { line: [[line[win.a][0], 8, 520], [47.09, 8.02, 640], [line[win.b][0], 8, 560]], km: 8, gainM: 150 };
  it('keeps the start and the end and replaces the stretch', () => {
    const r = spliceRoute(route, win, routed);
    expect(r.name).toBe('Test');
    expect(r.file).toBe('x.gpx');
    expect(r.start.lat).toBeCloseTo(47, 3);
    expect(r.end.lat).toBeCloseTo(47.18, 3);
    expect(r.line.some((p) => Math.abs(p[1] - 8.02) < 1e-4)).toBe(true);
    expect(r.km).toBeGreaterThan(20);
    expect(r.profile.length).toBeGreaterThan(1);
  });
  it('adds the change to the stored length, not the length of the thinned line', () => {
    const r = spliceRoute({ ...route, km: 30 }, win, routed); // the stored length comes from the raw track: 10 km more than the thinned line
    const d = deltaOf({ ...route, km: 30 }, r);
    expect(d.km).toBeGreaterThanOrEqual(0.5);
    expect(d.km).toBeLessThan(3);
    expect(r.km).toBeCloseTo(30 + d.km, 1);
  });
  it('says what the change does', () => {
    const r = spliceRoute(route, win, routed);
    const d = deltaOf(route, r);
    expect(d.km).toBeGreaterThan(0);
    expect(d.gainM).not.toBe(null);
  });
  it('counts only the length without heights on the old route', () => {
    const bare = { ...route, profile: [], gainM: 0 };
    const r = spliceRoute(bare, win, routed);
    expect(r.km).toBeGreaterThan(20);
    expect(r.profile).toEqual([]);
  });
  it('asks the router about three places', () => {
    const w = wayOf(line, win, via);
    expect(w).toHaveLength(3);
    expect(w[1]).toEqual({ lat: 47.09, lon: 8.02 });
  });
});
