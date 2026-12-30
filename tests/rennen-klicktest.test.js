// Bereich: Rennen
// La-Gloria-Klicktest (Noah 29.12.2026): die Nacht ohne bekanntes Hotel sagt nicht «Biwak». Erfundene Tage.
import { describe, it, expect } from 'vitest';
import { nightWhere } from '../src/lib/race/nacht-text.js';
import { darkLoad } from '../src/lib/toursky.js';
import { MAX_DAY_H } from '../src/lib/energie.js';

const t = (k) => k;

describe('nightWhere', () => {
  it('names the finish, a known place, a wild camp', () => {
    expect(nightWhere({ bed: 'finish' }, t)).toBe('Finish');
    expect(nightWhere({ bed: 'hotel', place: 'Hotel Muster' }, t)).toBe('Hotel Muster');
    expect(nightWhere({ bed: 'tent', place: '' }, t)).toBe('Wild camp');
  });
  it('a hotel night with no hotel known is no bivy night', () => {
    expect(nightWhere({ bed: 'hotel', place: '' }, t)).toBe('Hotel: none known yet');
    expect(nightWhere({ bed: 'bivy', place: '' }, t)).toBe('Bivy on the way');
  });
});

describe('a riding day over the limit is no plan', () => {
  const place = { lat: 47.37, lon: 8.54 };
  it('the light is counted for a 5 h day and not for a 20 h day', () => {
    const base = { id: 't', startDate: '2026-11-07', days: 1, rideStart: ['15:00'], entries: [] };
    expect(darkLoad({ ...base, hours: 5 }, place).darkH).toBeGreaterThan(0);
    expect(MAX_DAY_H).toBe(16);
    // one stage at a stretch (a night ride) keeps its light, several days of 20 h do not
    expect(darkLoad({ ...base, rideStart: ['02:00'], hours: 20 }, place)).not.toBe(null);
    expect(darkLoad({ ...base, days: 2, rideStart: ['02:00', '02:00'], hours: 20 }, place)).toBe(null);
  });
});
