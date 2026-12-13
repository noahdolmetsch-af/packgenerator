// Bereich: Unterwegs und Karte
import { describe, it, expect } from 'vitest';
import { edgeCourse } from '../src/lib/live/edgecourse.js';

// Fictional route: 1.5 km east, then 1.5 km north (a turn to the left), then east again
function line() {
  const pts = [];
  let lat = 47.0;
  let lon = 8.0;
  const step = 0.0001;
  for (let i = 0; i < 150; i++) pts.push([lat, (lon += step * 1.46)]);
  for (let i = 0; i < 150; i++) pts.push([(lat += step), lon]);
  for (let i = 0; i < 150; i++) pts.push([lat, (lon += step * 1.46)]);
  return pts;
}
const places = [
  { lat: 47.0, lon: 8.01, name: 'Dorfladen', kind: 'shop', km: 0.8 },
  { lat: 47.005, lon: 8.022, name: '', kind: 'water', km: 2.1 },
  { lat: 47.01, lon: 8.03, name: 'Hütte', kind: 'shelter', km: 3.0 }, // not a standard kind: stays out
];
const fit = (b) => b instanceof Uint8Array && b.length > 14 && String.fromCharCode(...b.slice(8, 12)) === '.FIT';

describe('Strecke an den Edge schicken', () => {
  it('writes one FIT course with the standard places and every turn', () => {
    const c = edgeCourse({ line: line(), name: 'Testrunde' }, places, { name: 'Testrunde', kindName: (k) => `kind:${k}`, text: (k) => k });
    expect(fit(c.bytes)).toBe(true);
    expect(c.places).toBe(2);
    expect(c.turns).toBeGreaterThanOrEqual(2);
    expect(c.cut).toBe(0);
  });
  it('names a place without a name by its kind and leaves non-standard kinds out', () => {
    const named = [];
    edgeCourse({ line: line() }, places, { kindName: (k) => (named.push(k), k), text: (k) => k });
    expect(named).toEqual(['water']);
  });
  it('still writes the route when the line has no turn or no place is known', () => {
    const straight = Array.from({ length: 60 }, (_, i) => [47.0, 8.0 + i * 0.0002]);
    const c = edgeCourse({ line: straight }, [], {});
    expect(fit(c.bytes)).toBe(true);
    expect(c.places).toBe(0);
    expect(c.turns).toBe(0);
  });
  it('gives null without a route of two points', () => {
    expect(edgeCourse(null, places)).toBeNull();
    expect(edgeCourse({ line: [[47, 8]] }, places)).toBeNull();
  });
});
