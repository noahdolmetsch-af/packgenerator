// «Kursblick» Neue Titel entdecken (Noah 30.11.2026): the suggestions by kind
// Bereich: Kurse und Bezahlen
import { describe, it, expect } from 'vitest';
import { ENTDECKEN, ENTDECKEN_ARTEN, nochNicht, uebrig } from '../src/lib/kurse/entdecken.js';
import { standard, lies, neuerTitel, symbolOk, artOk } from '../src/lib/kurse/maerkte.js';

describe('suggestions by kind', () => {
  it('has the four kinds the person asked for, each with titles', () => {
    expect(ENTDECKEN_ARTEN.map((a) => a.key)).toEqual(['etf', 'metall', 'rohstoff', 'tech']);
    for (const a of ENTDECKEN_ARTEN) expect(ENTDECKEN[a.key].length).toBeGreaterThanOrEqual(5);
  });
  it('every suggestion has a valid symbol, a known kind, a group of the standard list and a name', () => {
    const gruppen = standard().gruppen.map((g) => g.id);
    for (const list of Object.values(ENTDECKEN)) {
      for (const x of list) {
        expect(symbolOk(x.symbol)).toBe(true);
        expect(artOk(x.art)).toBe(true);
        expect(gruppen).toContain(x.gruppe);
        expect(Boolean(x.name || x.std)).toBe(true);
      }
    }
  });
  it('has no symbol twice and none that the standard list already holds', () => {
    const all = Object.values(ENTDECKEN).flat().map((x) => x.symbol);
    expect(new Set(all).size).toBe(all.length);
    const std = new Set(standard().titel.map((x) => x.symbol));
    expect(all.filter((s) => std.has(s))).toEqual([]);
  });
});

describe('what is left to discover', () => {
  it('drops a title that is already followed and counts what is left', () => {
    const st = lies(null);
    const before = nochNicht(st, 'tech').length;
    const r = neuerTitel(st, { name: 'Apple', symbol: 'AAPL', art: 'share', gruppe: 'aktien' });
    expect(nochNicht(r.state, 'tech')).toHaveLength(before - 1);
    expect(nochNicht(r.state, 'tech').some((x) => x.symbol === 'AAPL')).toBe(false);
    expect(uebrig(r.state).tech).toBe(before - 1);
  });
  it('adds a suggestion to the group of its kind, and to «no group» when that group was deleted', () => {
    const st = lies(null);
    const x = ENTDECKEN.tech[0];
    const r = neuerTitel(st, x);
    expect(r.titel.gruppe).toBe('aktien');
    const ohne = { ...st, gruppen: st.gruppen.filter((g) => g.id !== 'aktien') };
    expect(neuerTitel(ohne, x).titel.gruppe).toBe('');
  });
  it('knows nothing of an unknown kind', () => {
    expect(nochNicht(lies(null), 'unbekannt')).toEqual([]);
  });
});
