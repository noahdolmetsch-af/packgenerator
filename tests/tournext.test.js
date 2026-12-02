// Bereich: Packen
// «Als Nächstes» in ONE place (Noah 30.11.2026 «1a», Gesamttest point 1): the same tour said four different next steps. tourNext hands the
// Tour-Pfad's next row to Touren > Packen and the tour page, so the words are the ones of «My tour» on Heute. Fictional trips; calendar days.
import { describe, it, expect } from 'vitest';
import { tourNext } from '../src/lib/tourpfad/naechstes.js';
import { meineTour } from '../src/lib/tourpfad/karte.js';
import { addDays } from '../src/lib/phase.js';

const D0 = '2026-10-14';
const es = (n, packed = 0) => Array.from({ length: n }, (_, k) => ({ itemId: `i${k}`, slot: 'seat', qty: 1, packed: k < packed }));
const trip = (extra = {}) => ({ id: 'test_data_tn1', title: 'test_data_ Jura', domain: 'bikepacking', bikeId: 'b1', bike: 'test_data_ Gravel', startDate: addDays(D0, 6), days: 3, entries: es(32, 24), ready: [], status: 'planned', route: { km: 312 }, wx: { min: 4, max: 12 }, arrival: 'train', stages: { days: [{ km: 100 }, { km: 100 }, { km: 112 }] }, ...extra });
const know = { today: D0, fuelPlan: true, form: 'good', careDue: 0 };

describe('tourNext', () => {
  it('says what «My tour» on Heute says: same row, same button, same page', () => {
    const t = trip();
    const n = tourNext(t, know);
    const m = meineTour(t, know).next;
    expect([n.key, n.button, n.href, n.title, n.line]).toEqual([m.key, m.button, m.href, m.title, m.line]);
    expect(n.key).toBe('packen');
    expect(n.button).toBe('Go on with Packing');
  });
  it('without a route the next step is the route, and it lives on the tour page', () => {
    const n = tourNext(trip({ route: null, entries: [], startDate: addDays(D0, 60) }), know);
    expect(n.key).toBe('route');
    expect(n.onPage).toBe(true);
  });
  it('packing is not a row of the tour page itself: the button takes the packing list', () => {
    expect(tourNext(trip(), know).onPage).toBe(false);
  });
  it('nothing open in this phase: null, the places keep their old word', () => {
    expect(tourNext(trip({ entries: es(32, 32) }), know)).toBe(null);
  });
  it('no tour, no next step', () => {
    expect(tourNext(null, know)).toBe(null);
    expect(tourNext(trip({ skipped: true }), know)).toBe(null);
  });
});
