// Bereich: Touren
// «Weitere Stimmen» der Tourenvorschlaege (Noah 17.12.2026): only links; the place is the start rounded to two places;
// no start, no links.
import { describe, it, expect } from 'vitest';
import { stimmenOf, startOf } from '../src/lib/vorschlaege/stimmen.js';

const tour = { id: 'sm-1', line: [[47.37789, 8.54031], [47.4, 8.6]] };

describe('start', () => {
  it('rounds to two places (about 1 km)', () => {
    expect(startOf(tour)).toEqual([47.38, 8.54]);
  });
  it('no line or a bad point has no start', () => {
    expect(startOf(null)).toBeNull();
    expect(startOf({ line: [] })).toBeNull();
    expect(startOf({ line: [['x', 'y']] })).toBeNull();
  });
});

describe('links', () => {
  it('three links in a stable order, all https', () => {
    const l = stimmenOf(tour);
    expect(l.map((s) => s.id)).toEqual(['komoot', 'waymarked', 'osmmap']);
    for (const s of l) expect(s.href.startsWith('https://')).toBe(true);
  });
  it('only the rounded start is in the links', () => {
    for (const s of stimmenOf(tour)) {
      expect(s.href).toMatch(/47\.38/);
      expect(s.href).toMatch(/8\.54/);
      expect(s.href).not.toMatch(/47\.377|8\.5403|47\.4/);
    }
  });
  it('komoot gets the mountain bike sport, the others the zoom 13', () => {
    const [k, w, o] = stimmenOf(tour);
    expect(k.href).toContain('sport=mtb');
    expect(w.href).toBe('https://mtb.waymarkedtrails.org/#?map=13!47.38!8.54');
    expect(o.href).toBe('https://www.openstreetmap.org/#map=13/47.38/8.54');
  });
  it('a tour without a start has none', () => {
    expect(stimmenOf({ line: [] })).toEqual([]);
  });
});

describe('ski tour suggestions', () => {
  it('two links: Komoot for ski tours and the map, no Waymarked Trails', () => {
    const l = stimmenOf(tour, 'ski');
    expect(l.map((s) => s.id)).toEqual(['komoot', 'osmmap']);
    expect(l[0].href).toContain('sport=skitour');
    expect(l[1].href).toBe('https://www.openstreetmap.org/#map=13/47.38/8.54');
  });
  it('the start is rounded here too', () => {
    for (const s of stimmenOf(tour, 'ski')) expect(s.href).not.toMatch(/47\.377|8\.5403/);
  });
});
