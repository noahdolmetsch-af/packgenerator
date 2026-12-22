// Bereich: Touren
// Der Flug über eine Tour (Noah 21.12.2026 «1b 2a 3c 4a»): Gelände-Kacheln, Linie, Kamera. Nur erfundene Linien, kein Netz.
import { describe, it, expect } from 'vitest';
import { terrarium, tileXY, tilesFor, zoomFor, sampler, decodeTile, loadDem, TILE, MAX_TILES } from '../src/lib/flug/dem.js';
import { withSlopes, evenPoints, smooth, profileOf, climbOf, pieces, flightPath, pointAtS, cameraAt, lensOf, durationS, classKey, classesOf, bearingOf, distM, CLASS_COLOURS } from '../src/lib/flug/plan.js';

// a fictional line near 46.6 N, 8.6 E: 3 km to the north-east, climbing
const LINE = Array.from({ length: 31 }, (_, i) => [46.6 + i * 0.0006, 8.6 + i * 0.0009]);
// a fictional landscape: height rises 1 m per 2 m to the north (a slope of about 27°), flat to the east
const slope = (lat, lon) => 2000 + (lat - 46.6) * 111000 * 0.5 + 0 * lon;

describe('Terrain tiles', () => {
  it('decodes the Terrarium colours into metres', () => {
    expect(terrarium(128, 0, 0)).toBe(0);
    expect(terrarium(137, 208, 0)).toBe(2512); // 137*256 + 208 - 32768
    expect(terrarium(128, 1, 128)).toBeCloseTo(1.5, 5);
  });
  it('finds the tile of a point and keeps it inside the world', () => {
    const a = tileXY(46.6, 8.6, 10);
    expect(Math.floor(a.x)).toBe(536);
    expect(Math.floor(a.y)).toBe(361);
    const pole = tileXY(89, 0, 4);
    expect(pole.y).toBeGreaterThanOrEqual(0);
  });
  it('lists every tile once, with the neighbour when a point sits at an edge', () => {
    const pts = [{ lat: 46.6, lon: 8.6 }, { lat: 46.6001, lon: 8.6001 }];
    expect(tilesFor(pts, 12).length).toBe(1);
    const { x, y } = tileXY(46.6, 8.6, 12);
    const edge = { lat: 46.6, lon: ((Math.floor(x) + 0.001) / 2 ** 12) * 360 - 180 };
    expect(tilesFor([edge], 12).length).toBe(2);
    expect(y).toBeGreaterThan(0);
  });
  it('lowers the zoom for a long tour so that it needs at most 40 tiles', () => {
    const long = Array.from({ length: 200 }, (_, i) => ({ lat: 46 + i * 0.01, lon: 8 + i * 0.015 }));
    const z = zoomFor(long, 13);
    expect(z).toBeLessThan(13);
    expect(tilesFor(long, z).length).toBeLessThanOrEqual(MAX_TILES);
    expect(zoomFor([{ lat: 46.6, lon: 8.6 }], 14)).toBe(14);
  });
  it('samples between four pixels (bilinear) and knows a missing tile', () => {
    const z = 10;
    const { x, y } = tileXY(46.6, 8.6, z);
    const arr = new Float32Array(TILE * TILE);
    for (let i = 0; i < arr.length; i++) arr[i] = (i % TILE) * 2; // 2 m per pixel to the east
    const tiles = new Map([[`${z}/${Math.floor(x)}/${Math.floor(y)}`, arr]]);
    const h = sampler(tiles, z);
    const a = h(46.6, 8.6);
    const b = h(46.6, 8.6 + 360 / 2 ** z / TILE); // one pixel east
    expect(b - a).toBeCloseTo(2, 3);
    expect(Number.isNaN(sampler(new Map(), z)(46.6, 8.6))).toBe(true);
  });
  it('turns RGBA bytes into heights and loads tiles with the fetcher it is given; one lost tile does not stop it', async () => {
    const rgba = new Uint8Array(TILE * TILE * 4);
    for (let i = 0; i < TILE * TILE; i++) rgba.set([128 + 8, 0, 0, 255], i * 4);
    expect(decodeTile(rgba)[5]).toBe(2048);
    const pts = evenPoints(LINE);
    const asked = [];
    const dem = await loadDem(pts, { maxZ: 12, fetchTile: async (tl) => (asked.push(tl), asked.length === 2 ? null : decodeTile(rgba)) });
    expect(dem.wanted).toBe(asked.length);
    expect(dem.loaded).toBe(asked.length - (asked.length >= 2 ? 1 : 0));
    expect(dem.heightAt(46.6, 8.6)).toBeGreaterThan(2000);
  });
});

