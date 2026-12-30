// Bereich: Rennen
// La-Gloria-Klicktest (Noah 29.12.2026): die Nacht ohne bekanntes Hotel sagt nicht «Biwak». Erfundene Tage.
import { describe, it, expect } from 'vitest';
import { nightWhere } from '../src/lib/race/nacht-text.js';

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
