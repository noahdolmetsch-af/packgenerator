// Bereich: Auswerten und Analyse
import { describe, it, expect } from 'vitest';
import { areas } from '../src/lib/auswerten/alle.js';
import { WAY_ICON } from '../src/lib/auswerten/alle-symbole.js';

describe('Alle Auswertungen: Symbole', () => {
  it('every way in has a symbol, and no symbol is left without a way', () => {
    const ids = areas().flatMap((a) => a.ways.map((w) => w.id));
    expect(ids.filter((id) => !WAY_ICON[id])).toEqual([]);
    expect(Object.keys(WAY_ICON).filter((id) => !ids.includes(id))).toEqual([]);
  });
});
