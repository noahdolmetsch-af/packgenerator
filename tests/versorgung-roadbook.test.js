// Bereich: Unterwegs und Karte
// «Orte aus dem Roadbook auf der Versorgungs-Karte» (Noah «a) ja» 31.12.2026): Übersetzung der Rennen-Orte in Orte der Karte und das Zusammenführen.
import { describe, it, expect } from 'vitest';
import { fromRoadbook, roadbookOf, withRoadbook, raceOf, MERGE_KM } from '../src/lib/orte/versorgung-roadbook.js';

const rb = (id, kind, km, extra = {}) => ({ id: `rb-${id}`, kind, name: `Ort ${id}`, lat: 47.1, lon: 7.1, km, offKm: 0, hours: '', ...extra });

describe('fromRoadbook', () => {
  it('translates the kinds of the race page into the kinds of the card', () => {
    expect(fromRoadbook(rb('a', 'shop', 10)).kind).toBe('store');
    expect(fromRoadbook(rb('b', 'food', 10)).kind).toBe('food');
    expect(fromRoadbook(rb('c', 'water', 10)).kind).toBe('water');
    expect(fromRoadbook(rb('d', 'bike', 10)).kind).toBe('shop');
  });
  it('leaves out beds, warnings and places of the person', () => {
    expect(fromRoadbook(rb('e', 'sleep', 10))).toBeNull();
    expect(fromRoadbook(rb('w', 'other', 10))).toBeNull();
    expect(fromRoadbook({ ...rb('f', 'shop', 10), id: 'own-1' })).toBeNull();
    expect(fromRoadbook({ ...rb('g', 'shop', 10), lat: null })).toBeNull();
  });
  it('keeps hours, off-route distance in metres and the sign', () => {
    const p = fromRoadbook(rb('h', 'shop', 12.5, { hours: 'Mo-Su 09:00-20:30', offKm: 1 }));
    expect(p).toMatchObject({ id: 'rb-h', km: 12.5, off: 1000, open: 'Mo-Su 09:00-20:30', rb: 'place' });
  });
  it('reads only the road book places of a race', () => {
    const race = { pois: [rb('a', 'shop', 5), { ...rb('b', 'shop', 6), id: 'mine' }, rb('c', 'sleep', 7)] };
    expect(roadbookOf(race).map((p) => p.id)).toEqual(['rb-a']);
    expect(roadbookOf(null)).toEqual([]);
    expect(raceOf({ races: { t1: race } }, 't1')).toBe(race);
    expect(raceOf(undefined, 't1')).toBeNull();
  });
});

describe('withRoadbook', () => {
  const osm = (id, kind, km, extra = {}) => ({ id, kind, name: id, lat: 47.1, lon: 7.1, km, off: 0, open: '', ...extra });
  it('adds places that OpenStreetMap does not know, by km', () => {
    const out = withRoadbook([osm('node/1', 'water', 20)], roadbookOf({ pois: [rb('a', 'shop', 5), rb('b', 'food', 40)] }));
    expect(out.map((p) => p.id)).toEqual(['rb-a', 'node/1', 'rb-b']);
  });
  it('keeps OpenStreetMap\'s place and takes only the hours from the road book', () => {
    const out = withRoadbook([osm('node/2', 'store', 30.2, { sub: 'bakery' })], roadbookOf({ pois: [rb('c', 'shop', 30, { hours: 'Mo-Su 07:00-20:00' })] }));
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ id: 'node/2', open: 'Mo-Su 07:00-20:00', rb: 'hours', sub: 'bakery' });
  });
  it('never overwrites hours OpenStreetMap has, and leaves the place out', () => {
    const out = withRoadbook([osm('node/3', 'store', 30, { open: 'Mo-Sa 08:00-19:00' })], roadbookOf({ pois: [rb('d', 'shop', 30, { hours: 'Mo-Su 07:00-20:00' })] }));
    expect(out).toHaveLength(1);
    expect(out[0].open).toBe('Mo-Sa 08:00-19:00');
    expect(out[0].rb).toBeUndefined();
  });
  it('does not merge places of another kind or further apart than MERGE_KM', () => {
    const rbs = roadbookOf({ pois: [rb('e', 'shop', 50), rb('f', 'water', 80)] });
    const out = withRoadbook([osm('node/4', 'food', 50), osm('node/5', 'water', 80 + MERGE_KM + 0.1)], rbs);
    expect(out.map((p) => p.id).sort()).toEqual(['node/4', 'node/5', 'rb-e', 'rb-f']);
  });
  it('does not add the same road book place twice', () => {
    const rbs = roadbookOf({ pois: [rb('g', 'shop', 5)] });
    expect(withRoadbook(withRoadbook([], rbs), rbs)).toHaveLength(1);
  });
});
