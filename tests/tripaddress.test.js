// Bereich: Touren
import { describe, it, expect } from 'vitest';
import { tripParam, withTrip } from '../src/lib/tripaddress.js';
import { tourStand } from '../src/lib/tourpfad/stand.js';

describe('tripaddress: eine Tour, eine Adresse', () => {
  it('withTrip haengt die Tour an Plan, Packen und Unterwegs', () => {
    expect(withTrip('#/pack', 'a b')).toBe('#/pack?trip=a%20b');
    expect(withTrip('#/pack?day', 't1')).toBe('#/pack?day&trip=t1');
    expect(withTrip('#/ride', 't1')).toBe('#/ride?trip=t1');
    expect(withTrip('#/pack?day&trip=alt', 't1')).toBe('#/pack?day&trip=t1');
  });
  it('withTrip laesst andere Seiten und leere Tour unveraendert', () => {
    expect(withTrip('#/flow/form', 't1')).toBe('#/flow/form');
    expect(withTrip('#/pack/templates', 't1')).toBe('#/pack/templates');
    expect(withTrip('#/pack', '')).toBe('#/pack');
  });
  it('tripParam nimmt die Tour aus der Adresse und laesst die saubere Adresse', () => {
    expect(tripParam('#/pack?trip=t1')).toEqual({ id: 't1', hash: '#/pack' });
    expect(tripParam('#/pack?day&trip=t%201')).toEqual({ id: 't 1', hash: '#/pack?day' });
    expect(tripParam('#/ride?trip=t1&x=2')).toEqual({ id: 't1', hash: '#/ride?x=2' });
    expect(tripParam('#/pack?charge')).toBeNull();
    expect(tripParam('#/wetter?trip=t1')).toBeNull();
    expect(tripParam('#/bikes?tab=care&trip=t1')).toBeNull();
    expect(tripParam('#/pack/past?trip=t1')).toBeNull();
  });
});

describe('Tour-Pfad: jede Zeile fuehrt zu DIESER Tour', () => {
  const day = (d) => `2027-01-${String(d).padStart(2, '0')}`;
  const trip = (over = {}) => ({ id: 'race-gloria', title: 'La Gloria', startDate: day(8), route: { km: 291 }, entries: [{ itemId: 'x', packed: false }], ready: [], ...over });
  const flat = (stand) => stand.phases.flatMap((p) => p.rows);
  const PAGES_OF_OPEN_TOUR = /^#\/(pack|ride|abfahrt)/;

  it('Zeilen, die eine Seite der offenen Tour zeigen, nennen die Tour', () => {
    const rows = flat(tourStand(trip({ days: 3 }), { today: day(1), travelChosen: 0 }));
    expect(rows.length).toBeGreaterThan(5);
    for (const r of rows.filter((x) => PAGES_OF_OPEN_TOUR.test(x.href))) expect(r.href, r.key).toContain('trip=race-gloria');
    // Anreise und Unterkunft war der Fund: #/pack ohne Tour
    expect(rows.find((r) => r.key === 'anreise').href).toBe('#/pack?trip=race-gloria');
  });
  it('Verpflegung nennt die Tour auch', () => {
    const rows = flat(tourStand(trip(), { today: day(1) }));
    expect(rows.find((r) => r.key === 'verpflegung').href).toBe('#/trips/fuel?trip=race-gloria');
  });
});
