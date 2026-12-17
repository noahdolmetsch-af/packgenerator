// Bereich: Touren
// «Meine Route wie ein Vorschlag» (Noah «1 2 4 5» 16.12.2026): the route of a trip shaped like a tour of the suggestions.
import { describe, it, expect } from 'vitest';
import { tourOfTrip, eleSeries, clsOf, techOf, hasOwnRoute, isOwnId, tripIdOf, ownIdOf } from '../src/lib/route/eigene.js';
import { technikOf } from '../src/lib/vorschlaege/technik.js';

const line = Array.from({ length: 50 }, (_, i) => [47.3 + i * 0.002, 8.5 + (i % 5) * 0.001]);
const trip = (over = {}) => ({ id: 'abc-1', title: 'Testrunde', days: 1, route: { name: 'Meine Runde', km: 40, gainM: 900, lossM: 880, line, profile: [[0, 400], [20, 700], [40, 410]] }, ...over });

describe('ids', () => {
  it('own ids carry the trip id', () => {
    expect(ownIdOf({ id: 'abc-1' })).toBe('own-abc-1');
    expect(isOwnId('own-abc-1')).toBe(true);
    expect(isOwnId('sm-12')).toBe(false);
    expect(tripIdOf('own-abc-1')).toBe('abc-1');
    expect(tripIdOf('sm-12')).toBe(null);
  });
});

describe('eleSeries', () => {
  it('spreads the heights evenly and keeps the ends', () => {
    const e = eleSeries([[0, 400], [20, 700], [40, 410]], 40, 5);
    expect(e).toEqual([400, 550, 700, 555, 410]);
  });
  it('is empty without a profile', () => {
    expect(eleSeries([], 40)).toEqual([]);
    expect(eleSeries([[0, 400]], 40)).toEqual([]);
  });
});

describe('clsOf', () => {
  it('shrinks the letters and fills gaps with the letter before', () => {
    expect(clsOf('ssss----pppp', 3)).toBe('ssp');
    expect(clsOf('', 5)).toBe('');
    expect(clsOf('s-u', 80)).toBe('sSu'.toLowerCase());
  });
});

describe('techOf', () => {
  it('names the level from the hardest S', () => {
    expect(techOf(null)).toBe(null);
    expect(techOf(0)).toBe('easy');
    expect(techOf(2)).toBe('medium');
    expect(techOf(3)).toBe('difficult');
  });
});

describe('tourOfTrip', () => {
  it('has a tour shape without the ground while OpenStreetMap is not asked', () => {
    const x = tourOfTrip(trip());
    expect(x.id).toBe('own-abc-1');
    expect(x.src).toBe('own');
    expect(x.km).toBe(40);
    expect(x.up).toBe(900);
    expect(x.max).toBe(700);
    expect(x.min).toBe(400);
    expect(x.kind).toBe('line');
    expect(x.single).toBeUndefined();
    expect(x.cls).toBeUndefined();
    expect(x.tech).toBe(null);
    expect(x.cond).toBe('difficult');
    expect(x.est).toBe(true);
    expect(x.line.length).toBeGreaterThan(1);
  });
  it('is a round trip when it ends where it starts', () => {
    const loop = [...line, line[0]];
    expect(tourOfTrip(trip({ route: { ...trip().route, line: loop } })).kind).toBe('loop');
  });
  it('takes the ground and the technique from the answer of OpenStreetMap', () => {
    const x = tourOfTrip(trip(), { ground: 'sssspppp', single: 50, unpaved: 0, paved: 50, scaleMax: 3 });
    expect(x.single).toBe(50);
    expect(x.paved).toBe(50);
    expect(x.cls).toBe('sssspppp');
    expect(x.tech).toBe('difficult');
  });
  it('is null without a usable route', () => {
    expect(tourOfTrip({ id: 'x' })).toBe(null);
    expect(tourOfTrip({ id: 'x', route: { km: 0, line } })).toBe(null);
    expect(hasOwnRoute({ id: 'x', route: { km: 5, line: [[1, 2]] } })).toBe(false);
  });
});

describe('technikOf: ground', () => {
  it('counts the ground of the same cuts', () => {
    const line2 = [[47.0, 8.0], [47.0, 8.0147]]; // about 1.1 km east
    const way = (hw, extra = {}) => ({ type: 'way', id: 1, tags: { highway: hw, ...extra }, geometry: [{ lat: 47.0, lon: 8.0 }, { lat: 47.0, lon: 8.0147 }] });
    const r = technikOf({ elements: [way('path', { 'mtb:scale': '2' })] }, line2);
    expect(r.ground.length).toBe(r.n);
    expect(r.single).toBe(100);
    expect(r.paved).toBe(0);
    const r2 = technikOf({ elements: [way('residential')] }, line2);
    expect(r2.paved).toBe(100);
    expect(r2.single).toBe(0);
  });
});
