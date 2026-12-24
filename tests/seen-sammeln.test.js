// Bereich: Neuland, Träume und Abenteuer
// «Seen» Schritt 4 (Noah «5a und c» 23.12.2026): huts, lookout towers, suspension bridges and waterfalls on the way of a tour suggestion and the
// filter «With a new sight». Made-up tours and places; no network.
import { describe, it, expect } from 'vitest';
import { sammelParts, sammelSnapRead, sammelRowOn, SAMMEL_IDS } from '../src/lib/neuland/seen.js';
import { sightList, reachedSights, spotIndex, freshSpots, neuOk, NEU_MODES, SIGHT_KINDS, spotList, reachedOf } from '../src/lib/vorschlaege/neuland.js';

const TOUR = { id: 't1', line: [[47.0, 8.0], [47.0, 8.05], [47.0, 8.1], [47.0, 8.15], [47.0, 8.2]] };
const pt = (id, lat, lon, extra = {}) => ({ id, name: id, kind: 'point', lat, lon, ...extra });
const seen = (ids) => new Map(ids.map((id) => [id, { day: '2026-01-01', by: 'auto' }]));
const COLS = [
  { id: 'huts', items: [pt('hut-on', 47.002, 8.05, { alt: 1900 }), pt('hut-far', 47.2, 8.05)], visited: seen([]) },
  { id: 'towers', items: [pt('o-n1', 47.0, 8.1)], visited: seen(['o-n1']) },
  { id: 'bridges', items: [pt('o-w2', 47.001, 8.15)], visited: seen([]) },
  { id: 'waterfalls', items: [pt('o-n3', 47.0, 8.19)], visited: seen([]) },
  { id: 'passes', items: [pt('pass-a', 47.0, 8.02)], visited: seen([]) },
];

describe('sightList', () => {
  it('lists huts, towers, bridges and waterfalls with their kind, and leaves passes and peaks to spotList', () => {
    const list = sightList(COLS);
    expect(list.map((s) => s.kind).sort()).toEqual(['bridge', 'hut', 'hut', 'tower', 'waterfall']);
    expect(list.find((s) => s.id === 'hut-on')).toMatchObject({ kind: 'hut', alt: 1900 });
    expect(list.some((s) => s.id === 'pass-a')).toBe(false);
    expect(spotList(COLS).map((s) => s.id)).toEqual(['pass-a']);
    expect(Object.keys(SIGHT_KINDS)).toEqual(['huts', 'towers', 'bridges', 'waterfalls']);
  });
  it('skips places without a position and is empty without the collections', () => {
    expect(sightList([{ id: 'huts', items: [{ id: 'x', name: 'x' }] }])).toEqual([]);
    expect(sightList([])).toEqual([]);
  });
});

describe('on the way', () => {
  const index = spotIndex([TOUR], sightList(COLS));
  const reached = reachedSights(COLS);
  it('finds the places within 500 m of the line, in the order of the tour', () => {
    expect(index.get('t1').map((s) => s.id)).toEqual(['hut-on', 'o-n1', 'o-w2', 'o-n3']);
  });
  it('names the ones you have not reached as new', () => {
    expect(reached.has('o-n1')).toBe(true);
    expect(freshSpots(index.get('t1'), reached).map((s) => s.id)).toEqual(['hut-on', 'o-w2', 'o-n3']);
  });
  it('the passes you reached are not counted here', () => {
    expect(reachedSights([{ id: 'passes', visited: seen(['pass-a']) }]).size).toBe(0);
    expect(reachedOf([{ id: 'passes', visited: seen(['pass-a']) }]).has('pass-a')).toBe(true);
  });
});

describe('the filter «With a new sight»', () => {
  it('is one of the modes and keeps a tour only with a new sight', () => {
    expect(NEU_MODES).toContain('sights');
    expect(neuOk('sights', { freshSights: [{ id: 'a' }] })).toBe(true);
    expect(neuOk('sights', { freshSights: [] })).toBe(false);
    expect(neuOk('sights', {})).toBe(false);
  });
});

describe('the quiet line on Heute (Noah «Ja» 24.12.2026)', () => {
  const result = { collections: [
    { id: 'passes', items: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], visited: new Map([['a', {}]]) },
    { id: 'huts', items: [], visited: new Map() },
    { id: 'waterfalls', items: [{ id: 'w' }], visited: new Map() },
    { id: 'lakes', items: [{ id: 'l' }], visited: new Map() },
  ] };
  it('counts the five collections that hold places and leaves the rest out', () => {
    expect(sammelParts(result)).toEqual([{ id: 'passes', total: 3, been: 1 }, { id: 'waterfalls', total: 1, been: 0 }]);
    expect(sammelParts({})).toEqual([]);
  });
  it('reads the kept count and ignores what is wrong', () => {
    expect(sammelSnapRead({ parts: [{ id: 'passes', total: 3, been: 1 }, { id: 'lakes', total: 5, been: 1 }, { id: 'huts', total: 0, been: 0 }], at: '2026-12-24' })).toEqual({ parts: [{ id: 'passes', total: 3, been: 1 }], at: '2026-12-24' });
    expect(sammelSnapRead(null)).toBeNull();
    expect(sammelSnapRead({ parts: [] })).toBeNull();
  });
  it('the line is on unless it was hidden', () => {
    expect(sammelRowOn(null)).toBe(true);
    expect(sammelRowOn({ on: false })).toBe(false);
    expect(SAMMEL_IDS).toEqual(['passes', 'huts', 'towers', 'bridges', 'waterfalls']);
  });
});
