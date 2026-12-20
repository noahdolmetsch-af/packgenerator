// Bereich: Heute
// «Das Heutebild weiss es» (Probe 3 von «Mutiger bedienen», Noah «1-5a» 19.12.2026): the rules of the light and the sky (src/lib/home/heutelebt.js).
import { describe, it, expect } from 'vitest';
import { lightOf, skyOf, LIGHT_WORD } from '../src/lib/home/heutelebt.js';
import DE from '../src/lib/i18n/de/index.js';

describe('lightOf', () => {
  it('says nothing without a value of last night or with the hint switched off', () => {
    expect(lightOf({ has: false })).toBe(null);
    expect(lightOf({ has: true, on: false, hint: { sleep: { min: 300 } } })).toBe(null);
  });
  it('is short after sleep under the usual range, calm when only the HRV is under it', () => {
    expect(lightOf({ has: true, hint: { sleep: { min: 300 }, hrv: { v: 20 } } })).toBe('short');
    expect(lightOf({ has: true, hint: { sleep: null, hrv: { v: 20 } } })).toBe('calm');
  });
  it('is good with a value of last night and no hint', () => {
    expect(lightOf({ has: true, hint: null })).toBe('good');
  });
});

describe('skyOf', () => {
  it('keeps night and rain whatever the light', () => {
    expect(skyOf(23, false, 'short')).toBe('night');
    expect(skyOf(12, true, 'short')).toBe('rain');
  });
  it('gives the evening light after a night under the usual, the time of day otherwise', () => {
    expect(skyOf(12, false, 'short')).toBe('evening');
    expect(skyOf(12, false, 'calm')).toBe('evening');
    expect(skyOf(12, false, 'good')).toBe('day');
    expect(skyOf(12, false, null)).toBe('day');
  });
});

describe('words', () => {
  it('every word of the night has German', () => {
    for (const k of Object.values(LIGHT_WORD)) expect(DE[k], k).toBeTruthy();
  });
});
