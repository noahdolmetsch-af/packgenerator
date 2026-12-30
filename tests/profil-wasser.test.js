// Bereich: Unterwegs und Karte
// Wasser und Zahlen im Profil (Noah 29.12.2026 «1a 2a 5a», best practice wie Strava und komoot): the next fountain from a
// spot, the longest stretch without a known fountain, the riding time of a stretch. Fictional data only.
import { describe, it, expect } from 'vitest';
import { nextWater, dryStretch, rideMinutes, DRY_MIN_KM } from '../src/lib/map/profilkarte.js';

const stops = [
  { id: 'a', km: 5, kind: 'water' },
  { id: 'b', km: 12, kind: 'shop' },
  { id: 'c', km: 30, kind: 'water' },
  { id: 'd', km: 80, kind: 'water' },
];

describe('the next fountain', () => {
  it('is the first water stop after the spot, a shop does not count', () => {
    expect(nextWater(stops, 6)).toEqual({ stop: stops[2], distKm: 24 });
    expect(nextWater(stops, 0).stop.id).toBe('a');
    expect(nextWater(stops, 80)).toBeNull();
    expect(nextWater([], 3)).toBeNull();
  });
});

describe('the longest stretch without a known fountain', () => {
  it('counts from the start, between fountains and to the end', () => {
    const w = (...kms) => kms.map((km) => ({ kind: 'water', km }));
    expect(dryStretch(w(5, 30, 80), 100)).toEqual({ fromKm: 30, toKm: 80, km: 50 });
    expect(dryStretch(w(5, 30, 80), 150)).toEqual({ fromKm: 80, toKm: 150, km: 70 });
    expect(dryStretch(w(40), 50)).toEqual({ fromKm: 0, toKm: 40, km: 40 });
    // a bike shop is no fountain
    expect(dryStretch([...w(5), { kind: 'shop', km: 50 }], 60)).toEqual({ fromKm: 5, toKm: 60, km: 55 });
  });
  it('says nothing without any fountain or when every stretch is short', () => {
    expect(dryStretch([], 100)).toBeNull();
    expect(dryStretch([{ kind: 'shop', km: 3 }], 100)).toBeNull();
    expect(dryStretch([{ kind: 'water', km: 10 }, { kind: 'water', km: 20 }], 30)).toBeNull();
    expect(dryStretch([{ kind: 'water', km: 10 }], 10 + DRY_MIN_KM)).toEqual({ fromKm: 10, toKm: 10 + DRY_MIN_KM, km: DRY_MIN_KM });
  });
});

describe('the riding time of a stretch', () => {
  it('distance by speed plus metres up by climb rate, rounded to 5 minutes', () => {
    // 20 km at 20 km/h = 60 min, 300 m at 600 m/h = 30 min
    expect(rideMinutes(20, 300, { kmh: 20, climbMh: 600 })).toBe(90);
    expect(rideMinutes(1, 0, { kmh: 20, climbMh: 600 })).toBe(5);
    expect(rideMinutes(0, 100, { kmh: 20 })).toBeNull();
  });
  it('the standard guess without a pace of yours', () => {
    expect(rideMinutes(16, 0)).toBe(60);
  });
});
