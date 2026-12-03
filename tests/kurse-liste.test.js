// Bereich: Kurse und Bezahlen
// «Kursblick» als Liste (Noah 01.12.2026): the change per row for each choice of «Change since». Pure helpers of src/lib/kurse/liste.js.
import { describe, it, expect } from 'vitest';
import { ANSICHTEN, liesAnsicht, vortag, aenderung, einkaufProReihe, spur, zeilen } from '../src/lib/kurse/liste.js';

// a Friday, then Monday and Tuesday: the day before of Monday is the Friday (no close on the weekend)
const P = [
  ['2026-10-30', 100],
  ['2026-11-02', 110],
  ['2026-11-03', 99],
];

describe('the choices', () => {
  it('are the day before, the reference day, 3 months, 12 months and the purchase', () => {
    expect(ANSICHTEN.map((a) => a.key)).toEqual(['vortag', 'referenz', 'quartal', 'jahr', 'einkauf']);
  });
  it('fall back to the day before for anything unknown', () => {
    expect(liesAnsicht('jahr')).toBe('jahr');
    expect(liesAnsicht('nope')).toBe('vortag');
    expect(liesAnsicht(undefined)).toBe('vortag');
  });
});

describe('the day before', () => {
  it('is the second-last close', () => {
    const v = vortag(P);
    expect(v.from[0]).toBe('2026-11-02');
    expect(v.pct).toBeCloseTo(-10, 5);
  });
  it('is the Friday for a Monday', () => {
    expect(vortag(P.slice(0, 2)).from[0]).toBe('2026-10-30');
  });
  it('is nothing with fewer than two closes', () => {
    expect(vortag([P[0]])).toBeNull();
    expect(vortag([])).toBeNull();
    expect(vortag(null)).toBeNull();
  });
});

describe('the change for a choice', () => {
  it('counts from the reference day: a Sunday counts as the last close before it', () => {
    const v = aenderung(P, 'referenz', { referenz: '2026-11-01' });
    expect(v.from[0]).toBe('2026-10-30');
    expect(v.pct).toBeCloseTo(-1, 5);
  });
  it('shows nothing for the reference day when there is none', () => {
    expect(aenderung(P, 'referenz', { referenz: '' })).toBeNull();
  });
  it('counts back 3 and 12 months from the last close and says when the data is shorter', () => {
    const q = aenderung(P, 'quartal');
    expect(q.kurz).toBe(true);
    expect(q.from[0]).toBe('2026-10-30');
    expect(aenderung(P, 'jahr').kurz).toBe(true);
    const long = [['2025-11-03', 50], ['2026-08-03', 80], ['2026-11-03', 100]];
    expect(aenderung(long, 'quartal').from[1]).toBe(80);
    expect(aenderung(long, 'jahr').pct).toBeCloseTo(100, 5);
  });
  it('takes the purchase from what the person gained, and is a dash without one', () => {
    expect(aenderung(P, 'einkauf', { einkauf: { pct: 12.5 } }).pct).toBe(12.5);
    expect(aenderung(P, 'einkauf', { einkauf: null })).toBeNull();
    expect(aenderung(P, 'einkauf', {})).toBeNull();
  });
  it('is nothing for a series without closes', () => {
    expect(aenderung([], 'vortag')).toBeNull();
    expect(aenderung(null, 'jahr')).toBeNull();
  });
});

describe('the purchase of the titles', () => {
  const b = (gewinn, einstand) => ({ gewinn, einstand });
  it('adds the positions of the same title and counts only positions with a price paid', () => {
    const r = einkaufProReihe([
      { posten: { art: 'titel', symbol: 'nesn.sw' }, b: b(10, 100) },
      { posten: { art: 'titel', symbol: 'NESN.SW' }, b: b(-30, 100) },
      { posten: { art: 'gold' }, b: b(50, 500) },
      { posten: { art: 'titel', symbol: 'ABBN.SW' }, b: { gewinn: null, einstand: null } },
      { posten: { art: 'hand', name: 'Konto' }, b: b(1, 10) },
    ]);
    expect(Object.keys(r).sort()).toEqual(['gold', 'y:NESN.SW']);
    expect(r['y:NESN.SW'].pct).toBeCloseTo(-10, 5);
    expect(r.gold.pct).toBeCloseTo(10, 5);
  });
  it('is empty without holdings', () => {
    expect(einkaufProReihe([])).toEqual({});
    expect(einkaufProReihe(undefined)).toEqual({});
  });
});

describe('the small line', () => {
  it('holds the last 90 days, at least the last two closes', () => {
    const lang = Array.from({ length: 200 }, (_, i) => [new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10), i]);
    const s = spur(lang);
    expect(s.length).toBeLessThanOrEqual(92);
    expect(s[s.length - 1]).toEqual(lang[199]);
    expect(spur([['2026-01-01', 1], ['2026-06-01', 2]])).toHaveLength(2);
    expect(spur([])).toEqual([]);
  });
});

describe('the rows', () => {
  const titel = [
    { id: 'a', name: 'Eins', symbol: 'AAA.SW', gruppe: 'g1', answer: { points: P } },
    { id: 'b', name: 'Zwei', symbol: 'BBB.SW', gruppe: 'g2', answer: null },
    { id: 'c', name: 'Drei', symbol: 'CCC.SW', gruppe: '', answer: undefined },
  ];
  it('start with gold and the SMI under «all», then every title', () => {
    expect(zeilen({ gold: P, smi: P, titel }).map((r) => r.id)).toEqual(['gold', 'smi', 'a', 'b', 'c']);
  });
  it('keep the suggested name of a title, so a row says «Silver» and not its symbol', () => {
    const r = zeilen({ titel: [{ id: 's', std: 'Silver|kurs', symbol: 'SI=F', gruppe: 'metalle', answer: undefined }] });
    expect(r[2].std).toBe('Silver|kurs');
  });
  it('show only the titles of a group under its chip', () => {
    expect(zeilen({ gold: P, smi: P, titel, gruppe: 'g2' }).map((r) => r.id)).toEqual(['b']);
  });
  it('tell a title whose prices did not come (null) from one still loading (undefined)', () => {
    const r = zeilen({ titel });
    expect(r.find((x) => x.id === 'b').geladen).toBe(true);
    expect(r.find((x) => x.id === 'c').geladen).toBe(false);
    expect(r.find((x) => x.id === 'a').reihe).toBe('y:AAA.SW');
  });
});
