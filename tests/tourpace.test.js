// Bereich: Packen
// One riding time for a tour (Noah 30.11.2026 «1a»): the card of the route and the line «Riding hours» count with the same
// pace, not once with your pace and once with the standard guess (20 h 10 against 17 h). Fictional data only.
import { describe, it, expect } from 'vitest';
import { tourPace } from '../src/lib/pack/tourpace.js';
import { routeMinutes } from '../src/lib/komoot.js';
import { ridingHours } from '../src/lib/route.js';

const route = { km: 268, gainM: 3100 };
const trip = { id: 't', days: 1, route, bikeId: null };

describe('tourPace', () => {
  it('without your pace it is the standard guess, the same as the old card', () => {
    const p = tourPace({ trip });
    expect(p.minutes).toBe(routeMinutes(route));
    expect(p.hours).toBe(ridingHours(route, 1));
  });
  it('with your own pace the card and the hours line agree (a faster rider is under the standard)', () => {
    const mine = { kmh: 21, climbMh: 800, n: 12 };
    const p = tourPace({ trip, paceValue: mine });
    expect(p.pace.mine).toBe(true);
    expect(p.minutes).toBeLessThan(routeMinutes(route));
    // the hours line is rounded to half hours, the card to ten minutes: they tell the same ride
    expect(Math.abs(p.minutes / 60 - p.hours)).toBeLessThanOrEqual(0.25 + 1 / 6);
    expect(p.hours).toBe(ridingHours(route, 1, mine));
  });
  it('a trip without a route has no time', () => {
    expect(tourPace({ trip: { id: 'x', days: 1 } }).minutes).toBeNull();
  });
});
