// Bereich: Touren
import { describe, it, expect, vi } from 'vitest';
import { resample, stencil, slopeOf, terrainOf, slopeClasses, sectorOf, zoneMeters, steepest, loadTerrain, classOf } from '../src/lib/skivorschlaege/terrain.js';
import { lawinenLinks } from '../src/lib/skivorschlaege/lawinenlinks.js';

// A plane: 0.7 rise per metre to the north → 35° slope that faces south (it falls to the south).
const plane = (e, n) => 1000 + 0.7 * (n - 1200000) + 0 * e;
const LINE = Array.from({ length: 30 }, (_, i) => [46.5 + i * 0.0006, 8.0]); // about 2 km going north

describe('ski terrain', () => {
  it('gets slope and aspect right on a plane', () => {
    const { slope, aspect } = slopeOf(1000, 1000, 1014, 986);
    expect(slope).toBeCloseTo((Math.atan(0.7) * 180) / Math.PI, 3);
    expect(aspect).toBeCloseTo(180, 3);
    expect(slopeOf(14, -14, 0, 0).aspect).toBeCloseTo(270, 3); // rises to the east → faces west
    expect(slopeOf(0, 0, 0, 0).slope).toBe(0);
  });

  it('resamples a line equally and keeps its length', () => {
    const s = resample(LINE);
    expect(s.length).toBeGreaterThan(30);
    expect(s[0].d).toBe(0);
    const gaps = s.slice(1).map((p, i) => p.d - s[i].d);
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(0.001);
    expect(resample([[46, 8]])).toEqual([]);
  });

  it('builds four neighbours per point', () => {
    expect(stencil({ e: 100, n: 200 }, 20)).toEqual([[120, 200], [80, 200], [100, 220], [100, 180]]);
  });

  it('classes the metres of a route by steepness', () => {
    const samples = [0, 100, 200, 300, 400].map((d) => ({ d, e: 0, n: d }));
    const terr = terrainOf(samples, samples.flatMap(() => [1000, 1000, 1015, 985]));
    const c = slopeClasses(terr);
    expect(c.c35).toBeCloseTo(400, 3);
    expect(c.total).toBeCloseTo(400, 3);
    expect(classOf(29.9).key).toBe('c0');
    expect(classOf(30).key).toBe('c30');
    expect(classOf(45).key).toBe('c45');
    expect(steepest(terr)).toBeCloseTo(36.87, 1);
  });

  it('names sectors and counts the zone', () => {
    expect(sectorOf(0)).toBe('N');
    expect(sectorOf(359)).toBe('N');
    expect(sectorOf(180)).toBe('S');
    expect(sectorOf(225)).toBe('SW');
    const terr = [0, 100, 200].map((d, i) => ({ d, h: 2000 + i * 100, slope: 36, aspect: 180 }));
    expect(zoneMeters(terr)).toBe(200);
    expect(zoneMeters(terr, 2100)).toBe(150);
    expect(zoneMeters(terr, null, ['N', 'NE'])).toBe(0);
    expect(zoneMeters(terr, null, ['S'])).toBe(200);
  });

  it('loads the terrain with several requests and keeps the order', async () => {
    const calls = [];
    vi.stubGlobal('fetch', async (url) => {
      const geom = JSON.parse(decodeURIComponent(String(url).split('geom=')[1].split('&')[0]));
      calls.push(geom.coordinates.length);
      return { ok: true, json: async () => geom.coordinates.map(([e, n]) => ({ alts: { COMB: plane(e, n) }, dist: 0, easting: e, northing: n })) };
    });
    const terr = await loadTerrain(LINE);
    expect(terr.length).toBeGreaterThan(30);
    expect(Math.max(...calls)).toBeLessThanOrEqual(100);
    terr.forEach((p) => {
      expect(p.slope).toBeCloseTo((Math.atan(0.7) * 180) / Math.PI, 1);
      expect(p.aspect).toBeCloseTo(180, 1);
    });
    const again = await loadTerrain(LINE);
    expect(again).toBe(terr); // from memory
    vi.unstubAllGlobals();
  });

  it('returns null without a connection', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new Error('offline');
    });
    expect(await loadTerrain([[47, 8], [47.01, 8], [47.02, 8.01]])).toBeNull();
    vi.unstubAllGlobals();
  });
});

describe('White Risk links', () => {
  it('lists the four pages Noah named', () => {
    const l = lawinenLinks('de').map((x) => x.url);
    expect(l).toContain('https://whiterisk.ch/de/conditions');
    expect(l).toContain('https://whiterisk.ch/de/tour/tours');
    expect(l).toContain('https://whiterisk.ch/de/conditions/bulletin');
    expect(l).toContain('https://whiterisk.ch/de/conditions/snow-maps/new_snow');
    expect(lawinenLinks('en')[0].url.startsWith('https://whiterisk.ch/en/')).toBe(true);
  });
});
