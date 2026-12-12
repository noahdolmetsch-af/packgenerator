// Bereich: Touren
import { describe, it, expect } from 'vitest';
import { MINE_KEY, NOTE_MAX, meineOf, rate, ratingOf, ratedAmong } from '../src/lib/orte/meine.js';

const hut = { id: 'n1', name: 'Berghaus Alpenblick', kind: 'hut' };

describe('Meine Einkehr-Orte', () => {
  it('der Schlüssel und das Lesen: nur heile Einträge', () => {
    expect(MINE_KEY).toBe('meine-einkehr');
    expect(meineOf(null)).toEqual({});
    expect(meineOf({ places: 'x' })).toEqual({});
    const v = meineOf({ places: { a: { name: 'A', thumb: 'up', note: 'Rösti', at: '2026-12-01', kind: 'hut' }, b: { thumb: 'sideways', note: '  ' }, c: null, d: { thumb: 'down' } } });
    expect(Object.keys(v)).toEqual(['a', 'd']);
    expect(v.a).toEqual({ name: 'A', kind: 'hut', thumb: 'up', note: 'Rösti', at: '2026-12-01' });
  });
  it('bewerten: Daumen setzen, wieder wegnehmen, Notiz, leere Einträge fallen weg', () => {
    let v = rate(null, hut, { thumb: 'up' }, '2026-12-11');
    expect(ratingOf(v, 'n1')).toMatchObject({ thumb: 'up', name: 'Berghaus Alpenblick', kind: 'hut', at: '2026-12-11' });
    v = rate(v, hut, { note: 'Rösti top, Kasse nur bar' });
    expect(ratingOf(v, 'n1')).toMatchObject({ thumb: 'up', note: 'Rösti top, Kasse nur bar' });
    v = rate(v, hut, { thumb: 'down' });
    expect(ratingOf(v, 'n1').thumb).toBe('down');
    v = rate(v, hut, { thumb: 'down' }); // the same thumb again takes it back
    expect(ratingOf(v, 'n1')).toMatchObject({ thumb: null, note: 'Rösti top, Kasse nur bar' });
    v = rate(v, hut, { note: '' });
    expect(ratingOf(v, 'n1')).toBe(null);
    expect(v).toEqual({ places: {} });
  });
  it('die Notiz ist auf eine Zeile begrenzt, die Nummer darf eine Zahl sein', () => {
    const v = rate(null, { id: 42, name: 'X', kind: 'cafe' }, { thumb: 'up', note: 'a'.repeat(500) });
    expect(ratingOf(v, 42).note.length).toBe(NOTE_MAX);
  });
  it('die bewerteten Orte unter den Stopps einer Tour', () => {
    const v = rate(null, hut, { thumb: 'up' });
    const stops = [{ id: 'n0' }, { id: 'n1' }, { id: 'n2' }];
    expect(ratedAmong(v, stops).map((s) => s.id)).toEqual(['n1']);
    expect(ratedAmong(null, stops)).toEqual([]);
  });
});
