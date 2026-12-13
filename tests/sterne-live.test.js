// Bereich: Unterwegs und Karte
// Die Live-Karte liest den Stern (Noah «1a 2a 3a 4b 5a» 13.12.2026): Orte mit Stern werden gekennzeichnet, «Rast suchen» stellt sie vorne.
import { describe, it, expect } from 'vitest';
import { withStars, mapKind, placeOf, starRank } from '../src/lib/live/sterne-live.js';
import { toggleStar } from '../src/lib/orte/sterne.js';
import { restStops } from '../src/lib/live/rast.js';
import { KIND_ICON, ICON_SVG, symbolId } from '../src/lib/map/symbols.js';
import { KIND_TOKEN, minZoomOf } from '../src/lib/map/maplib.js';

const place = (id, kind, km, extra = {}) => ({ id, kind, name: `Ort ${id}`, lat: 46.9 + km / 1000, lon: 7.4, km, offKm: 0, ...extra });
const starred = (list, tiers) => {
  let v = null;
  for (const [id, tier] of Object.entries(tiers)) v = toggleStar(v, list.find((p) => p.id === id), { tier, day: '2026-12-13' });
  return v;
};

describe('Stern in der Live-Karte', () => {
  const list = [place('a', 'food', 5), place('b', 'water', 6), place('c', 'sleep', 10), place('d', 'shop', 12)];

  it('withStars kennzeichnet nur Orte mit Stern und ändert den Rest nicht', () => {
    const v = starred(list, { b: 'tired', c: 'must' });
    const out = withStars(list, v);
    expect(out.map((p) => p.star)).toEqual([undefined, 'tired', 'must', undefined]);
    expect(out[0]).toBe(list[0]);
    expect(withStars(list, null)).toBe(list);
  });

  it('die Karte zeichnet einen Ort mit Stern als Stern seiner Art, mit Symbol, Farbe und von jedem Zoom an', () => {
    expect(mapKind({ kind: 'food' })).toBe('food');
    for (const tier of ['must', 'tired', 'maybe']) {
      const k = mapKind({ kind: 'food', star: tier });
      expect(k).toBe(`star-${tier}`);
      expect(KIND_ICON[k]).toBe('star');
      expect(ICON_SVG.star).toMatch(/<path/);
      expect(KIND_TOKEN[k]).toBeTruthy();
      expect(minZoomOf(k)).toBe(0);
      expect(symbolId(k)).toBe(`sym-${k}`);
    }
  });

  it('«Rast suchen» stellt Sterne vorne: Muss vor Müde vor Vielleicht vor Ort ohne Stern, ein Bett mit Stern zählt mit', () => {
    const v = starred(list, { d: 'maybe', c: 'tired', b: 'must' });
    const rest = restStops({ pois: withStars(list, v), km: 0, n: 5 });
    expect(rest.rows.map((r) => r.id)).toEqual(['b', 'c', 'd', 'a']);
    // ohne Sterne bleibt ein Bett draussen und der kürzeste Umweg und Abstand entscheidet
    const plain = restStops({ pois: list, km: 0, n: 5 });
    expect(plain.rows.map((r) => r.id)).toEqual(['a', 'b', 'd']);
  });

  it('placeOf gibt dem Sternknopf die Fakten und starRank ordnet die Arten', () => {
    expect(placeOf({ id: 7, name: 'X', kind: 'food', lat: '46.9', lon: 7.4, phone: '+41 31 000 00 00' })).toEqual({ id: '7', name: 'X', kind: 'food', sub: '', lat: 46.9, lon: 7.4, phone: '+41 31 000 00 00' });
    expect(['maybe', undefined, 'must', 'tired'].sort((a, b) => starRank(a) - starRank(b))).toEqual(['must', 'tired', 'maybe', undefined]);
  });
});
