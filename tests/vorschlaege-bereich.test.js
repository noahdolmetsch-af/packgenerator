// Bereich: Touren
// «Vorschläge unter einem Dach» (Noah «1-5a» 02.01.2027, Frage 2a): fünf Umschalter, jede alte Adresse bleibt gültig und zündet den richtigen.
import { describe, it, expect } from 'vitest';
import { BEREICH, BEREICH_KEYS, bereichOf, hrefOf, inBereich } from '../src/lib/vorschlaege/bereich.js';
import { PLACE_TABS, subOf } from '../src/lib/nav.js';

describe('Vorschläge unter einem Dach', () => {
  it('hat fünf Umschalter in fester Reihenfolge', () => {
    expect(BEREICH_KEYS).toEqual(['heute', 'mtb', 'ski', 'runde', 'neu']);
    expect(BEREICH.filter((b) => b.window).map((b) => b.key)).toEqual(['runde']);
  });

  it('jede alte Adresse zündet ihren Umschalter', () => {
    expect(bereichOf('#/trips/abenteuer/naechstes')).toBe('heute');
    expect(bereichOf('#/trips/vorschlaege')).toBe('mtb');
    expect(bereichOf('#/trips/vorschlaege/sm-450')).toBe('mtb');
    expect(bereichOf('#/trips/vorschlaege/own-abc')).toBe('mtb');
    expect(bereichOf('#/trips/vorschlaege/ski')).toBe('ski');
    expect(bereichOf('#/trips/vorschlaege/sk-12')).toBe('ski');
    expect(bereichOf('#/trips/gemeinden')).toBe('neu');
    expect(bereichOf('#/trips/gemeinden?x=1')).toBe('neu');
  });

  it('andere Adressen gehören nicht dazu', () => {
    for (const h of ['#/', '#/trips', '#/trips/abenteuer', '#/trips/dreams', '#/ski', '#/trips/vorschlaegeX']) {
      expect(bereichOf(h)).toBe(null);
      expect(inBereich(h)).toBe(false);
    }
  });

  it('jeder Umschalter mit Seite hat eine Adresse, die ihn selbst zündet', () => {
    for (const b of BEREICH.filter((x) => !x.window)) expect(bereichOf(hrefOf(b.key))).toBe(b.key);
    expect(hrefOf('runde')).toBe(null);
  });

  it('in Touren leuchtet für Für heute, Mountainbike und Neues der Chip «Vorschläge» unter Abenteuer, nicht «Träume»', () => {
    for (const h of ['#/trips/abenteuer/naechstes', '#/trips/vorschlaege', '#/trips/gemeinden']) {
      const tab = PLACE_TABS.trips.find((x) => x.match(h));
      expect(tab.key, h).toBe('dreams');
      expect(subOf('trips', h).key, h).toBe('vorschlaege');
    }
    // «Als Nächstes» ist kein eigener Chip mehr, «Erlebt» bleibt
    const dreams = PLACE_TABS.trips.find((x) => x.key === 'dreams');
    expect(dreams.subs.map((s) => s.key)).toEqual(['erlebt', 'vorschlaege', 'dreams']);
    expect(subOf('trips', '#/trips/abenteuer').key).toBe('erlebt');
    // die Skiseite liegt ganz unter «Vorschläge», nicht mehr unter «Skitouren» (Noah «b» 02.01.2027, ersetzt Klicktest B6)
    expect(PLACE_TABS.trips.find((x) => x.match('#/trips/vorschlaege/ski')).key).toBe('dreams');
    expect(subOf('trips', '#/trips/vorschlaege/ski').key).toBe('vorschlaege');
  });
});
