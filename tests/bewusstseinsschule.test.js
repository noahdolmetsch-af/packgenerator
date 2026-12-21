// Bereich: Kochen und Alltag
import { describe, it, expect } from 'vitest';
import { BS_AREAS, BS_HOME, areasOf, bsOffOf } from '../src/lib/bewusstseinsschule.js';

describe('BewusstseinsSchule: nur Links', () => {
  it('every area is an https link on robinkaiser.eu with its own name and a note', () => {
    expect(BS_AREAS.length).toBe(5);
    for (const a of BS_AREAS) {
      const u = new URL(a.url);
      expect(u.protocol).toBe('https:');
      expect(u.hostname).toBe('robinkaiser.eu');
      expect(u.searchParams.get('bereich')).toBe(a.id);
      expect(a.name.length).toBeGreaterThan(2);
      expect(a.note.length).toBeGreaterThan(10);
    }
    expect(new Set(BS_AREAS.map((a) => a.id)).size).toBe(BS_AREAS.length);
    expect(BS_HOME.startsWith('https://robinkaiser.eu/')).toBe(true);
  });
  it('areasOf keeps the asked order and drops unknown ids', () => {
    expect(areasOf(['soul', 'meditationen', 'nope']).map((a) => a.id)).toEqual(['soul', 'meditationen']);
    expect(areasOf(undefined)).toEqual([]);
  });
  it('is off only when the setting says so', () => {
    expect(bsOffOf({ off: true })).toBe(true);
    expect(bsOffOf(undefined)).toBe(false);
    expect(bsOffOf({ off: false })).toBe(false);
  });
});
