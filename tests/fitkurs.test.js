// Bereich: Touren
// «An den Edge schicken» für jede Tour (Noah «1 2 4 5» 16.12.2026, Idee 5): FIT-Kurs mit Orten und Abbiegepunkten. Erfundene Linie, kein Netz.
import { describe, it, expect } from 'vitest';
import { pointsWithEle, courseParts, courseBytes } from '../src/lib/route/fitkurs.js';

/** A line with a right-angle corner every 2 km: east, north, east, north … (about 20 km). */
function stairs() {
  const line = [];
  let lat = 47.0;
  let lon = 8.0;
  line.push([lat, lon]);
  for (let k = 0; k < 10; k++) {
    for (let i = 0; i < 20; i++) {
      if (k % 2 === 0) lon += 0.0009 / 1;
      else lat += 0.0007;
      line.push([lat, lon]);
    }
  }
  return line;
}
const STOPS = [
  { lat: 47.0, lon: 8.02, name: 'Beiz', kind: 'food' },
  { lat: 47.0, lon: 8.04, name: 'Brunnen', kind: 'water' },
];

describe('FIT-Kurs: Teile', () => {
  it('lays a series of heights over a line without heights', () => {
    const p = pointsWithEle([[47, 8], [47, 8.1], [47, 8.2]], [500, 600, 700]);
    expect(p.map((x) => x.ele)).toEqual([500, 600, 700]);
    expect(pointsWithEle([[47, 8, 650], [47, 8.1]], null).map((x) => x.ele)).toEqual([650, null]);
    expect(pointsWithEle([], [1, 2])).toEqual([]);
  });
  it('counts the places and the turns', () => {
    const c = courseParts({ line: stairs(), km: 20, stops: STOPS });
    expect(c.stops).toBe(2);
    expect(c.turns).toBeGreaterThan(0);
    expect(c.places.length).toBe(2 + c.turns);
    expect(c.places.slice(0, 2).map((p) => p.name)).toEqual(['Beiz', 'Brunnen']);
  });
  it('has no turns on a straight line and nothing on a short one', () => {
    const straight = Array.from({ length: 200 }, (_, i) => [47, 8 + i * 0.001]);
    expect(courseParts({ line: straight, km: 15, stops: [] }).turns).toBe(0);
    expect(courseParts({ line: [[47, 8]], km: 0, stops: STOPS }).turns).toBe(0);
  });
});

describe('FIT-Kurs: die Datei', () => {
  it('writes a FIT file with the course points', () => {
    const c = courseBytes({ line: stairs(), ele: [500, 560, 520], km: 20, name: 'Testrunde', stops: STOPS });
    expect(c.bytes).toBeInstanceOf(Uint8Array);
    expect(String.fromCharCode(...c.bytes.slice(8, 12))).toBe('.FIT');
    expect(c.places.length).toBeGreaterThan(2);
    const bare = courseBytes({ line: stairs(), km: 20, name: 'Testrunde', stops: [] });
    expect(bare.bytes.length).toBeLessThan(c.bytes.length);
  });
  it('gives null for a line that is too short', () => {
    expect(courseBytes({ line: [[47, 8]], stops: STOPS })).toBeNull();
    expect(courseBytes({})).toBeNull();
  });
});
