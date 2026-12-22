// Bereich: Touren
// Klicktest Tour-Reise 3.5: the nearest weather chip of the month, until the forecast is there
import { describe, it, expect } from 'vitest';
import { monthWx } from '../src/lib/pack/monatswetter.js';
import { wxSource, noWx } from '../src/lib/dayride.js';
import { WX_PRESETS } from '../src/lib/trips.js';

describe('monthWx', () => {
  it('December is cold, July is warm, always dry', () => {
    expect(monthWx('2026-12-26')).toEqual({ min: -2, max: 4, rain: 'none' }); // chip «Cold»
    expect(monthWx('2027-07-03')).toEqual({ min: 16, max: 24, rain: 'none' }); // chip «Warm»
  });
  it('twelve months, always one of the weather chips, rising to the summer', () => {
    const lows = Array.from({ length: 12 }, (_, i) => monthWx(`2027-${String(i + 1).padStart(2, '0')}-10`));
    for (const w of lows) expect(WX_PRESETS.some((p) => p.min === w.min && p.max === w.max)).toBe(true);
    expect(lows[6].max).toBeGreaterThan(lows[0].max);
  });
  it('no date, no weather', () => {
    expect(monthWx(null)).toBe(null);
    expect(monthWx('')).toBe(null);
  });
  it('a trip with it counts as having a weather and says where it comes from', () => {
    const trip = { wx: monthWx('2026-12-26'), wxFrom: 'month' };
    expect(noWx(trip.wx)).toBe(false);
    expect(wxSource(trip)).toBe('By the month. Gets exact once the forecast is there.');
  });
});
