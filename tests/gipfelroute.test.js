// Bereich: Gipfelbuch und Rückblick
// «Offene Orte auf der geplanten Route» (Noah «alles umsetzen» 01.01.2027, Idee a): the places of a collection that a planned route
// passes and that are not in the summit book yet. Fictional names and lines.
import { describe, it, expect } from 'vitest';
import { buildCatalog } from '../src/lib/gipfelkatalog.js';
import { emptyBook, addPlace } from '../src/lib/gipfelbuch.js';
import { routeGaps } from '../src/lib/gipfelroute.js';

const passes = [
  ['Testpass', 46.5, 8.4, 2300, 'VS'],
  ['Zweitpass', 46.52, 8.45, 2100, 'BE'],
  ['Kleinpass', 46.54, 8.5, 1500, 'BE'],
  ['Fernpass', 47.5, 9.4, 2400, 'GR'],
];
const cat = buildCatalog({ peaks: [], passes, summits: [], haus: [] });
// a route that goes over Testpass, Zweitpass and Kleinpass, far from Fernpass
const line = [[46.4, 8.3], [46.5, 8.4], [46.52, 8.45], [46.54, 8.5], [46.6, 8.6]];

describe('open places on a planned route', () => {
  it('names the places of a collection the route passes and the book does not have, highest first', () => {
    const r = routeGaps(line, cat, emptyBook());
    expect(r.gaps.map((g) => g.it.name)).toEqual(['Testpass', 'Zweitpass']); // Kleinpass is in no collection, Fernpass is far
    expect(r.kind).toBe('pass');
    expect(r.coll).toBe('paesse2000');
  });

  it('leaves out what the book has, by name or by a visit nearby', () => {
    let b = emptyBook();
    b = addPlace(b, { name: 'Testpass', sport: 'bike', ele: 2300, lat: 46.5, lon: 8.4 }, { day: '2026-07-01', ref: 'hand' });
    expect(routeGaps(line, cat, b).gaps.map((g) => g.it.name)).toEqual(['Zweitpass']);
    b = addPlace(b, { name: 'Zweitpass', sport: 'bike', ele: 2100, lat: 46.52, lon: 8.45 }, { day: '2026-07-02', ref: 'hand' });
    expect(routeGaps(line, cat, b)).toBeNull();
  });

  it('does not count a pass the line only comes close to, and does not name a hidden collection', () => {
    const near = [[46.45, 8.42], [46.56, 8.42]]; // about 1.5 km from Testpass and 2 km from Zweitpass
    expect(routeGaps(near, cat, emptyBook())).toBeNull();
    expect(routeGaps(line, cat, emptyBook(), ['paesse2000'])).toBeNull();
  });

  it('gives nothing for a line without two points', () => {
    expect(routeGaps([[46.5, 8.4]], cat, emptyBook())).toBeNull();
    expect(routeGaps([], cat, emptyBook())).toBeNull();
  });
});
