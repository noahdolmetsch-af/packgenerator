// Bereich: Touren
// «Der Rückblick lehrt die Vorschläge» (Noah 12.12.2026 «1a»): tasteOf, tasteMatch, tasteSort and the sort key.
import { describe, it, expect } from 'vitest';
import { pleasure, tasteOf, tasteMatch, tasteSort, MIN_LIKED } from '../src/lib/vorschlaege/geschmack.js';
import { sortTours, SORTS } from '../src/lib/vorschlaege/sortieren.js';

const tours = [
  { id: 'a', km: 42, single: 70 },
  { id: 'b', km: 55, single: 60 },
  { id: 'c', km: 48, single: 50 },
  { id: 'd', km: 20, single: 0 },
  { id: 'e', km: 50, single: 0 },
  { id: 'f', km: 20, single: 80 },
];
const trips = ['a', 'b', 'c'].map((id) => ({ id: `t-${id}`, fromTour: id }));
const joy = (v) => ({ fun: v, nature: v, flow: v, company: v });
const debriefs = (v = 5) => trips.map((x) => ({ tripId: x.id, joy: joy(v) }));

describe('pleasure', () => {
  it('is the mean of the answered scales, null without answer', () => {
    expect(pleasure({ joy: { fun: 5, nature: 3 } })).toBe(4);
    expect(pleasure({})).toBeNull();
  });
});

describe('tasteOf', () => {
  it('learns nothing from fewer than three pleasing tours', () => {
    expect(tasteOf({ debriefs: debriefs().slice(0, MIN_LIKED - 1), trips, tours })).toBeNull();
    expect(tasteOf({ debriefs: debriefs(3), trips, tours })).toBeNull();
  });
  it('reads the length and the single trail of the tours that pleased', () => {
    const taste = tasteOf({ debriefs: debriefs(), trips, tours });
    expect(taste.n).toBe(3);
    expect(taste.km.from).toBeLessThanOrEqual(45);
    expect(taste.km.to).toBeGreaterThanOrEqual(50);
    expect(taste.km.to - taste.km.from).toBeGreaterThanOrEqual(10);
    expect(taste.trail.pct).toBe(60);
  });
  it('has no single-trail trait when the pleasing tours are not trails', () => {
    const flat = tours.map((x) => ({ ...x, single: 5 }));
    expect(tasteOf({ debriefs: debriefs(), trips, tours: flat }).trail).toBeNull();
  });
  it('takes the length from the route of a trip when there is no tour', () => {
    const own = ['x', 'y', 'z'].map((id, i) => ({ id, route: { km: 30 + i * 5 } }));
    const taste = tasteOf({ debriefs: own.map((x) => ({ tripId: x.id, joy: joy(4) })), trips: own, tours: [] });
    expect(taste.trail).toBeNull();
    expect(taste.km.from).toBeLessThan(taste.km.to);
  });
});

describe('tasteMatch and tasteSort', () => {
  const taste = { n: 3, km: { from: 40, to: 60, n: 3 }, trail: { pct: 60, n: 3 } };
  it('counts the traits a tour has', () => {
    expect(tasteMatch(tours[0], taste)).toMatchObject({ km: true, trail: true, score: 2 });
    expect(tasteMatch(tours[3], taste).score).toBe(0);
    expect(tasteMatch(tours[4], taste)).toMatchObject({ km: true, trail: false, score: 1 });
    expect(tasteMatch(tours[0], null).score).toBe(0);
  });
  it('puts the most matching first and keeps the order of equals', () => {
    const list = [tours[3], tours[4], tours[0], tours[5], tours[1]];
    expect(tasteSort(list, taste).map((x) => x.id)).toEqual(['a', 'b', 'e', 'f', 'd']);
    expect(list.map((x) => x.id)).toEqual(['d', 'e', 'a', 'f', 'b']);
  });
  it('is a sort of the tour list', () => {
    expect(SORTS).toContain('taste');
    expect(sortTours(tours, 'taste', { taste }).map((x) => x.id).slice(0, 2)).toEqual(['a', 'b']);
    expect(sortTours(tours, 'taste', {}).map((x) => x.id)).toEqual(tours.map((x) => x.id));
  });
});
