// Bereich: Rennen
// «Rennatlas aus der Strecke rechnen» (Noah «a) Aus der Strecke rechnen» 31.12.2026, La Gloria): a race of the app with its own route shows the km and the
// climb of that route in the race atlas; the row of the file itself stays as it is. Fictional data.
import { describe, it, expect } from 'vitest';
import { withRoute } from '../src/lib/race/atlas.js';

const row = { name: 'Testinsel Rennen', km: 300, hm: 7000, hmNote: 'ca., Vorjahr (2025, 300 km)', date: '2027-06-18' };

describe('withRoute', () => {
  it('takes km and climb of the route and drops the estimate note', () => {
    const r = withRoute(row, { km: 264.6, gainM: 7421.3 });
    expect([r.km, r.hm, r.hmNote, r.fromRoute]).toEqual([265, 7421, '', true]);
    expect(row.km).toBe(300); // the file row is not touched
  });
  it('keeps the climb of the file when the route has none', () => {
    const r = withRoute(row, { km: 264.6 });
    expect([r.km, r.hm, r.hmNote]).toEqual([265, 7000, row.hmNote]);
  });
  it('changes nothing without a route', () => {
    expect(withRoute(row, null)).toBe(row);
    expect(withRoute(row, { km: 0 })).toBe(row);
  });
});
