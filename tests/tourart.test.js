// Bereich: Touren
import { describe, it, expect } from 'vitest';
import { tourArt, bereit } from '../src/lib/touren/tourart.js';

describe('Tour-Karte: tourArt', () => {
  it('picks one picture per trip', () => {
    expect(tourArt({ domain: 'ski' }, 1)).toBe('ski');
    expect(tourArt({ event: true }, 1)).toBe('event');
    expect(tourArt({ domain: 'hiking' }, 1)).toBe('hike');
    expect(tourArt({ domain: 'travel' }, 1)).toBe('trip');
    expect(tourArt({}, 3)).toBe('trip');
    expect(tourArt({}, 1)).toBe('ride');
    expect(tourArt(null, 1)).toBe('ride');
  });
});

describe('Tour-Karte: bereit', () => {
  it('is the share of packed things, none without a list', () => {
    expect(bereit([])).toBe(null);
    expect(bereit(undefined)).toBe(null);
    expect(bereit([{ packed: true }, { packed: false }])).toBe(0.5);
    expect(bereit([{ packed: true }])).toBe(1);
  });
});
