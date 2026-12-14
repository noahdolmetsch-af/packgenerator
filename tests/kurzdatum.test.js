// Bereich: Touren
// «Kurzdatum»: a trip's date in a list reads «16. Dez.» (German) or «16 Dec» (English), never «2026-12-16» (Testrunde bis Mittwoch, 14.12.2026).
// Dates are fixed text, fictional data only.
import { describe, it, expect } from 'vitest';
import { kurzdatum } from '../src/lib/kurzdatum.js';

describe('kurzdatum', () => {
  it('writes the day and the short month, no year in the running year', () => {
    expect(kurzdatum('2026-12-16', '2026-12-14')).toMatch(/^16\.?\s?(Dez|Dec)/);
    expect(kurzdatum('2026-12-16', '2026-12-14')).not.toMatch(/2026/);
  });
  it('adds the year when the date is not in the running year', () => {
    expect(kurzdatum('2027-02-14', '2026-12-14')).toMatch(/2027/);
  });
  it('gives an empty text for nothing or an unreadable date', () => {
    expect(kurzdatum('', '2026-12-14')).toBe('');
    expect(kurzdatum(undefined, '2026-12-14')).toBe('');
    expect(kurzdatum('morgen', '2026-12-14')).toBe('');
  });
});
