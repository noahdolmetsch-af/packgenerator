// Bereich: Touren
// «Verkehr und Radweg» (Noah 27.12.2026 «A und c»): the second strip of the tour page comes from the kind of way and what is entered for bikes.
import { describe, it, expect } from 'vitest';
import { trafficLetter, runsKm, technikOf } from '../src/lib/vorschlaege/technik.js';
import { trafficRuns, TRAFFIC_KEY } from '../src/lib/vorschlaege/verkehr.js';

const line2 = [[47.0, 8.0], [47.0, 8.0147]]; // about 1.1 km east
const way = (tags, id = 1) => ({ type: 'way', id, tags, geometry: [{ lat: 47.0, lon: 8.0 }, { lat: 47.0, lon: 8.0147 }] });

describe('trafficLetter', () => {
  it('names a cycle way, a way without cars and a quiet road', () => {
    expect(trafficLetter({ highway: 'cycleway' })).toBe('r');
    expect(trafficLetter({ highway: 'path', bicycle: 'designated' })).toBe('r');
    expect(trafficLetter({ highway: 'track' })).toBe('w');
    expect(trafficLetter({ highway: 'footway' })).toBe('w');
    expect(trafficLetter({ highway: 'residential' })).toBe('q');
    expect(trafficLetter({ highway: 'service' })).toBe('q');
    expect(trafficLetter({ highway: 'living_street' })).toBe('q');
  });
  it('splits a road for cars by the bike lane and the entered speed', () => {
    expect(trafficLetter({ highway: 'secondary' })).toBe('v');
    expect(trafficLetter({ highway: 'primary', maxspeed: '80' })).toBe('v');
    expect(trafficLetter({ highway: 'secondary', cycleway: 'lane' })).toBe('l');
    expect(trafficLetter({ highway: 'tertiary', 'cycleway:right': 'track' })).toBe('l');
    expect(trafficLetter({ highway: 'tertiary', maxspeed: '30' })).toBe('q');
    expect(trafficLetter({ highway: 'tertiary', cycleway: 'no' })).toBe('v');
  });
  it('says nothing for a motorway or a missing kind', () => {
    expect(trafficLetter({ highway: 'motorway' })).toBe('-');
    expect(trafficLetter({})).toBe('-');
  });
});

describe('technikOf: traffic', () => {
  it('counts the shares of the cuts with a usable way and finds the stretch for cars', () => {
    const r = technikOf({ elements: [way({ highway: 'secondary' })] }, line2);
    expect(r.v).toBe(3);
    expect(r.traffic).toMatch(/^v+$/);
    expect(r.trafficShares.v).toBe(100);
    expect(r.trafficShares.r).toBe(0);
    expect(r.trafficEntered).toBe(100);
    expect(r.busyMax.fromKm).toBe(0);
    expect(r.busyMax.toKm).toBeGreaterThan(1);
  });
  it('has no stretch for cars on a cycle way and counts nothing without a way', () => {
    const r = technikOf({ elements: [way({ highway: 'cycleway' })] }, line2);
    expect(r.trafficShares.r).toBe(100);
    expect(r.busyMax).toBe(null);
    const none = technikOf({ elements: [] }, line2);
    expect(none.trafficEntered).toBe(0);
    expect(Object.values(none.trafficShares).every((v) => v === 0)).toBe(true);
  });
});

describe('runsKm and trafficRuns', () => {
  it('give the stretches in km and the runs of letters', () => {
    expect(runsKm('qqvvvqv', 'v')).toEqual([{ fromKm: 0.2, toKm: 0.5 }, { fromKm: 0.6, toKm: 0.7 }]);
    expect(trafficRuns('rrq')).toEqual([{ c: 'r', from: 0, to: 2 }, { c: 'q', from: 2, to: 3 }]);
    expect(trafficRuns('')).toEqual([]);
  });
  it('keeps a key line for every letter of a strip', () => {
    expect(TRAFFIC_KEY.map(([k]) => k)).toEqual(['r', 'w', 'l', 'q', 'v']);
  });
});
