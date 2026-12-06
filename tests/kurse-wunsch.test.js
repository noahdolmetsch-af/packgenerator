// «Kursblick» Wunschliste gegen Index (Noah 30.11.2026): fictional prices
// Bereich: Kurse und Bezahlen
import { describe, it, expect } from 'vitest';
import { indexKurve, letzter, wunschDepot, INDIZES } from '../src/lib/kurse/wunsch.js';

const TAGE = ['2026-01-05', '2026-01-06', '2026-01-07', '2026-01-08'];
const PREISE = { A: { '2026-01-05': 100, '2026-01-06': 110, '2026-01-07': 120, '2026-01-08': 90 } };
const preisAm = (titel, tag) => PREISE[titel]?.[tag] ?? null;
const depot = { beispiel: true, eintraege: [{ id: 'e1', art: 'kauf', titel: 'A', tag: '2026-01-05', menge: 10, preis: 100, gebuehr: 0 }] };

describe('the wish list', () => {
  it('is the portfolio marked as the example, even when it was renamed', () => {
    const d = { id: 'x', name: 'Meine Wünsche', beispiel: true, eintraege: [] };
    expect(wunschDepot({ depots: [{ id: 'y', eintraege: [] }, d] })).toBe(d);
    expect(wunschDepot({ depots: [{ id: 'y', eintraege: [] }] })).toBeNull();
    expect(wunschDepot(undefined)).toBeNull();
  });
  it('is compared with the Swiss market and the world', () => {
    expect(INDIZES.map((i) => i.key)).toEqual(['smi', 'welt']);
  });
});

describe('the change since the start', () => {
  it('works out the percent of the positions against what was paid in', () => {
    const k = indexKurve(depot, TAGE, preisAm);
    expect(k.tage).toEqual(TAGE);
    expect(k.wunsch[0]).toBeCloseTo(0, 6);
    expect(k.wunsch[2]).toBeCloseTo(20, 6);
    expect(k.wunsch[3]).toBeCloseTo(-10, 6);
    expect(letzter(k.wunsch)).toBeCloseTo(-10, 6);
  });
  it('sets an index to zero on the first day and follows its closes (the last close before a day without trading)', () => {
    const smi = [['2026-01-02', 1000], ['2026-01-06', 1100], ['2026-01-08', 900]];
    const k = indexKurve(depot, TAGE, preisAm, { smi });
    expect(k.indizes.smi.map((v) => Math.round(v))).toEqual([0, 10, 10, -10]);
  });
  it('leaves out an index that starts after the first day', () => {
    const k = indexKurve(depot, TAGE, preisAm, { welt: [['2026-01-07', 50], ['2026-01-08', 55]] });
    expect(k.indizes.welt).toBeUndefined();
  });
  it('says nothing for a portfolio without entries or a single day', () => {
    expect(indexKurve({ eintraege: [] }, TAGE, preisAm)).toBeNull();
    expect(indexKurve(depot, ['2026-01-05'], preisAm)).toBeNull();
    expect(indexKurve(undefined, TAGE, preisAm)).toBeNull();
  });
  it('has no percent on a day before a price is known', () => {
    const k = indexKurve(depot, TAGE, (t, tag) => (tag === '2026-01-05' ? null : preisAm(t, tag)));
    expect(k.wunsch[0]).toBeNull();
    expect(letzter([null, null])).toBeNull();
  });
});