describe('The line and the colour of its steepness', () => {
  it('makes the line even and keeps the length', () => {
    const pts = evenPoints(LINE);
    expect(pts[0].d).toBe(0);
    const total = pts.at(-1).d;
    expect(total).toBeGreaterThan(2800);
    expect(total).toBeLessThan(4200);
    const gaps = pts.slice(1).map((p, i) => p.d - pts[i].d);
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(0.001);
    expect(evenPoints([[46, 8]])).toEqual([]);
    expect(evenPoints([[46, 8], [46, 8]])).toEqual([]);
  });
  it('smooths with the neighbours and skips holes', () => {
    expect(smooth([0, 10, 0], 1)[1]).toBeCloseTo(10 / 3, 5);
    expect(smooth([1, NaN, 3], 1)[1]).toBe(2);
  });
  it('colours a ski tour by the slope of the terrain (degrees) and any other tour by the grade of the way (per cent)', () => {
    const pts = evenPoints(LINE);
    const ski = profileOf(pts, slope, true);
    // 1 m up per 2 m north: about 26.6°, which is under 30°
    expect(ski[10].v).toBeGreaterThan(25);
    expect(ski[10].v).toBeLessThan(28);
    expect(ski[10].cls).toBe('c0');
    const steep = profileOf(pts, (la) => 2000 + (la - 46.6) * 111000 * 0.9, true);
    expect(['c35', 'c40']).toContain(steep[10].cls);
    const bike = profileOf(pts, slope, false);
    // the line runs north-east: the grade of the way is lower than the terrain slope but over 10 %
    expect(bike[10].v).toBeGreaterThan(10);
    expect(['g10', 'g15']).toContain(bike[10].cls);
    expect(classKey(2, false)).toBe('g0');
    expect(classKey(46, true)).toBe('c45');
    expect(classesOf(true).every((c) => CLASS_COLOURS[c.key])).toBe(true);
    expect(classesOf(false).every((c) => CLASS_COLOURS[c.key])).toBe(true);
  });
  it('carries on with the last known height when a point has none', () => {
    const pts = evenPoints(LINE);
    const prof = profileOf(pts, (la, lo) => (la > 46.608 ? NaN : slope(la, lo)), false);
    expect(prof.every((p) => Number.isFinite(p.h))).toBe(true);
  });
  it('adds up the climb and the descent', () => {
    expect(climbOf([{ h: 100 }, { h: 150 }, { h: 120 }, { h: 160 }])).toEqual({ up: 90, down: 30 });
  });
  it('cuts the line into pieces of one class that touch each other', () => {
    const prof = [
      { lat: 1, lon: 1, cls: 'a' },
      { lat: 2, lon: 2, cls: 'a' },
      { lat: 3, lon: 3, cls: 'b' },
      { lat: 4, lon: 4, cls: 'b' },
    ];
    const p = pieces(prof);
    expect(p.map((x) => x.cls)).toEqual(['a', 'b']);
    expect(p[0].coords.at(-1)).toEqual(p[1].coords[0]);
  });
});

describe('Slopes of the swisstopo model for ski tours', () => {
  it('replace the slope of the tiles and give the class of the model, with the distance stretched to the same length', () => {
    const pts = evenPoints(LINE);
    const prof = profileOf(pts, slope, true);
    const end = pts.at(-1).d * 1.002; // the model measures a little longer
    const terr = [{ d: 0, slope: 20 }, { d: end / 2, slope: 38 }, { d: end, slope: 20 }];
    const out = withSlopes(prof, terr);
    expect(out[0].cls).toBe('c0');
    const mid = out[Math.floor(out.length / 2)];
    expect(['c35', 'c40']).toContain(mid.cls);
    expect(mid.v).toBeGreaterThan(36);
    expect(withSlopes(prof, null)).toBe(prof);
    expect(withSlopes(prof, [])).toBe(prof);
  });
});

describe('The flight and the camera', () => {
  const prof = profileOf(evenPoints(LINE), slope, true);
  const ski = flightPath(prof, true);
  const bike = flightPath(prof, false);
  it('a ski tour goes up and comes back down on the same line, any other tour goes once', () => {
    expect(ski.total).toBeCloseTo(2 * ski.turn, 3);
    expect(pointAtS(ski, 0).phase).toBe('up');
    expect(pointAtS(ski, ski.total - 1).phase).toBe('down');
    const top = pointAtS(ski, ski.turn);
    expect(top.h).toBeCloseTo(prof.at(-1).h, 0);
    const back = pointAtS(ski, ski.total);
    expect(back.lat).toBeCloseTo(prof[0].lat, 4);
    expect(bike.total).toBe(bike.turn);
    expect(flightPath([], true).pts).toEqual([]);
  });
  it('carries on in the same direction before the start and after the end', () => {
    const before = pointAtS(bike, -200);
    expect(distM(before, pointAtS(bike, 0))).toBeCloseTo(200, -1);
    expect(before.lat).toBeLessThan(prof[0].lat);
  });
  it('keeps the camera behind the point, above the ground and looking forward and down', () => {
    const lens = lensOf(bike.total);
    const c = cameraAt(bike, 1500, lens);
    expect(c.pos.alt).toBeGreaterThan(c.here.h + lens.hover - 1);
    expect(c.pitch).toBeGreaterThanOrEqual(25);
    expect(c.pitch).toBeLessThanOrEqual(80);
    expect(Math.abs(c.bearing - bearingOf(prof[0], prof.at(-1)))).toBeLessThan(10);
    expect(distM(c.pos, c.here)).toBeGreaterThan(lens.back * 0.8);
  });
  it('never jumps: the view moves a little between two steps, also at the summit of a ski tour', () => {
    const lens = lensOf(ski.total);
    let prev = cameraAt(ski, 0, lens);
    let maxTurn = 0;
    let maxMove = 0;
    for (let s = 20; s <= ski.total; s += 20) {
      const c = cameraAt(ski, s, lens);
      const dB = Math.abs(((c.bearing - prev.bearing + 540) % 360) - 180);
      maxTurn = Math.max(maxTurn, dB);
      maxMove = Math.max(maxMove, distM(c.pos, prev.pos), Math.abs(c.pos.alt - prev.pos.alt));
      prev = c;
    }
    expect(maxTurn).toBeLessThan(14); // degrees per 20 m of flight
    expect(maxMove).toBeLessThan(60);
  });
  it('a flight takes between 40 s and 2 minutes at normal speed', () => {
    expect(durationS(500)).toBe(40);
    expect(durationS(100000)).toBe(120);
    expect(durationS(4000)).toBe(80);
  });
});
