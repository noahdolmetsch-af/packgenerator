// Bereich: Neuland, Träume und Abenteuer
// «Seen» Schritt 2 (Noah «2b» 23.12.2026): the lakes on the way of a tour suggestion and the filter «With a new lake». Made-up tours and lakes; no network.
import { describe, it, expect } from 'vitest';
import { lakeList, lakesAlong, lakeIndex, reachedLakes, neuOk, NEU_MODES, LAKE_NEAR_KM, freshSpots } from '../src/lib/vorschlaege/neuland.js';

// a tour going east along lat 47.0 from lon 8.0 to 8.2 (about 15 km)
const TOUR = { id: 't1', line: [[47.0, 8.0], [47.0, 8.05], [47.0, 8.1], [47.0, 8.15], [47.0, 8.2]] };
const FAR = { id: 't2', line: [[46.0, 7.0], [46.0, 7.1]] };
const col = (items, visited = []) => [{ id: 'lakes', items, visited: new Map(visited.map((id) => [id, { day: '2026-01-01', by: 'auto' }])) }];
const pt = (id, lat, lon, r = 0.2, extra = {}) => ({ id, name: id, kind: 'point', lat, lon, r, region: 'ZH', ...extra });
// a square lake with a shape, lon 8.08–8.12, lat 47.001–47.01 (the line runs 110 m south of it)
const shape = { id: 'big', name: 'big', kind: 'lake', rings: [new Float64Array([8.08, 47.001, 8.12, 47.001, 8.12, 47.01, 8.08, 47.01, 8.08, 47.001])], bbox: [8.08, 47.001, 8.12, 47.01] };

describe('lakeList', () => {
  it('lists points with their reach (radius plus 300 m) and shapes with 300 m', () => {
    const list = lakeList(col([pt('a', 47.0, 8.0, 0.5, { alt: 1800 }), shape]));
    expect(list.find((l) => l.id === 'a')).toMatchObject({ kind: 'lake', reach: 0.5 + LAKE_NEAR_KM, alt: 1800 });
    expect(list.find((l) => l.id === 'big')).toMatchObject({ reach: LAKE_NEAR_KM });
  });
  it('is empty without the collection', () => {
    expect(lakeList([])).toEqual([]);
    expect(lakeList([{ id: 'passes', items: [] }])).toEqual([]);
  });
});

describe('lakesAlong', () => {
  const list = lakeList(col([pt('near', 47.002, 8.03, 0.1), pt('away', 47.05, 8.03, 0.1), pt('big-radius', 47.01, 8.18, 1.0), shape]));
  it('finds the lakes the line comes near, in the order of the tour, with the km', () => {
    const along = lakesAlong(TOUR, list);
    expect(along.map((l) => l.id)).toEqual(['near', 'big', 'big-radius']);
    expect(along[0].km).toBeGreaterThan(1);
    expect(along[0].km).toBeLessThan(4);
  });
  it('leaves out a lake that lies further away than its radius plus 300 m', () => {
    expect(lakesAlong(TOUR, list).some((l) => l.id === 'away')).toBe(false);
  });
  it('a tour far away has none; a tour without a line has none', () => {
    expect(lakesAlong(FAR, list)).toEqual([]);
    expect(lakesAlong({ id: 'x' }, list)).toEqual([]);
  });
  it('lakeIndex gives the list for every tour', () => {
    const m = lakeIndex([TOUR, FAR], list);
    expect(m.get('t1').length).toBe(3);
    expect(m.get('t2')).toEqual([]);
  });
});

describe('new lakes and the filter', () => {
  it('reachedLakes reads the visited lakes; freshSpots leaves them out', () => {
    const c = col([pt('near', 47.002, 8.03, 0.1), pt('other', 47.002, 8.15, 0.1)], ['near']);
    const reached = reachedLakes(c);
    expect(reached.has('near')).toBe(true);
    const along = lakesAlong(TOUR, lakeList(c));
    expect(freshSpots(along, reached).map((l) => l.id)).toEqual(['other']);
  });
  it('the mode «lakes» passes only tours with a new lake', () => {
    expect(NEU_MODES).toContain('lakes');
    expect(neuOk('lakes', { freshLakes: [{ id: 'a' }] })).toBe(true);
    expect(neuOk('lakes', { freshLakes: [] })).toBe(false);
    expect(neuOk('lakes', {})).toBe(false);
  });
});
