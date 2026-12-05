// Bereich: Wetter
// «Wetter-Seite klarer»: a temperature range is one number when low and high are the same.
import { describe, it, expect } from 'vitest';
import { degRange } from '../src/lib/wetter/grad.js';

describe('degRange', () => {
  it('two different numbers are a range', () => {
    expect(degRange(3, 5)).toBe('3–5 °C');
    expect(degRange(-2, 4)).toBe('-2–4 °C');
  });
  it('the same number is one number, never «5–5 °C»', () => {
    expect(degRange(5, 5)).toBe('5 °C');
  });
  it('uses the number format it is given', () => {
    expect(degRange(1, 1, (n) => `<${n}>`)).toBe('<1> °C');
  });
});
