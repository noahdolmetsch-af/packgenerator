// Bereich: Touren
// «Quelle und Link» of an imported route (Noah 17.12.2026, Baustein E): a route read from a Ride with GPS link keeps where it came from;
// only https links on the source's own host are kept; an old route without a source reads as before. Fictional data only.
import { describe, it, expect } from 'vitest';
import { rwgpsSource, cleanSource, sourceOfRoute } from '../src/lib/route/quelle.js';
import { routeFromGpx } from '../src/lib/route/fromgpx.js';
import { tourOfTrip } from '../src/lib/route/eigene.js';
import { parseRwgpsLink } from '../src/lib/sources/rwgps.js';

const pts = Array.from({ length: 30 }, (_, i) => `<trkpt lat="${46.9 + i * 0.002}" lon="${7.4 + i * 0.003}"><ele>${500 + i * 5}</ele></trkpt>`).join('');
const GPX = `<?xml version="1.0"?><gpx version="1.1" creator="test"><trk><name>test_data_gtp_Runde</name><trkseg>${pts}</trkseg></trk></gpx>`;

describe('rwgpsSource', () => {
  it('a route and a ride link become a plain link', () => {
    expect(rwgpsSource({ kind: 'route', id: '12345', privacy: '' })).toEqual({ name: 'Ride with GPS', url: 'https://ridewithgps.com/routes/12345' });
    expect(rwgpsSource({ kind: 'trip', id: '9', privacy: '' }).url).toBe('https://ridewithgps.com/trips/9');
  });
  it('keeps the privacy code of a shared link, nothing else of the pasted text', () => {
    const ref = parseRwgpsLink('https://ridewithgps.com/routes/12345-name?privacy_code=abc123&utm_source=x');
    expect(rwgpsSource(ref).url).toBe('https://ridewithgps.com/routes/12345?privacy_code=abc123');
  });
  it('a bad ref has no source', () => {
    expect(rwgpsSource(null)).toBeNull();
    expect(rwgpsSource({ kind: 'x', id: '1' })).toBeNull();
    expect(rwgpsSource({ kind: 'route', id: 'abc' })).toBeNull();
  });
});

describe('cleanSource', () => {
  it('keeps https on the own host, with the name of the app', () => {
    expect(cleanSource({ name: 'Anything', url: 'https://ridewithgps.com/routes/1' })).toEqual({ name: 'Ride with GPS', url: 'https://ridewithgps.com/routes/1' });
  });
  it('drops other hosts, http, scripts and logins', () => {
    for (const url of ['http://ridewithgps.com/routes/1', 'https://evil.example/routes/1', 'javascript:alert(1)', 'https://ridewithgps.com.evil.example/x', 'https://u:p@ridewithgps.com/routes/1', 'not a link'])
      expect(cleanSource({ name: 'x', url })).toBeNull();
    expect(cleanSource(null)).toBeNull();
    expect(cleanSource({ name: 'x' })).toBeNull();
  });
});

describe('sourceOfRoute', () => {
  it('reads the new field first, then the older komoot field', () => {
    expect(sourceOfRoute({ origin: { name: 'x', url: 'https://ridewithgps.com/routes/1' }, komoot: 'https://www.komoot.com/tour/2' }).name).toBe('Ride with GPS');
    expect(sourceOfRoute({ komoot: 'https://www.komoot.com/tour/2' })).toEqual({ name: 'komoot', url: 'https://www.komoot.com/tour/2' });
  });
  it('an old route without any source has none', () => {
    expect(sourceOfRoute({ km: 3 })).toBeNull();
    expect(sourceOfRoute(null)).toBeNull();
  });
});

describe('through the import', () => {
  it('routeFromGpx keeps a valid source and leaves the route alone without one', () => {
    const a = routeFromGpx(GPX, 'a.gpx');
    expect('origin' in a).toBe(false);
    const b = routeFromGpx(GPX, 'a.gpx', rwgpsSource({ kind: 'route', id: '77', privacy: '' }));
    expect(b.origin).toEqual({ name: 'Ride with GPS', url: 'https://ridewithgps.com/routes/77' });
    expect(b.km).toBe(a.km);
    const c = routeFromGpx(GPX, 'a.gpx', { name: 'x', url: 'https://evil.example/' });
    expect('origin' in c).toBe(false);
  });
  it('the own tour of a trip carries the source, or null', () => {
    const r = routeFromGpx(GPX, 'a.gpx', rwgpsSource({ kind: 'route', id: '77', privacy: '' }));
    const trip = { id: 't1', title: 'Testrunde', days: 1, route: r };
    expect(tourOfTrip(trip).source.url).toBe('https://ridewithgps.com/routes/77');
    expect(tourOfTrip({ ...trip, route: routeFromGpx(GPX, 'a.gpx') }).source).toBeNull();
  });
});
