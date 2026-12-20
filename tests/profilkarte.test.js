// Bereich: Unterwegs und Karte
// Höhenprofil und Karte gemeinsam bewegen (Noah 20.12.2026): the km of the profile → the spot on the map, a zoomed stretch → the same stretch of the line.
import { describe, it, expect } from 'vitest';
import { kmPoints, kmPointsOf, spotAt, stretchOf } from '../src/lib/map/profilkarte.js';

// a straight line north, 3 points about 11.1 km apart; the GPX says 20 km (the line is scaled to it)
const line = [
  [47.0, 8.0],
  [47.1, 8.0],
  [47.2, 8.0],
];
const route = { line, km: 20 };

describe('profilkarte', () => {
  it('puts the spot where the profile km says, scaled to the route km', () => {
    const pts = kmPoints(route);
    expect(pts.at(-1).km).toBeCloseTo(20, 6);
    expect(spotAt(pts, 0)).toEqual({ lat: 47.0, lon: 8.0 });
    expect(spotAt(pts, 10).lat).toBeCloseTo(47.1, 4);
    expect(spotAt(pts, 5).lat).toBeCloseTo(47.05, 4);
    expect(spotAt(pts, 99).lat).toBeCloseTo(47.2, 6); // beyond the end: the end
  });
  it('gives nothing without a km or a line', () => {
    expect(spotAt(kmPoints(route), null)).toBe(null);
    expect(spotAt([], 3)).toBe(null);
    expect(spotAt(kmPointsOf([[47, 8]]), 1)).toBe(null);
  });
  it('a zoomed stretch is the same piece of the line, the whole route none', () => {
    const pts = kmPoints(route);
    const s = stretchOf(pts, { from: 5, to: 15 });
    expect(s[0][0]).toBeCloseTo(47.05, 4);
    expect(s.at(-1)[0]).toBeCloseTo(47.15, 4);
    expect(s).toHaveLength(3); // start, the middle point, end
    expect(stretchOf(pts, null)).toBe(null);
    expect(stretchOf(pts, { from: 5, to: 5 })).toBe(null);
  });
  it('without a route km the line keeps its own length', () => {
    const pts = kmPointsOf(line);
    expect(pts.at(-1).km).toBeGreaterThan(22);
  });
});
