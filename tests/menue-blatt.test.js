// Bereich: Suche und Finden
// «Mehr» im Menü-Blatt (Noah «1a 2a 3a 4a» 07.12.2026): every row leads to a page the app knows, and no address stands twice.
import { describe, it, expect } from 'vitest';
import { MENU_MORE } from '../src/lib/nav/menumore.js';
import { isUnknown } from '../src/lib/nav.js';

describe('Menu window, «Mehr»', () => {
  it('every row leads to a known page', () => {
    for (const m of MENU_MORE) expect(isUnknown(m.href), m.href).toBe(false);
  });
  it('no key and no address twice', () => {
    expect(new Set(MENU_MORE.map((m) => m.key)).size).toBe(MENU_MORE.length);
    expect(new Set(MENU_MORE.map((m) => m.href)).size).toBe(MENU_MORE.length);
  });
});
