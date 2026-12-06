// Bereich: Packen
import { describe, it, expect } from 'vitest';
import { fillOf, fillByBag } from '../src/lib/pack/auslastung.js';

const items = { a: { volumeL: 4 }, b: { volumeL: 5 }, c: { volumeL: null }, d: { volumeL: 0.75 } };
const zone = (key, cap, ids, slot = key) => ({ key, bag: cap == null ? null : { volumeL: cap, slot }, entries: ids.map((id) => ({ itemId: id, qty: 1 })) });

describe('Auslastung einer Tasche', () => {
  it('rechnet die Füllung aus den bekannten Litern', () => {
    expect(fillOf(zone('bar', 10, ['a']), items)).toMatchObject({ need: 4, cap: 10, pct: 40, level: 'ok', exact: true });
  });
  it('ab 80 % ist sie knapp, über der Grösse voll', () => {
    expect(fillOf(zone('bar', 10, ['a', 'b']), items)).toMatchObject({ pct: 90, level: 'tight' });
    expect(fillOf(zone('bar', 8, ['a', 'b']), items)).toMatchObject({ pct: 113, level: 'over' });
  });
  it('ein Teil ohne Liter zählt nichts und macht die Zahl zu «mindestens»', () => {
    expect(fillOf(zone('bar', 10, ['a', 'c']), items)).toMatchObject({ need: 4, known: 1, count: 2, exact: false });
  });
  it('ohne Liter an der Tasche oder an den Teilen: keine Zahl, nie geraten', () => {
    expect(fillOf(zone('bar', null, ['a']), items)).toBeNull();
    expect(fillOf(zone('bar', 10, ['c']), items)).toBeNull();
    expect(fillOf(zone('bar', 10, []), items)).toBeNull();
  });
  it('eine Trinkflaschen-Halterung darf ganz voll sein (Grenze 100 %)', () => {
    expect(fillOf(zone('cage1', 0.75, ['d'], 'cage1'), items)).toMatchObject({ pct: 100, level: 'ok' });
  });
  it('am Körper und am Rahmen (Mounted) gibt es keine Füllung', () => {
    expect(fillOf(zone('body', 10, ['a']), items)).toBeNull();
    expect(fillOf(zone('mounted', 10, ['a']), items)).toBeNull();
  });
  it('fillByBag nimmt nur Taschen mit einer Zahl', () => {
    const stats = { zones: [zone('bar', 10, ['a']), zone('seat', null, ['a']), zone('frame', 5, ['c'])] };
    expect(Object.keys(fillByBag(stats, items))).toEqual(['bar']);
  });
});
