// Bereich: Packen
// Lange Nachtfahrt auf der Tour-Seite (Noah 29.11.2026 «2a 3a 4a»): the hint for a crowded bottle cage, the lights against
// the dark of the tour (no more double «Leuchtstreifen»), the food line from the Verpflegungsplan. Fictional data only.
import { describe, it, expect } from 'vitest';
import { cageCrowded, CAGE_MAX_ITEMS } from '../src/lib/bikes.js';
import { WORDS, lightTip, darkLoad, lightBattery } from '../src/lib/toursky.js';
import { cleanLights } from '../src/lib/live/lichter.js';
import { foodNeed, dayHours } from '../src/lib/pack/foodline.js';

const own = (id, name, extra = {}) => ({ id, name, ownership: 'owned', ...extra });
const place = { lat: 47.37, lon: 8.54 };

describe('a bottle cage that holds gear', () => {
  it('asks «is there a bag» from more than 6 things, only for a cage', () => {
    const many = (n) => Array.from({ length: n }, (_, i) => ({ itemId: `i${i}` }));
    expect(cageCrowded({ key: 'cage1', entries: many(CAGE_MAX_ITEMS) })).toBe(false);
    expect(cageCrowded({ key: 'cage1', entries: many(CAGE_MAX_ITEMS + 1) })).toBe(true);
    expect(cageCrowded({ key: 'frame', entries: many(40) })).toBe(false);
    expect(cageCrowded(null)).toBe(false);
  });
});

describe('night glasses in the night hint (Noah 30.11.2026 «3a»)', () => {
  it('finds the yellow glasses whatever category they sit in and keeps the sunglasses apart', () => {
    const night = own('g1', 'Night glasses', { category: 'rain' });
    expect(WORDS.nightglasses(night)).toBe(true);
    expect(WORDS.nightglasses(own('g2', 'Nachtbrille gelb'))).toBe(true);
    expect(WORDS.nightglasses(own('g3', 'Sonnenbrille Petzl'))).toBe(false);
    expect(WORDS.sunglasses(night)).toBe(false);
    const trip = { id: 't', startDate: '2026-11-07', days: 1, rideStart: ['15:00'], hours: 5, entries: [] };
    const want = lightTip(trip, [night], place).want;
    expect(want.map((w) => w.kind)).toEqual(['lamp', 'vest', 'nightglasses']);
    expect(want[2]).toMatchObject({ item: { id: 'g1' }, onList: false });
  });
});

describe('light on a night tour', () => {
  const strip = own('s1', 'Leuchtstreifen Arm (Stoff)', { category: 'light' });
  const lamp = own('l1', 'Velolicht vorne');
  it('a reflective strip is the vest, not the lamp: it no longer stands twice', () => {
    expect(WORDS.lamp(strip)).toBe(false);
    expect(WORDS.vest(strip)).toBe(true);
    expect(WORDS.lamp(lamp)).toBe(true);
    const trip = { id: 't', startDate: '2026-11-07', days: 1, rideStart: ['15:00'], hours: 5, entries: [] };
    const want = lightTip(trip, [strip], place).want;
    expect(want[0]).toMatchObject({ kind: 'lamp', item: null });
    expect(want[1]).toMatchObject({ kind: 'vest', item: { id: 's1' } });
  });
  it('counts the dark hours of the stage and says what the lights last', () => {
    const trip = { id: 't', startDate: '2026-11-07', days: 1, rideStart: ['15:00'], hours: 5, entries: [] };
    const load = darkLoad(trip, place);
    expect(load.rideH).toBe(5);
    expect(load.darkH).toBeGreaterThan(2);
    expect(load.darkH).toBeLessThan(5);
    expect(darkLoad({ ...trip, rideStart: ['08:00'], hours: 3 }, place).darkH).toBe(0);
    expect(darkLoad(trip, null)).toBe(null);
    const lights = cleanLights([
      { id: 'f', name: 'Front', mode: 'hi', modes: [{ id: 'lo', name: 'Eco', pct: 10, min: 60 }, { id: 'hi', name: 'Max', pct: 50, min: 60 }], charge: { pct: 20, min: 23 } },
      { id: 'r', name: 'Rear', mode: 'a', modes: [{ id: 'a', name: '', pct: 5, min: 60 }], charge: null },
      { id: 'x', name: 'Empty', modes: [] },
    ]);
    const rows = lightBattery(lights, 4);
    expect(rows.map((r) => [r.light.id, r.haveH, r.state])).toEqual([['f', 2, 'short'], ['r', 20, 'ok']]); // 50 % per hour = 2 h; 5 % per hour = 20 h
    expect(rows[0].advice).toMatchObject({ kind: 'lower', mode: { id: 'lo' } }); // Eco = 10 h reaches the end of the dark
    expect(lightBattery(lights, 0)).toEqual([]);
    const noLow = lightBattery(cleanLights([{ id: 'g', name: 'G', modes: [{ id: 'm', pct: 50, min: 60 }], charge: { pct: 20, min: 23 } }]), 4);
    expect(noLow[0].advice).toEqual({ kind: 'charge', min: 115 });
  });
});

describe('food on the packing list (Verpflegungsplan)', () => {
  const trip = { id: 't', days: 1, hours: 20, entries: [] };
  it('counts the carbohydrates and the water for the riding hours, with your products', () => {
    expect(dayHours(trip)).toBe(20);
    const need = foodNeed(trip, null, [{ item: { waterL: 0.75 }, qty: 2 }, { item: {}, qty: 3 }]);
    expect(need.hours).toBe(20);
    expect(need.carbs).toBe(1200); // 60 g per hour
    expect(need.waterL).toBeGreaterThan(10);
    expect(need.carryL).toBe(1.5);
    expect(need.refillL).toBeCloseTo(need.waterL - 1.5, 5);
    expect(need.products.length).toBeGreaterThan(0);
    expect(need.products.reduce((s, r) => s + r.n * r.product.carbs, 0)).toBeGreaterThanOrEqual(1200);
  });
  it('uses the own numbers of the trip and says nothing without riding hours', () => {
    expect(foodNeed({ ...trip, fuelOwn: { carbsGh: 90 } }, null).carbs).toBe(1800);
    expect(foodNeed({ id: 't', entries: [] }, null)).toBe(null);
  });
});
