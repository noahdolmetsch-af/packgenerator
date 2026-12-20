// Bereich: Rennen
// «Ersatzplan» im Rennmodus (Noah 20.12.2026): the reaches of step 1, the nearest station of step 2, the two links of step 3 and the live search with an invented answer.
import { describe, it, expect } from 'vitest';
import { bedsAround, nearestStation, bookingUrl, mapsUrl, liveBeds } from '../src/lib/race/ersatz.js';

const pois = [
  { id: 'a', kind: 'sleep', sub: 'hotel', name: 'Hotel A', km: 100 },
  { id: 'b', kind: 'sleep', sub: 'camp_site', name: 'Camping B', km: 150 },
  { id: 'c', kind: 'sleep', sub: 'hotel', name: 'Hotel C', km: 190 },
  { id: 'd', kind: 'sleep', sub: 'hotel', name: 'Hotel D', km: 400 },
  { id: 's1', kind: 'station', name: 'Bahnhof Eins', km: 90, offKm: 0.2 },
  { id: 's2', kind: 'station', name: 'Bahnhof Zwei', km: 160, offKm: 0.3 },
  { id: 'f', kind: 'food', name: 'Gasthaus', km: 140 },
];

describe('step 1: look further', () => {
  it('lists the nearest places around the evening target, before and after it, nearest first, only places to sleep', () => {
    const r = bedsAround({ pois, target: { km: 175 }, km: 120, rangeKm: 100 });
    expect(r.map((p) => p.name)).toEqual(['Hotel C', 'Camping B', 'Hotel A']);
    expect(r.map((p) => p.away)).toEqual([15, -25, -75]);
  });
  it('leaves out what is further than the range and what lies far behind you', () => {
    const r = bedsAround({ pois, target: { km: 175 }, km: 120, rangeKm: 30 });
    expect(r.map((p) => p.name)).toEqual(['Hotel C', 'Camping B']);
    expect(bedsAround({ pois, target: { km: 175 }, km: 160, rangeKm: 100 }).some((p) => p.name === 'Hotel A')).toBe(false); // 60 km behind you
  });
  it('without a target or places: nothing', () => {
    expect(bedsAround({ pois, target: null })).toEqual([]);
    expect(bedsAround({ pois: [], target: { km: 10 } })).toEqual([]);
  });
});

describe('step 2: the nearest station', () => {
  it('is the one nearest to you, before or behind, with its distance along the route', () => {
    expect(nearestStation(pois, 130)).toMatchObject({ name: 'Bahnhof Zwei', off: 30 });
    expect(nearestStation(pois, 100)).toMatchObject({ name: 'Bahnhof Eins', off: -10 });
    expect(nearestStation([], 100)).toBeNull();
  });
});

describe('step 3: the links', () => {
  it('Booking.com: the position at about 100 m, tonight and the night after, one guest', () => {
    const u = new URL(bookingUrl({ lat: 46.123456, lon: 8.654321, day: '2026-12-31' }));
    expect(u.hostname).toBe('www.booking.com');
    expect(u.searchParams.get('latitude')).toBe('46.123');
    expect(u.searchParams.get('longitude')).toBe('8.654');
    expect(u.searchParams.get('checkin')).toBe('2026-12-31');
    expect(u.searchParams.get('checkout')).toBe('2027-01-01');
    expect(u.searchParams.get('group_adults')).toBe('1');
  });
  it('Google Maps: hotels around the rounded position', () => {
    expect(mapsUrl({ lat: 46.123456, lon: 8.654321 })).toBe('https://www.google.com/maps/search/hotel/@46.123,8.654,13z');
  });
});

describe('the live search', () => {
  it('asks around the position and returns the named places nearest first with the distance as the crow flies', async () => {
    const answer = { elements: [
      { type: 'node', id: 2, lat: 46.2, lon: 8.1, tags: { tourism: 'guest_house', name: 'Gasthof Fern', phone: '+41 00 000 00 00' } },
      { type: 'node', id: 1, lat: 46.01, lon: 8.0, tags: { tourism: 'hotel', name: 'Hotel Nah' } },
      { type: 'node', id: 3, lat: 46.0, lon: 8.0, tags: { amenity: 'cafe', name: 'Kein Bett' } },
    ] };
    let asked = '';
    const fetcher = async (url, init) => {
      asked = decodeURIComponent(init.body);
      return { ok: true, status: 200, json: async () => answer };
    };
    const r = await liveBeds({ lat: 46.0, lon: 8.0 }, { fetcher });
    expect(asked).toContain('around:30000,46,8');
    expect(r.map((s) => s.name)).toEqual(['Hotel Nah', 'Gasthof Fern']);
    expect(r[0].km).toBeLessThan(r[1].km);
  });
});
