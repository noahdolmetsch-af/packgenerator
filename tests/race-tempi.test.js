// Bereich: Rennen
// «Drei Tempi nebeneinander» (Noah 17.12.2026 «Gross: Szenarien vergleichen», Paket 1): vorsichtig, wie geplant, ehrgeizig.
import { describe, it, expect } from 'vitest';
import { assumptionsOf, ASSUME } from '../src/lib/race/strategy.js';
import { paceChanges, playPaces, PACES } from '../src/lib/race/overview.js';

// a fictional 600 km race: flat, a long climb, flat; beds every 60 km
const profile = [];
for (let k = 0; k <= 600; k += 5) profile.push([k, k < 200 ? 400 : k < 400 ? 400 + (k - 200) * 15 : 3400]);
const pois = [];
for (let k = 60; k < 600; k += 60) pois.push({ id: `h${k}`, kind: 'sleep', km: k, name: `Testhotel ${k}`, sub: 'hotel' });
const input = { km: 600, profile, pois, start: '2027-06-15T06:00', way: 'mixed', as: assumptionsOf({}, null) };

describe('three paces side by side', () => {
  it('normal changes nothing; cautious is slower, ambitious faster', () => {
    expect(paceChanges(input.as, 'normal')).toEqual({});
    const c = paceChanges(input.as, 'cautious');
    const a = paceChanges(input.as, 'ambitious');
    expect(c.flatKmh).toBeLessThan(25);
    expect(a.flatKmh).toBeGreaterThan(25);
    expect(c.pausePct).toBe(30);
    expect(a.pausePct).toBe(20);
    expect(c.maxRideH).toBe(10);
    expect(a.maxRideH).toBe(12);
  });
  it('values stay inside the limits and on the step of the assumption', () => {
    const edge = { flatKmh: { value: 8 }, pausePct: { value: 2 }, fatiguePct: { value: 0 }, maxRideH: { value: 22 }, climbMh: { value: 200 } };
    const a = paceChanges(edge, 'ambitious');
    expect(a.pausePct).toBe(0);
    expect(a.fatiguePct).toBe(0);
    expect(a.maxRideH).toBe(22);
    const c = paceChanges(edge, 'cautious');
    expect(c.flatKmh).toBe(8);
    expect(c.climbMh).toBe(200);
    for (const [k, value] of Object.entries(paceChanges(input.as, 'cautious'))) expect(Math.round(value / ASSUME[k].step) * ASSUME[k].step).toBeCloseTo(value, 5);
  });
  it('plays all three through: cautious takes more days than ambitious, normal is the plan as it is', () => {
    const p = playPaces(input);
    expect(Object.keys(p)).toEqual(PACES);
    for (const pace of PACES) expect(p[pace].r.done).toBe(true);
    expect(p.cautious.r.finish).toBeGreaterThan(p.normal.r.finish);
    expect(p.normal.r.finish).toBeGreaterThan(p.ambitious.r.finish);
    expect(p.cautious.r.days.length).toBeGreaterThanOrEqual(p.ambitious.r.days.length);
  });
  it('says nothing without a start or a route', () => {
    expect(playPaces({ ...input, start: '' })).toBeNull();
    expect(playPaces({ ...input, km: 0 })).toBeNull();
  });
});
