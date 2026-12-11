// Bereich: Touren
import { describe, it, expect } from 'vitest';
import { SAVE_KEY, savedOf, toggleSaved, savedTours, windowOf, byWindow } from '../src/lib/vorschlaege/merkliste.js';
import { cellOf } from '../src/lib/vorschlaege/wetter.js';

const mkTour = (id, lat) => ({ id, line: [[lat, 8.5]], max: 900, single: 10, tech: 'easy' });
const day = (date, o = {}) => ({ date, code: 3, tmax: 12, tmin: 4, rain: 0, chance: 10, gust: 20, ...o });
const wxOf = (tour, days) => ({ [cellOf(tour)]: { elevation: 500, days } });

describe('Merkliste', () => {
  it('der Schlüssel und das Lesen der Einstellung', () => {
    expect(SAVE_KEY).toBe('tourmerkliste');
    expect(savedOf(null)).toEqual([]);
    expect(savedOf({ saved: 'x' })).toEqual([]);
    expect(savedOf({ saved: ['a', 3, 'b', 'a', null] })).toEqual(['a', 'b']);
  });
  it('merken und wieder weglegen', () => {
    expect(toggleSaved([], 'a')).toEqual(['a']);
    expect(toggleSaved(['a', 'b'], 'a')).toEqual(['b']);
  });
  it('gemerkte Touren in der Merk-Reihenfolge, ohne verschwundene und ohne ausgeblendete', () => {
    const tours = [mkTour('a', 47.1), mkTour('b', 47.2), mkTour('c', 47.3)];
    expect(savedTours(tours, ['c', 'zz', 'a', 'b'], ['b']).map((x) => x.id)).toEqual(['c', 'a']);
    expect(savedTours(null, ['a'])).toEqual([]);
  });
  it('das Fenster: der beste Tag, sonst null; ohne Vorhersage null', () => {
    const tour = mkTour('a', 47.1);
    const wx = wxOf(tour, [day('2026-12-11', { rain: 9 }), day('2026-12-12'), day('2026-12-13')]);
    expect(windowOf(tour, wx, '2026-12-11')).toMatchObject({ date: '2026-12-12', level: 'good' });
    expect(windowOf(tour, null, '2026-12-11')).toBe(null);
    expect(windowOf(tour, wxOf(tour, [day('2026-12-11', { rain: 12 })]), '2026-12-11')).toBe(null);
  });
  it('byWindow: gute Tage vor so-so-Tagen vor keinem Fenster, je früher je besser', () => {
    const a = mkTour('a', 47.1); // good on 13th
    const b = mkTour('b', 47.4); // good on 12th
    const c = mkTour('c', 47.7); // only fair
    const d = mkTour('d', 48.0); // nothing
    const days = (rains) => rains.map((r, i) => day(`2026-12-1${1 + i}`, { rain: r }));
    const wx = {
      ...wxOf(a, days([9, 9, 0])),
      ...wxOf(b, days([9, 0, 0])),
      ...wxOf(c, days([3, 3, 3])),
      ...wxOf(d, days([12, 12, 12])),
    };
    expect(byWindow([d, c, a, b], wx, '2026-12-11').map((x) => x.id)).toEqual(['b', 'a', 'c', 'd']);
    // without a forecast the order stays as it is
    expect(byWindow([d, c, a, b], null, '2026-12-11').map((x) => x.id)).toEqual(['d', 'c', 'a', 'b']);
  });
});
