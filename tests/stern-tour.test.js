// Bereich: Unterwegs und Karte
import { describe, it, expect } from 'vitest';
import { stopsOf, starName, routeGpx } from '../src/lib/gpxstops.js';
import { withStars } from '../src/lib/live/sterne-live.js';
import { restStops } from '../src/lib/live/rast.js';
import { toggleStar } from '../src/lib/orte/sterne.js';

const P = (i, extra = {}) => ({ id: `node/${i}`, lat: 47 + i * 0.001, lon: 8, km: i, kind: 'shop', name: `Laden ${i}`, ...extra });

describe('Stern Muss auf der Tour-Seite', () => {
  it('a place with a star goes in whatever the kind chips say', () => {
    const out = stopsOf([P(1), P(2, { kind: 'food', star: 'must' }), P(3, { kind: 'food' })], { kinds: ['shop'] });
    expect(out.map((s) => s.name)).toEqual(['Laden 1', 'Laden 2']);
    expect(out[1].star).toBe('must');
  });
  it('too many: the starred stay, then the others by km, the result is by km again', () => {
    const pts = [P(1), P(2), P(3), P(4, { star: 'must' }), P(5, { star: 'maybe' })];
    const out = stopsOf(pts, { max: 3 });
    expect(out.map((s) => s.km)).toEqual([1, 4, 5]);
  });
  it('a twin with a star replaces the one without', () => {
    const out = stopsOf([P(1), { ...P(1), id: 'node/99', star: 'must' }]);
    expect(out).toHaveLength(1);
    expect(out[0].star).toBe('must');
  });
  it('the name on the device starts with the mark of the star', () => {
    expect(starName({ name: 'Dorfladen', star: 'must' })).toBe('! Dorfladen');
    expect(starName({ name: '', star: 'tired' }, 'Shop')).toBe('Z Shop');
    expect(starName({ name: 'Dorfladen', star: '' })).toBe('Dorfladen');
    const gpx = routeGpx({ name: 'R', line: [[47, 8], [47.01, 8]] }, [P(1, { star: 'must' })]);
    expect(gpx).toContain('! Laden 1');
  });
  it('a star set on the tour page puts the place first in «Rast suchen» on the ride', () => {
    const places = [P(10, { distKm: 0 }), P(11), P(12)].map((p, i) => ({ ...p, km: 10 + i * 5, hours: '' }));
    const value = toggleStar(null, { id: 'node/12', name: 'Laden 12', kind: 'shop', lat: places[2].lat, lon: places[2].lon }, { day: '2027-01-01' });
    const rows = restStops({ pois: withStars(places, value), km: 9, rangeKm: 30 }).rows;
    expect(rows[0].id).toBe('node/12');
    expect(rows[0].star).toBe('must');
  });
});
