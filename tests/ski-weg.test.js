// Bereich: Touren
import { describe, it, expect } from 'vitest';
import { tabOf, SKI_SUGGESTIONS } from '../src/lib/nav.js';

describe('Weg zur Route: the ski side of the suggestions belongs to the tab Ski tours', () => {
  it('the ski page and a ski route are in the ski tab', () => {
    expect(tabOf('trips', '#/trips/vorschlaege/ski')).toBe('ski');
    expect(tabOf('trips', '#/trips/vorschlaege/ski?x=1')).toBe('ski');
    expect(tabOf('trips', '#/trips/vorschlaege/sk-1853')).toBe('ski');
  });
  it('the bike side stays under Adventures', () => {
    expect(tabOf('trips', '#/trips/vorschlaege')).toBe('dreams');
    expect(tabOf('trips', '#/trips/vorschlaege/own-trip-1')).toBe('dreams');
    expect(tabOf('trips', '#/trips/vorschlaege/mtb')).toBe('dreams');
  });
  it('the pattern is narrow', () => {
    expect(SKI_SUGGESTIONS.test('#/trips/vorschlaege/skiing')).toBe(false);
    expect(SKI_SUGGESTIONS.test('#/trips/vorschlaege')).toBe(false);
  });
});
