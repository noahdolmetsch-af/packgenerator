// Bereich: Kurse und Bezahlen
// «Kursblick»: a change that rounds to zero is neither up nor down, and has no sign (Impeccable-Test 01.01.2027, F6). Invented numbers only.
import { describe, it, expect } from 'vitest';
import { istNull, ton, vorzeichen } from '../src/lib/kurse/format.js';

describe('a value that rounds to zero', () => {
  it('is zero at the shown number of decimals', () => {
    expect(istNull(-0.03, 1)).toBe(true);
    expect(istNull(0.04, 1)).toBe(true);
    expect(istNull(-0.06, 1)).toBe(false);
    expect(istNull(0.4, 0)).toBe(true);
    expect(istNull(NaN, 1)).toBe(false);
  });
  it('has no colour', () => {
    expect(ton(-0.03, 1)).toBe('');
    expect(ton(0, 1)).toBe('');
    expect(ton(-0.6, 1)).toBe('down');
    expect(ton(0.6, 1)).toBe('up');
    expect(ton(undefined, 1)).toBe('');
  });
  it('has no sign', () => {
    expect(vorzeichen(-0.03, 1)).toBe(vorzeichen(0, 1));
    expect(vorzeichen(-0.03, 1).startsWith('−')).toBe(false);
    expect(vorzeichen(1.26, 1).startsWith('+')).toBe(true);
    expect(vorzeichen(-1.26, 1).startsWith('−')).toBe(true);
  });
});
