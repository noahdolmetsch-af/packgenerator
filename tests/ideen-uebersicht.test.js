// Bereich: Neuland, Träume und Abenteuer
// «Vereinfachen» 5 Stufe 1: the overview Träume, Wunschliste, Ideen only reads; fictional data.
import { describe, it, expect } from 'vitest';
import { overview, SHOWN, ideenHref, wordOf, WORD_KEYS } from '../src/lib/ideen/uebersicht.js';

const dreams = { dreams: [{ id: 'a', title: 'Test Gotthard', kind: 'alps' }, { id: 'b', title: 'Test Grimsel', kind: 'alps', tripId: 't1' }] };
const compass = { boxes: [{ key: 'dreams', name: 'Dreams|compass' }, { key: 'ideas', name: 'Ideas|compass' }], entries: [{ id: 'e1', box: 'dreams', text: 'Test Lofoten' }, { id: 'e2', box: 'ideas', text: 'Test Nachtfahrt' }] };
const lists = [{ id: 'ideas', name: 'My ideas', items: [{ id: 'i1', text: 'Test Picknick', done: null }, { id: 'i2', text: 'Test erledigt', done: '2026-11-01' }] }];
const longings = [{ id: 'l1', text: 'Meer riechen', data: { dest: 'Test Sardinien' } }, { id: 'l2', text: '' }];
const items = [{ id: 'g1', name: 'Test Lenkertasche', ownership: 'wishlist' }, { id: 'g2', name: 'Test Pumpe', ownership: 'owned' }, { id: 'g3', name: 'Test Kette', ownership: 'to-buy' }];

describe('Träume, Wunschliste, Ideen: Übersicht', () => {
  const o = overview({ dreams, compass, lists, longings, items });
  it('Träume: Abenteuer-Träume ohne Tour, Kompass-Box und Reisewünsche, je mit Herkunft und Weg', () => {
    expect(o.dreams.rows.map((r) => [r.text, r.from, r.href])).toEqual([
      ['Test Gotthard', 'Adventure', '#/trips/dreams'],
      ['Test Lofoten', 'My compass', '#/me/compass'],
      ['Test Sardinien', 'Travel wishes', '#/me/frei/reise'],
    ]);
    expect(o.dreams.n).toBe(3);
  });
  it('Wunschliste: nur Wunschliste und zu kaufen', () => {
    expect(o.wishes.rows.map((r) => r.text)).toEqual(['Test Lenkertasche', 'Test Kette']);
  });
  it('Ideen: Kompass-Box und offene Punkte von Meine Ideen', () => {
    expect(o.ideas.rows.map((r) => [r.text, r.from])).toEqual([['Test Nachtfahrt', 'My compass'], ['Test Picknick', 'My ideas']]);
  });
  it('leere oder kaputte Daten geben leere Listen, nichts bricht', () => {
    for (const x of [overview(), overview({ dreams: 5, compass: 'x', lists: null, longings: [], items: [] })]) {
      expect(x.dreams.n + x.wishes.n + x.ideas.n).toBe(0);
    }
  });
  it('jedes Wort nennt seine Orte', () => {
    expect(o.dreams.homes.map((h) => h.href)).toEqual(['#/trips/dreams', '#/me/compass', '#/me/frei/reise']);
    expect(SHOWN).toBeGreaterThan(2);
  });
  it('Vorschlag 3: ein Wort in der Adresse filtert die eine Liste, ein unbekanntes zeigt alles', () => {
    expect(WORD_KEYS).toEqual(['dreams', 'wishes', 'ideas']);
    expect(ideenHref('dreams')).toBe('#/me/ideen?zeige=dreams');
    expect(ideenHref('x')).toBe('#/me/ideen');
    expect(wordOf('#/me/ideen?zeige=wishes')).toBe('wishes');
    expect(wordOf('#/me/ideen?zeige=x')).toBe('');
    expect(wordOf('#/me/ideen')).toBe('');
  });
});
