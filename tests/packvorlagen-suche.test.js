// Bereich: Suche und Finden
// «Packvorlagen einfach auffindbar» (Noah «1a» 18.12.2026): wer ein wiederverwendbares Packset sucht, findet die Seite Vorlagen,
// auch mit Wörtern, die die App selbst nicht mehr benutzt (Set, Packset, Setup, speichern, wiederverwenden).
import { describe, it, expect } from 'vitest';
import { searchAll } from '../src/lib/search.js';

const TPL = '#/pack/templates';
const path = (h) => String(h ?? '').split('?')[0];
const pageRows = (q) => searchAll(q, { full: 'page' }).find((g) => g.kind === 'page')?.rows ?? [];

describe('Suche nach dem wiederverwendbaren Packset', () => {
  for (const q of ['Vorlage', 'Vorlagen', 'Set', 'Sets', 'Packset', 'Setup', 'Packliste speichern', 'wiederverwenden', 'Tourvorlage', 'Packvorlage']) {
    it(`«${q}» findet die Seite Vorlagen`, () => {
      expect(pageRows(q).some((r) => path(r.href) === TPL)).toBe(true);
    });
  }
  it('«Packset» und «Sets» führen als erster Treffer zu den Vorlagen', () => {
    expect(path(pageRows('Packset')[0]?.href)).toBe(TPL);
    expect(path(pageRows('Sets')[0]?.href)).toBe(TPL);
  });
});
