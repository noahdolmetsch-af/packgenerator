// Bereich: Velos und Pflege
// Werkstatt-Seite (Noah «1a 2a 3a 4a 5a» 01.01.2027): doppelte Besuche erkennen, gleiche Arbeit am Material zusammenfassen,
// ein ausgemustertes Velo macht keinen Auftrag. Nur erfundene Daten.
import { describe, it, expect } from 'vitest';
import { twinOf, richness } from '../src/lib/werkstatt/doppelt.js';
import { gearGroups } from '../src/lib/care/gearwork.js';
import { shopOrders } from '../src/lib/care/orders.js';

const v = (id, date, extra = {}) => ({ id, bikeId: 'b1', date, shop: 'test_data_gtp_ Werkstatt', totalChf: 489, parts: [], photos: [], ...extra });

describe('twinOf: sieht aus wie doppelt', () => {
  const full = v('a', '2026-10-09', { invoice: 'R-1', parts: [{ part: 'chain', chf: 489 }], photos: ['x'] });
  const bare = v('b', '2026-10-13');
  it('der leere Besuch ist der zweifelhafte, der volle nicht', () => {
    expect(twinOf([full, bare], bare)?.id).toBe('a');
    expect(twinOf([full, bare], full)).toBeNull();
  });
  it('anderes Velo, anderer Betrag oder mehr als 7 Tage: kein Doppel', () => {
    expect(twinOf([full, { ...bare, bikeId: 'b2' }], { ...bare, bikeId: 'b2' })).toBeNull();
    expect(twinOf([full, { ...bare, totalChf: 490 }], { ...bare, totalChf: 490 })).toBeNull();
    expect(twinOf([full, { ...bare, date: '2026-10-17' }], { ...bare, date: '2026-10-17' })).toBeNull();
    expect(twinOf([full, { ...bare, date: '2026-10-16' }], { ...bare, date: '2026-10-16' })?.id).toBe('a');
  });
  it('zwei verschiedene Rechnungsnummern sind zwei Besuche', () => {
    const other = v('c', '2026-10-10', { invoice: 'R-2', photos: ['y'] });
    expect(twinOf([full, other], other)).toBeNull();
  });
  it('«Ist richtig» (notDouble) und Besuche ohne Betrag melden nichts', () => {
    expect(twinOf([full, { ...bare, notDouble: true }], { ...bare, notDouble: true })).toBeNull();
    expect(twinOf([v('x', '2026-10-09', { totalChf: undefined }), v('y', '2026-10-10', { totalChf: undefined })], v('y', '2026-10-10', { totalChf: undefined }))).toBeNull();
  });
  it('gleich viel drin: der spätere ist der zweifelhafte', () => {
    const p = v('p', '2026-10-09');
    const q = v('q', '2026-10-11');
    expect(richness(p)).toBe(richness(q));
    expect(twinOf([p, q], q)?.id).toBe('p');
    expect(twinOf([p, q], p)).toBeNull();
  });
  it('die Summe der Arbeiten zählt als Betrag, wenn kein Total da ist', () => {
    const a = v('a', '2026-10-09', { totalChf: undefined, parts: [{ part: 'chain', chf: 100 }, { part: 'tyre', chf: 50.5 }], photos: ['x'] });
    const b = v('b', '2026-10-10', { totalChf: 150.5 });
    expect(twinOf([a, b], b)?.id).toBe('a');
  });
});

describe('gearGroups: die gleiche Arbeit ist eine Zeile', () => {
  const rows = [
    { id: '11', task: 'Adjust cleats: right more outwards', subject: 'Adidas shoes' },
    { id: '127', task: 'Cleat linker Schuh', subject: 'Canyon Lux', bikeId: 'c' },
    { id: '128', task: 'Cleat rechter Schuh', subject: 'Canyon Lux', bikeId: 'c' },
    { id: '200', task: 'Schuhe putzen' },
    { id: '201', task: 'Radschuhe neu besohlen' },
  ];
  it('Cleats in eine Gruppe, Schuhe in eine zweite', () => {
    const g = gearGroups(rows);
    expect(g.map((x) => [x.kind, x.rows.map((r) => r.id)])).toEqual([['cleat', ['11', '127', '128']], ['shoe', ['200', '201']]]);
  });
  it('eine Arbeit ohne Cleat und Schuh im Text bleibt allein', () => {
    const g = gearGroups([{ id: '1', task: 'Gel-Unterlagen tauschen', subject: 'Helm' }]);
    expect(g).toHaveLength(1);
    expect(g[0].kind).toBeNull();
  });
});

describe('shopOrders: ausgemustertes Velo', () => {
  const bike = (id, extra = {}) => ({ id, name: id, parts: [], ...extra });
  const tasks = [{ id: 't1', area: 'Bike', bikeId: 'old', subject: 'old', task: 'Dichtmilch', status: 'open', fix: 'shop', category: 'Repair', source: 'Problem', logDate: '2026-10-01', priority: 'medium' }];
  it('macht keinen Auftrag, das aktive Velo mit derselben Arbeit schon', () => {
    const on = shopOrders([bike('old')], [], tasks, [], '2027-01-01');
    const off = shopOrders([bike('old', { retired: { at: '2026-11-02', reason: 'broken' }, archived: true })], [], tasks, [], '2027-01-01');
    expect(off).toEqual([]);
    expect(on.map((c) => c.bike.id)).toEqual(['old']);
  });
});
