// Bereich: Suche und Finden
// «Seiten und Funktionen zuoberst» (Noah 29.12.2026): the name decides the order of pages and functions, not a word that only stands in their text.
import { describe, it, expect } from 'vitest';
import { nameStep, pageRank, searchAll } from '../src/lib/search.js';
import { findFeatures } from '../src/lib/features.js';

describe('nameStep: how well a name says the search', () => {
  it('0 exact, 1 starts with it, 2 a word of the name starts with it, 3 the name contains it, 4 not in the name', () => {
    expect(nameStep('Kette', 'kette')).toBe(0);
    expect(nameStep('Kette nach Regen', 'kette')).toBe(1);
    expect(nameStep('Ketten-Rotation', 'kette')).toBe(1);
    expect(nameStep('Pflege der Kette', 'kette')).toBe(2);
    expect(nameStep('Meine Velos', 'velo')).toBe(2);
    expect(nameStep('Impulse', 'puls')).toBe(3);
    expect(nameStep('Eigene Werte', 'velo')).toBe(4);
  });

  it('umlauts count like ae oe ue and several words all have to be in the name', () => {
    expect(nameStep('Kette geölt', 'kette geoelt')).toBe(0);
    expect(nameStep('Kette nach Regen', 'regen kette')).toBe(2);
    expect(nameStep('Kette nach Regen', 'regen velo')).toBe(4);
    expect(nameStep('Kette', '')).toBe(4);
  });
});

describe('pages: a name with the word stands before a page that only mentions it', () => {
  for (const word of ['velo', 'bike', 'tour', 'weather', 'backup', 'plan']) {
    it(`«${word}»: the steps of the page rows never go up and down`, () => {
      const rows = searchAll(word, { full: 'page' }).find((g) => g.kind === 'page')?.rows ?? [];
      const steps = rows.map((r) => pageRank(r, word));
      expect(steps).toEqual([...steps].sort((a, b) => a - b));
    });
  }
});

describe('words of a function that the name does not say', () => {
  it('«einkehr», «kaffee» and «mittag» find the tour suggestions, where the places to eat are', () => {
    for (const w of ['einkehr', 'kaffee', 'mittag']) expect(findFeatures(w).map((f) => f.featureId)).toContain('f.tourvorschlag');
  });
});
