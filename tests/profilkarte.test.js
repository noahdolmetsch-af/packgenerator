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

import { stopsOf, nearStop, stopKind, stopsOfEinkehr } from '../src/lib/map/profilkarte.js';

describe('profilkarte: stops (Schritt 2)', () => {
  const places = [
    { id: 'a', kind: 'food', sub: 'restaurant', name: 'Gasthof', lat: 47.1, lon: 8.0, km: 10, planned: true },
    { id: 'b', kind: 'food', sub: 'cafe', name: 'Kafi', lat: 47.15, lon: 8.0, km: 15 }, // not planned: left out
    { id: 'c', kind: 'water', name: 'Brunnen', lat: 47.05, lon: 8.0, km: 5, planned: true },
  ];
  const pois = [
    { id: 1, kind: 'water', name: 'Dorfbrunnen', lat: 47.0501, lon: 8.0, km: 5.01 }, // the planned fountain again: once
    { id: 2, kind: 'shop', name: 'Velo', lat: 47.12, lon: 8.0, km: 12 },
    { id: 3, kind: 'toilet', name: 'x', lat: 47.12, lon: 8.0, km: 12 }, // unknown kind
  ];
  it('takes the planned places and the fountains and shops, once each, by km', () => {
    const s = stopsOf({ pois, places, label: (k, n) => `${k}:${n}` });
    expect(s.map((x) => x.id)).toEqual(['pl-c', 'pl-a', 'poi-2']);
    expect(s[1]).toMatchObject({ kind: 'food', planned: true, label: 'food:Gasthof' });
    expect(s[2]).toMatchObject({ kind: 'shop', planned: false });
  });
  it('knows the kinds of both lists', () => {
    expect(stopKind({ kind: 'repair' })).toBe('repair');
    expect(stopKind({ kind: 'food', sub: 'cafe' }, 'place')).toBe('cafe');
    expect(stopKind({ kind: 'shop' }, 'place')).toBe('store');
    expect(stopKind({ kind: 'toilet' })).toBe(null);
  });
  it('finds the stop near the cursor, a planned one first', () => {
    const s = stopsOf({ pois, places });
    expect(nearStop(s, 5.1, 0.3)?.id).toBe('pl-c');
    expect(nearStop(s, 11.9, 0.3)?.id).toBe('poi-2');
    expect(nearStop(s, 8, 0.3)).toBe(null);
    expect(nearStop(s, null)).toBe(null);
    const tie = [{ id: 'p', km: 1, planned: false }, { id: 'q', km: 1, planned: true }];
    expect(nearStop(tie, 1)?.id).toBe('q');
  });
  it('turns the places of «A stop on the way» into stops', () => {
    const s = stopsOfEinkehr([{ id: 9, kind: 'hut', name: 'Hütte', km: 20 }, { id: 8, kind: 'fountain', km: 3 }, { id: 7, kind: 'x', km: 1 }]);
    expect(s.map((x) => [x.id, x.kind])).toEqual([['ek-8', 'water'], ['ek-9', 'food']]);
  });
});
