// Bereich: Touren
// Klicktest Tour-Reise 3.3: a short tour with the long list of the last trip
import { describe, it, expect } from 'vitest';
import { isShortTour, longListOnShortTour, LONG_LIST } from '../src/lib/pack/kurzstart.js';

const entries = (n, packed = false) => Array.from({ length: n }, (_, i) => ({ itemId: `i${i}`, packed }));
const trip = (o = {}) => ({ days: 1, hours: 3, copiedFrom: 'trip-old', overnight: 'none', entries: entries(LONG_LIST + 2), ...o });

describe('isShortTour', () => {
  it('one day up to 4 hours', () => {
    expect(isShortTour(1, 3)).toBe(true);
    expect(isShortTour(1, 4)).toBe(true);
    expect(isShortTour(1, 4.5)).toBe(false);
    expect(isShortTour(2, 3)).toBe(false);
    expect(isShortTour(1, null)).toBe(false);
    expect(isShortTour(1, 0)).toBe(false);
  });
});

describe('longListOnShortTour', () => {
  it('offered for a copied long list, nothing packed', () => {
    expect(longListOnShortTour(trip())).toBe(true);
  });
  it('not for a short list, a template, an own start, an overnight stay, a long tour or something packed', () => {
    expect(longListOnShortTour(trip({ entries: entries(LONG_LIST) }))).toBe(false);
    expect(longListOnShortTour(trip({ templateId: 'tpl-1' }))).toBe(false);
    expect(longListOnShortTour(trip({ copiedFrom: null }))).toBe(false);
    expect(longListOnShortTour(trip({ overnight: 'lodging' }))).toBe(false);
    expect(longListOnShortTour(trip({ hours: 6 }))).toBe(false);
    expect(longListOnShortTour(trip({ entries: [...entries(LONG_LIST + 1), { itemId: 'x', packed: true }] }))).toBe(false);
    expect(longListOnShortTour(null)).toBe(false);
  });
});
