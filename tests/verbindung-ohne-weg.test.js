// «Nichts doppelt» (Test «Gesamt-Navigation» 09.12.2026): «Hängt zusammen mit: …» names no step that already stands in the path of the same line.
// Bereich: Touren
import { describe, it, expect } from 'vitest';
import { verbindungOf, ohneWeg } from '../src/lib/nav/verbindung.js';

describe('ohneWeg', () => {
  it('drops a link that the path already shows and keeps the order of the rest', () => {
    const list = [{ href: '#/trips/weg', label: 'Way to the goal' }, { href: '#/stopps', label: 'Stops nearby' }, { href: '#/trips', label: 'Trips|place' }];
    expect(ohneWeg(list, [{ href: '#/trips' }]).map((x) => x.href)).toEqual(['#/trips/weg', '#/stopps']);
    expect(ohneWeg(list, []).map((x) => x.href)).toEqual(['#/trips/weg', '#/stopps', '#/trips']);
    expect(ohneWeg(list, undefined)).toHaveLength(3);
  });

  it('on the page Verpflegung the place Touren is not named twice', () => {
    const all = verbindungOf('#/trips/fuel');
    expect(all.map((x) => x.href)).toContain('#/trips');
    const shown = ohneWeg(all, [{ href: '#/trips' }]);
    expect(shown.map((x) => x.href)).not.toContain('#/trips');
    expect(shown.length).toBe(all.length - 1);
  });
});

describe('the page itself', () => {
  it('is never named in «Hängt zusammen mit», also not on the sport addresses of the suggestions', () => {
    for (const h of ['#/trips/vorschlaege', '#/trips/vorschlaege/ski', '#/trips/vorschlaege/mtb']) {
      expect(verbindungOf(h).map((x) => x.href)).not.toContain('#/trips/vorschlaege');
    }
    // a route page of the suggestions keeps its link back to the list
    expect(verbindungOf('#/trips/fuel').length).toBeGreaterThan(0);
  });
});
