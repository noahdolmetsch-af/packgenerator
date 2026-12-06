// «Kursblick» Kostenanalyse für deine Bank (Noah 30.11.2026): the fee table the person types, fictional numbers
// Bereich: Kurse und Bezahlen
import { describe, it, expect } from 'vitest';
import { liesGebuehren, pruefeStufe, mitStufe, ohneStufe, gebuehrFuer, beispiele, kostenJahr } from '../src/lib/kurse/kosten.js';

const TABELLE = { stufen: [{ bis: 2000, fix: 9, prozent: 0 }, { bis: 10000, fix: 9, prozent: 0 }, { bis: null, fix: 19, prozent: 0.05 }] };

describe('the table as saved', () => {
  it('is empty without anything and drops broken steps', () => {
    expect(liesGebuehren(undefined)).toEqual({ stufen: [] });
    expect(liesGebuehren({ stufen: [{ bis: -1, fix: 5 }, { bis: 100, fix: 'x' }, null, { bis: 100, fix: 5 }] })).toEqual({ stufen: [{ bis: 100, fix: 5, prozent: 0 }] });
  });
  it('puts the steps in order and keeps the open one last', () => {
    const r = liesGebuehren({ stufen: [{ bis: null, fix: 19, prozent: 0 }, { bis: 10000, fix: 9, prozent: 0 }, { bis: 2000, fix: 5, prozent: 0 }] });
    expect(r.stufen.map((x) => x.bis)).toEqual([2000, 10000, null]);
  });
  it('keeps the first of two steps with the same limit', () => {
    const r = liesGebuehren({ stufen: [{ bis: 100, fix: 1, prozent: 0 }, { bis: 100, fix: 2, prozent: 0 }] });
    expect(r.stufen).toEqual([{ bis: 100, fix: 1, prozent: 0 }]);
  });
});

describe('typing a step', () => {
  it('takes numbers with a comma or an apostrophe, an empty limit means «above all»', () => {
    expect(pruefeStufe({ bis: "2'000", fix: '9,5', prozent: '0,05' })).toEqual({ stufe: { bis: 2000, fix: 9.5, prozent: 0.05 } });
    expect(pruefeStufe({ bis: '', fix: '19', prozent: '' })).toEqual({ stufe: { bis: null, fix: 19, prozent: 0 } });
  });
  it('says which field is wrong', () => {
    expect(pruefeStufe({ bis: 'abc', fix: '9' })).toEqual({ error: 'bis' });
    expect(pruefeStufe({ bis: '0', fix: '9' })).toEqual({ error: 'bis' });
    expect(pruefeStufe({ bis: '100', fix: '-1' })).toEqual({ error: 'fix' });
    expect(pruefeStufe({ bis: '100', fix: 'x' })).toEqual({ error: 'fix' });
    expect(pruefeStufe({ bis: '100', fix: '1', prozent: '50' })).toEqual({ error: 'prozent' });
  });
  it('adds a step in its place, not twice, and removes one', () => {
    const r = mitStufe({ stufen: [] }, { bis: '5000', fix: '9' });
    expect(r.state.stufen).toEqual([{ bis: 5000, fix: 9, prozent: 0 }]);
    expect(mitStufe(r.state, { bis: '5000', fix: '1' })).toEqual({ error: 'dup' });
    expect(mitStufe(r.state, { bis: 'x', fix: '1' })).toEqual({ error: 'bis' });
    expect(ohneStufe(r.state, 5000)).toEqual({ stufen: [] });
    expect(ohneStufe(TABELLE, null).stufen).toHaveLength(2);
  });
});

describe('the fee of an order', () => {
  it('takes the first step that fits, the open step above all, plus the percent', () => {
    expect(gebuehrFuer(TABELLE, 1000)).toBe(9);
    expect(gebuehrFuer(TABELLE, 2000)).toBe(9);
    expect(gebuehrFuer(TABELLE, 20000)).toBe(29);
  });
  it('says nothing without a table, an amount, or a step that fits', () => {
    expect(gebuehrFuer({ stufen: [] }, 1000)).toBeNull();
    expect(gebuehrFuer(TABELLE, 0)).toBeNull();
    expect(gebuehrFuer({ stufen: [{ bis: 100, fix: 1, prozent: 0 }] }, 500)).toBeNull();
  });
  it('shows the share of the order for the example orders', () => {
    const b = beispiele(TABELLE);
    expect(b.map((x) => x.betrag)).toEqual([1000, 5000, 20000]);
    expect(b[0].anteil).toBeCloseTo(0.9, 6);
    expect(b[2].gebuehr).toBe(29);
    expect(beispiele({ stufen: [] })[0]).toEqual({ betrag: 1000, gebuehr: null, anteil: null });
  });
});

describe('the costs of a portfolio over the last twelve months', () => {
  const kauf = (tag, menge, preis, gebuehr) => ({ id: tag, art: 'kauf', titel: 'NESN.SW', tag, menge, preis, gebuehr });
  const depot = {
    eintraege: [
      kauf('2026-10-01', 10, 100, 9), // 1000, paid 9
      kauf('2026-06-01', 50, 100, 0), // 5000, no fee written down → the table says 9
      { id: 'd', art: 'dividende', titel: 'NESN.SW', tag: '2026-05-01', betrag: 40 },
      kauf('2025-01-01', 10, 100, 9), // older than a year: not counted
    ],
  };
  it('counts buys and sales of the last twelve months and the fees written down', () => {
    const r = kostenJahr(depot, { stufen: [] }, '2026-12-01');
    expect(r.anzahl).toBe(2);
    expect(r.volumen).toBe(6000);
    expect(r.bezahlt).toBe(9);
    expect(r.nachTabelle).toBeNull();
  });
  it('lets the table fill in the entries without a fee', () => {
    const r = kostenJahr(depot, TABELLE, '2026-12-01');
    expect(r.nachTabelle).toBe(18);
    expect(r.anteil).toBeCloseTo((18 / 6000) * 100, 6);
  });
  it('has nothing to say without orders in that time', () => {
    expect(kostenJahr({ eintraege: [] }, TABELLE, '2026-12-01')).toBeNull();
    expect(kostenJahr(undefined, TABELLE, '2026-12-01')).toBeNull();
  });
});
