// Bereich: Packen
// «Strecke ohne Versorgung» (Noah «4d» 29.12.2026): die Strecken ohne Wasser, offenen Laden und Tankstelle, und ob die Flaschen reichen.
// Erfundene Daten, kein Netz.
import { describe, it, expect } from 'vitest';
import { supplyGaps, hoursToOf, FILL_KINDS } from '../src/lib/orte/versorgung-luecke.js';
import { arrivalOf } from '../src/lib/orte/versorgung-karte.js';

// 100 km, flat, 20 km/h: one km = 3 minutes; the standard bottles hold 2 × 0.75 l = 1.5 l; water 0.5 to 1.5 l per hour (20 °C: about 0.67 l/h)
const trip = (over = {}) => ({ id: 'test_data_gtp_luecke', startDate: '2027-06-05', route: { km: 100, gainM: 0, profile: [[0, 400], [100, 400]], line: [[47, 7], [47.9, 7]] }, ...over });
const PACE = { kmh: 20, climbMh: 600 };
const at = (km, kind = 'water', open = '') => ({ id: `p${km}${kind}`, kind, km, name: 'test_data_gtp_', open });

describe('supplyGaps: stretches without a place to fill up', () => {
  it('names every stretch of 15 km or more between the places, longest first', () => {
    const items = [at(10), at(20), at(70, 'store'), at(90, 'fuel')];
    const g = supplyGaps({ items, trip: trip(), pace: PACE });
    expect(g.map((x) => [x.fromKm, x.toKm])).toEqual([[20, 70], [70, 90]]);
    expect(g[0].km).toBe(50);
    expect(g[0].hours).toBeCloseTo(2.5, 1);
  });

  it('counts the start and the end of the tour as edges', () => {
    const g = supplyGaps({ items: [at(40)], trip: trip(), pace: PACE });
    expect(g.map((x) => [x.fromKm, x.toKm, x.km])).toEqual([[40, 100, 60], [0, 40, 40]]);
  });

  it('only fountains, food shops and petrol stations fill a bottle; a restaurant, a bike shop or a pump do not', () => {
    expect(FILL_KINDS).toEqual(['water', 'store', 'fuel']);
    const g = supplyGaps({ items: [at(5), at(50, 'food'), at(60, 'shop'), at(70, 'repair')], trip: trip(), pace: PACE });
    expect(g).toHaveLength(1);
    expect([g[0].fromKm, g[0].toKm]).toEqual([5, 100]);
  });

  it('says nothing while no place is known at all (the card says «nothing found» itself) or without a route', () => {
    expect(supplyGaps({ items: [], trip: trip(), pace: PACE })).toEqual([]);
    expect(supplyGaps({ items: [at(50, 'food')], trip: trip(), pace: PACE })).toEqual([]);
    expect(supplyGaps({ items: [at(50)], trip: { id: 'x' }, pace: PACE })).toEqual([]);
  });

  it('a shop that is closed when you get there does not count; a fountain always does', () => {
    // start 8:00, 20 km/h: km 40 at 10:00; the shop opens only in the afternoon
    const t = trip();
    const arrive = arrivalOf(t, { pace: PACE });
    expect(typeof arrive).toBe('function');
    const closed = at(40, 'store', 'Mo-Su 14:00-18:00');
    const open = at(40, 'store', 'Mo-Su 06:00-20:00');
    const fountain = at(40);
    const flat = (items) => supplyGaps({ items, trip: t, pace: PACE, arrive }).map((x) => [x.fromKm, x.toKm]);
    expect(flat([closed, at(5)])).toEqual([[5, 100]]);
    expect(flat([open, at(5)])).toEqual([[40, 100], [5, 40]]);
    expect(flat([fountain, at(5)])).toEqual([[40, 100], [5, 40]]);
    // opening hours unknown: counts (the optimistic reading, like «Nächstes Wasser» of the live map)
    expect(flat([at(40, 'store'), at(5)])).toEqual([[40, 100], [5, 40]]);
  });

  it('ok, tight or short: the litres of the stretch against the bottles of the fuel plan', () => {
    const t = trip();
    const items = [at(20), at(50)];
    const [g] = supplyGaps({ items, trip: t, pace: PACE }); // 50 km to the end = 2.5 h at about 0.67 l/h ≈ 1.7 l against 1.5 l
    expect(g.state).toBe('short');
    expect(g.haveL).toBe(1.5);
    expect(g.needL).toBeGreaterThan(1.5);
    // three bottles hold it, but with less than a quarter to spare
    expect(supplyGaps({ items, trip: t, pace: PACE, setting: { bottles: 3 } })[0].state).toBe('tight');
    // four bottles: ok
    const big = supplyGaps({ items, trip: t, pace: PACE, setting: { bottles: 4 } })[0];
    expect(big.haveL).toBe(3);
    expect(big.state).toBe('ok');
    // the trip's own numbers win over the standard (Verpflegungsplan: «Ausnahme für diese Reise»)
    const own = supplyGaps({ items, trip: trip({ fuelOwn: { bottles: 2, bottleL: 0.9 } }), pace: PACE, setting: { bottles: 1 } })[0];
    expect(own.haveL).toBe(1.8);
    expect(own.haveL).toBeGreaterThan(g.haveL);
    // no bottle at all: short
    expect(supplyGaps({ items, trip: t, pace: PACE, setting: { bottles: 0 } })[0].state).toBe('short');
  });

  it('climbing needs more water on the same distance', () => {
    const hilly = trip({ route: { km: 100, gainM: 2400, profile: [[0, 400], [100, 2800]], line: [[47, 7], [47.9, 7]] } });
    const flat = supplyGaps({ items: [at(10)], trip: trip(), pace: PACE })[0];
    const up = supplyGaps({ items: [at(10)], trip: hilly, pace: PACE })[0];
    expect(up.needL).toBeGreaterThan(flat.needL);
    expect(up.hours).toBeGreaterThan(flat.hours);
  });

  it('the hours of a tour come from the pace and the climbing, null without a route', () => {
    expect(hoursToOf(trip(), PACE)(50)).toBeCloseTo(2.5, 1);
    expect(hoursToOf({ route: null }, PACE)).toBeNull();
  });
});

describe('km without an answer are not a stretch without supplies (Noah 31.12.2026, La Gloria)', () => {
  const trip = { route: { km: 100, gainM: 0, profile: [] }, startDate: '2027-06-01' };
  const base = { trip, items: [{ kind: 'water', km: 10 }, { kind: 'water', km: 90 }], arrive: null };
  it('without holes the whole stretch between the two fountains is named', () => {
    const g = supplyGaps(base);
    expect(g.map((x) => [x.fromKm, x.toKm])).toContainEqual([10, 90]);
  });
  it('a hole in the middle cuts the stretch: only the parts that were asked and found empty stay', () => {
    const g = supplyGaps({ ...base, holes: [[30, 70]] });
    expect(g.map((x) => [x.fromKm, x.toKm]).sort((a, b) => a[0] - b[0])).toEqual([[10, 30], [70, 90]]);
    expect(supplyGaps({ ...base, holes: [[20, 80]] })).toEqual([]);
    const g2 = supplyGaps({ ...base, holes: [[50, 90]] });
    expect(g2.map((x) => [x.fromKm, x.toKm])).toContainEqual([10, 50]);
    expect(g2.every((x) => x.toKm <= 50 || x.fromKm >= 90)).toBe(true);
  });
});
