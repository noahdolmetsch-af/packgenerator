// Bereich: Touren
import { describe, it, expect } from 'vitest';
import { tabOf, subOf, SKI_SUGGESTIONS } from '../src/lib/nav.js';

describe('Weg zur Route: the ski side of the suggestions lies under Adventures › Suggestions (Noah «b» 02.01.2027, replaces Klicktest B6)', () => {
  it('the ski page and a ski route are in the suggestions, not in the ski tab', () => {
    expect(tabOf('trips', '#/trips/vorschlaege/ski')).toBe('dreams');
    expect(tabOf('trips', '#/trips/vorschlaege/ski?x=1')).toBe('dreams');
    expect(tabOf('trips', '#/trips/vorschlaege/sk-1853')).toBe('dreams');
  });
  it('the bike side stays under Adventures', () => {
    expect(tabOf('trips', '#/trips/vorschlaege')).toBe('dreams');
    expect(tabOf('trips', '#/trips/vorschlaege/own-trip-1')).toBe('dreams');
    expect(tabOf('trips', '#/trips/vorschlaege/mtb')).toBe('dreams');
  });
  it('under Adventures the suggestions have their own entry, not Dreams (Noah 20.12.2026)', () => {
    for (const h of ['#/trips/vorschlaege', '#/trips/vorschlaege/sm-1-13', '#/trips/vorschlaege/own-trip-1', '#/trips/vorschlaege/mtb']) expect(subOf('trips', h)?.key, h).toBe('vorschlaege');
    expect(subOf('trips', '#/trips/dreams')?.key).toBe('dreams');
    expect(subOf('trips', '#/trips/gemeinden')?.key).toBe('vorschlaege'); // «Neues» is a switch of the area «Vorschläge» since 02.01.2027 (Noah «1-5a», Frage 2a)
    expect(subOf('trips', '#/trips/vorschlaege/ski')?.key).toBe('vorschlaege');
    expect(subOf('trips', '#/trips/vorschlaege/sk-1853')?.key).toBe('vorschlaege');
    expect(tabOf('trips', '#/ski')).toBe('ski'); // the tour preparation stays in the tab
  });
  it('the pattern is narrow', () => {
    expect(SKI_SUGGESTIONS.test('#/trips/vorschlaege/skiing')).toBe(false);
    expect(SKI_SUGGESTIONS.test('#/trips/vorschlaege')).toBe(false);
  });
});
