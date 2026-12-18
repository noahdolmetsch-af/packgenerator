// Bereich: Touren
// «Gespeicherte Suchen» der Tourenvorschläge (Noah «fortfahren» 18.12.2026): the stored row keeps every field it does not touch, a bad row
// reads as «no searches», a name is used once (case does not count), every write returns a new value.
import { describe, it, expect } from 'vitest';
import { searchesOf, withSearch, withRenamed, withoutSearch, withReplaced, nameFree, activeSearch, NAME_MAX, MAX_SEARCHES } from '../src/lib/vorschlaege/suchen.js';

const flt = { regions: ['zh'], maxHours: 3, stand: 'none', mass: {} };

describe('reading', () => {
  it('nothing or garbage reads as no searches', () => {
    expect(searchesOf(null)).toEqual([]);
    expect(searchesOf({ searches: 'x' })).toEqual([]);
    expect(searchesOf({ searches: [null, { id: 1, name: 'a', flt: {} }, { id: 'a', name: '', flt: {} }, { id: 'b', name: 'x' }] })).toEqual([]);
  });
  it('the first of a name stays, a missing order is the default one', () => {
    const v = { searches: [{ id: 'a', name: 'Sunday', flt: { x: 1 } }, { id: 'b', name: 'sunday', flt: {} }] };
    expect(searchesOf(v)).toEqual([{ id: 'a', name: 'Sunday', flt: { x: 1 }, sort: 'default' }]);
  });
});

describe('writing', () => {
  it('keeps a search at the end and a copy of the filters (not the object itself)', () => {
    const a = withSearch(null, { id: 'a', name: '  Sunday  tour ', flt, sort: 'km' });
    expect(searchesOf(a)).toEqual([{ id: 'a', name: 'Sunday tour', flt, sort: 'km' }]);
    expect(searchesOf(a)[0].flt).not.toBe(flt);
    const b = withSearch(a, { id: 'b', name: 'Short', flt });
    expect(searchesOf(b).map((s) => s.name)).toEqual(['Sunday tour', 'Short']);
  });
  it('a name that exists or is empty changes nothing', () => {
    const a = withSearch(null, { id: 'a', name: 'Sunday', flt });
    expect(searchesOf(withSearch(a, { id: 'b', name: 'SUNDAY', flt }))).toHaveLength(1);
    expect(searchesOf(withSearch(a, { id: 'b', name: '   ', flt }))).toHaveLength(1);
    expect(nameFree(a, 'Sunday')).toBe(false);
    expect(nameFree(a, 'Sunday', 'a')).toBe(true);
    expect(nameFree(a, 'Other')).toBe(true);
  });
  it('a long name is cut, the list has an end', () => {
    const a = withSearch(null, { id: 'a', name: 'x'.repeat(100), flt });
    expect(searchesOf(a)[0].name).toHaveLength(NAME_MAX);
    let v = null;
    for (let i = 0; i < MAX_SEARCHES + 5; i++) v = withSearch(v, { id: `s${i}`, name: `n${i}`, flt });
    expect(searchesOf(v)).toHaveLength(MAX_SEARCHES);
  });
  it('rename, replace and delete touch only that search', () => {
    let v = withSearch(withSearch(null, { id: 'a', name: 'One', flt }), { id: 'b', name: 'Two', flt });
    v = withRenamed(v, 'a', 'Uno');
    expect(searchesOf(v).map((s) => s.name)).toEqual(['Uno', 'Two']);
    expect(searchesOf(withRenamed(v, 'a', 'two')).map((s) => s.name)).toEqual(['Uno', 'Two']); // the name is taken
    v = withReplaced(v, 'b', { regions: [] }, 'hours');
    expect(searchesOf(v)[1]).toEqual({ id: 'b', name: 'Two', flt: { regions: [] }, sort: 'hours' });
    expect(searchesOf(v)[0].flt).toEqual(flt);
    expect(searchesOf(withoutSearch(v, 'a')).map((s) => s.id)).toEqual(['b']);
  });
  it('fields of the row that are not touched survive', () => {
    const v = { searches: [], later: { x: 1 } };
    expect(withSearch(v, { id: 'a', name: 'A', flt }).later).toEqual({ x: 1 });
    expect(withoutSearch(v, 'a').later).toEqual({ x: 1 });
  });
});

describe('the search that is on the page', () => {
  const norm = (f) => ({ regions: f?.regions ?? [], stand: f?.stand ?? null });
  const v = withSearch(null, { id: 'a', name: 'A', flt: { regions: ['zh'], stand: 'none', extra: 1 }, sort: 'km' });
  it('is found by the filters (as the page reads them) and the order', () => {
    expect(activeSearch(v, { regions: ['zh'], stand: 'none' }, 'km', norm)).toBe('a');
    expect(activeSearch(v, { regions: ['zh'], stand: 'none' }, 'default', norm)).toBeNull();
    expect(activeSearch(v, { regions: [], stand: 'none' }, 'km', norm)).toBeNull();
  });
});
