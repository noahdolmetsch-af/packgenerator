// Bereich: Touren
import { describe, it, expect } from 'vitest';
import { alongCells, classOf } from '../src/lib/skivorschlaege/terrain.js';

const terr = (slopes) => slopes.map((slope, i) => ({ d: i * 50, h: 1000 + i * 10, slope }));

describe('Routenseite: the steepness bar runs along the route', () => {
  it('puts the steep stretch where it is, start to peak', () => {
    const cells = alongCells(terr([10, 12, 15, 33, 38, 41, 20, 10]), 8);
    expect(cells).toEqual(['c0', 'c0', 'c0', 'c30', 'c35', 'c40', 'c0', 'c0']);
  });
  it('takes the steepest class of a cell and carries a cell without sample on', () => {
    const cells = alongCells([{ d: 0, slope: 10, h: 0 }, { d: 10, slope: 47, h: 0 }, { d: 1000, slope: 5, h: 0 }], 4);
    expect(cells[0]).toBe('c45');
    expect(cells[1]).toBe('c45'); // no sample there: the class before
    expect(cells.length).toBe(3); // never more cells than samples
  });
  it('a route without two samples gives no bar', () => {
    expect(alongCells([], 10)).toEqual([]);
    expect(alongCells([{ d: 0, slope: 20, h: 0 }], 10)).toEqual([]);
    expect(classOf(30).key).toBe('c30');
  });
});

import { weiterOf } from '../src/lib/nav/weiter.js';
describe('Routenseite: the way on from a ski route', () => {
  it('points to the ski suggestions, not to the bike page', () => {
    const hrefs = weiterOf('#/trips/vorschlaege/sk-1853').map((r) => r.href);
    expect(hrefs[0]).toBe('#/trips/vorschlaege/ski');
    expect(hrefs).not.toContain('#/trips/vorschlaege');
  });
  it('a bike route keeps its way on', () => {
    expect(weiterOf('#/trips/vorschlaege/abc')[0].href).toBe('#/trips/vorschlaege');
  });
});
