// Bereich: Auswerten und Analyse
// «Analyse: sechs Fehler» (Noah 05.12.2026 «1a»): the far-away wear month and the change worked out from the shown numbers.
import { describe, it, expect } from 'vitest';
import { dueShown, dueDay, DUE_HORIZON_DAYS } from '../src/lib/wear.js';
import { roundedLike, valueText } from '../src/lib/analyse/format.js';

const num = (n) => String(n);

describe('dueShown', () => {
  const today = '2026-10-09';
  it('shows a month within about 3 years and nothing further away', () => {
    expect(dueShown('2027-05-01', today)).toBe('2027-05-01');
    expect(dueShown(dueDay(7963, 3, today), today)).toBeNull(); // 7963 km at 3 km a week is the year 2076
    expect(dueShown(null, today)).toBeNull();
    expect(DUE_HORIZON_DAYS).toBe(1095);
  });
  it('the edge: exactly 3 years is shown', () => {
    expect(dueShown('2029-10-08', today)).toBe('2029-10-08');
    expect(dueShown('2029-10-12', today)).toBeNull();
  });
});

describe('roundedLike', () => {
  it('rounds like the value is written, so 51 and 49 give a change of 2', () => {
    const rhr = { key: 'rhr', unit: 'bpm' };
    expect(roundedLike(rhr, 51.4)).toBe(51);
    expect(roundedLike(rhr, 48.5)).toBe(49);
    expect(valueText(rhr, 49, num)).toBe('49');
    const small = { key: 'x', unit: 'h' };
    expect(roundedLike(small, 7.26)).toBe(7.3);
  });
  it('leaves sleep and bedtime as they are', () => {
    expect(roundedLike({ key: 'sleep' }, 421.4)).toBe(421.4);
    expect(roundedLike({ key: 'bed' }, 1400.2)).toBe(1400.2);
  });
});
