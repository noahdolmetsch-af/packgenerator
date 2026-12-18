// Bereich: Unterwegs und Karte
import { describe, it, expect } from 'vitest';
import { keptPois, keptKeyOf } from '../src/lib/live/gemerkt.js';
import { lineHash } from '../src/lib/route/pois.js';
import { lineKm } from '../src/lib/race/race.js';

// Noah 16.12.2026: «Karte speichern» kept the places, but «Rast» on the live page read another store. Fictional route only.
const line = Array.from({ length: 101 }, (_, i) => [46.9 + i * 0.0009, 7.4]);
const pts = lineKm({ line, km: 0 });
const rec = (list, hash = lineHash(line)) => ({ key: 'x', value: { hash, list } });

describe('kept places on the live page', () => {
  it('turns the kept places into live stops with their km along the route', () => {
    const list = keptPois(rec([{ id: 'node/2', kind: 'food', name: 'Beiz', lat: 46.93, lon: 7.4, hours: 'Mo-Su 08:00-18:00' }, { id: 'node/1', kind: 'water', lat: 46.91, lon: 7.4005 }]), line, pts);
    expect(list.map((p) => p.id)).toEqual(['node/1', 'node/2']);
    expect(list[1].km).toBeGreaterThan(list[0].km);
    expect(list[1]).toMatchObject({ kind: 'food', name: 'Beiz', hours: 'Mo-Su 08:00-18:00' });
    expect(list[0].offKm).toBeLessThan(0.1);
  });
  it('counts a camp site as a place to sleep and leaves out kinds the live page does not know', () => {
    const list = keptPois(rec([{ id: 'a', kind: 'camp', lat: 46.92, lon: 7.4 }, { id: 'b', kind: 'view', lat: 46.92, lon: 7.4 }, { id: 'c', kind: 'my-xyz', lat: 46.92, lon: 7.4 }]), line, pts);
    expect(list.map((p) => [p.id, p.kind])).toEqual([['a', 'sleep']]);
  });
  it('gives nothing for another route, a broken answer or no answer', () => {
    expect(keptPois(rec([{ id: 'a', kind: 'food', lat: 46.92, lon: 7.4 }], 'other'), line, pts)).toEqual([]);
    expect(keptPois({ value: { hash: lineHash(line), list: 'x' } }, line, pts)).toEqual([]);
    expect(keptPois(undefined, line, pts)).toEqual([]);
    expect(keptPois(rec([{ id: 'a', kind: 'food', lat: 'x', lon: 7.4 }]), line, pts)).toEqual([]);
  });
  it('uses the same key as «Karte speichern» (one per trip, free without a trip)', () => {
    expect(keptKeyOf('t1')).toBe('poi-search:route:t1');
    expect(keptKeyOf(null)).toBe('poi-search:route:free');
  });
});
