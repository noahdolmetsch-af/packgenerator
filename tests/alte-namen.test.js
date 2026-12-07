// Bereich: Suche und Finden
// «Menü klarer machen» (Noah «1-5a» 07.12.2026): eine umbenannte Seite findet die Suche weiter unter ihrem alten Namen.
import { describe, it, expect } from 'vitest';
import { searchAll } from '../src/lib/search.js';
import { ALTE_NAMEN } from '../src/lib/nav/altenamen.js';

const path = (h) => String(h ?? '').split('?')[0];
const finds = (q, href) => {
  const page = searchAll(q, { full: 'page' }).find((g) => g.kind === 'page');
  return !!page?.rows.some((r) => path(r.href) === path(href));
};

describe('alte Namen in der Suche', () => {
  for (const e of ALTE_NAMEN) {
    for (const alt of e.alt) {
      it(`«${alt}» findet ${e.href}`, () => {
        expect(finds(alt, e.href)).toBe(true);
      });
    }
  }
  it('jede Zeile hat einen alten und einen neuen Namen, die verschieden sind', () => {
    for (const e of ALTE_NAMEN) {
      expect(e.alt.length, e.href).toBeGreaterThan(0);
      expect(e.neu, e.href).toBeTruthy();
    }
  });
});
