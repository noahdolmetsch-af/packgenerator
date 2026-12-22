// Bereich: Kochen und Alltag
// «Hören» › Radio › «Sendungen nachhören» (Noah 21.12.2026, Karte Radio «Alle + Sendungen nachhören»): die Liste der Sendungen von SRF und Deutschlandfunk.
import { describe, it, expect } from 'vitest';
import DE from '../src/lib/i18n/de/index.js';
import { FROMS, START_FROM, FIRST_SHOWS, SENDUNGEN, fromOf, showsOf } from '../src/lib/hoeren/radio-sendungen.js';

describe('the shows to catch up on', () => {
  it('every show has a number of the directory (once), a name and a known broadcaster', () => {
    const ids = SENDUNGEN.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of SENDUNGEN) {
      expect(s.id, s.name).toMatch(/^\d{6,10}$/);
      expect(s.name.trim(), s.id).toBe(s.name);
      expect(s.name.length, s.id).toBeGreaterThan(2);
      expect(FROMS.some((f) => f.id === s.from), s.id).toBe(true);
    }
  });
  it('each broadcaster has more shows than the first list shows, and a German line', () => {
    for (const f of FROMS) {
      expect(showsOf(f.id).length, f.id).toBeGreaterThan(FIRST_SHOWS);
      expect(f.note in DE, f.note).toBe(true);
    }
    expect(fromOf('gibtsnicht').id).toBe(START_FROM);
    expect(showsOf('srf', 3)).toHaveLength(3);
  });
  it('knows the well known ones the directory lists (checked 22.12.2026)', () => {
    const has = (from, id) => showsOf(from).some((s) => s.id === id);
    expect(has('srf', '81345425')).toBe(true); // Echo der Zeit
    expect(has('srf', '94537009')).toBe(true); // Rendez-vous
    expect(has('dlf', '474475469')).toBe(true); // Deutschlandfunk aktuell
    expect(has('nova', '828868503')).toBe(true); // Hörsaal
  });
});
