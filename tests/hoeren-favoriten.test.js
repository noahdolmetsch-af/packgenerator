// Bereich: Kochen und Alltag
// «Hören» › Favoriten (Noah 20.12.2026 «zudem müssen wir einen Ort schaffen, an dem die Favoriten landen»): Stern bei Übungen, Zählen, Adresse für Videos.
import { describe, it, expect } from 'vitest';
import { exfavsOf, isExFav, withExFav, favCounts, watchHref, watchOf, EXFAVS_MAX } from '../src/lib/hoeren/favoriten.js';
import { stateOf } from '../src/lib/hoeren/hoeren.js';

describe('Favoriten: Uebungen mit Stern', () => {
  it('exfavsOf behaelt nur gueltige Kennungen, ohne Doppel', () => {
    expect(exfavsOf({ exfavs: ['box', 'box', '', 'x', '<b>', 'ruhig'] }).exfavs).toEqual(['box', 'ruhig']);
    expect(exfavsOf(null).exfavs).toEqual([]);
    expect(exfavsOf({ exfavs: Array.from({ length: 60 }, (_, i) => `u${i}`) }).exfavs).toHaveLength(EXFAVS_MAX);
  });
  it('withExFav setzt den Stern zuoberst und nimmt ihn wieder weg', () => {
    let st = stateOf({ exfavs: ['ruhig'] });
    st = withExFav(st, 'box', true);
    expect(st.exfavs).toEqual(['box', 'ruhig']);
    expect(isExFav(st, 'box')).toBe(true);
    st = withExFav(st, 'box', false);
    expect(st.exfavs).toEqual(['ruhig']);
    expect(withExFav(st, '<x>', true)).toBe(st);
  });
  it('der Stern bleibt im Zustand von Hoeren (also im Backup)', () => {
    expect(stateOf({ exfavs: ['box'] }).exfavs).toEqual(['box']);
  });
});

describe('Favoriten: zaehlen', () => {
  it('favCounts zaehlt jede Art und alle zusammen', () => {
    const st = stateOf({
      marks: { a: { s: 'saved', at: '2026-12-20', e: { id: 'a', title: 'Erfundene Folge', show: 'Erfundene Sendung' } }, b: { s: 'heard', at: '2026-12-19' } },
      favs: [{ id: '4001', name: 'Erfundene Sendung' }],
      books: [{ id: 'erfundene_bergfahrt_librivox', title: 'Die erfundene Bergfahrt', author: 'Erna Beispiel' }],
      stations: [{ id: 'srf3', name: 'SRF 3', url: 'https://stream.example.test/srf3' }],
      videos: [{ id: 'v-abc', title: 'Erfundenes Video', video: 'abcdefghijk' }],
      films: [{ id: 'erfunden_film_1', title: 'Erfundener Film' }],
      exfavs: ['box'],
    });
    expect(favCounts(st)).toEqual({ saved: 1, shows: 1, books: 1, stations: 1, videos: 1, films: 1, exercises: 1, bookmarks: 0, all: 7 });
    expect(favCounts(stateOf(null)).all).toBe(0);
  });
});

describe('Favoriten: Video oeffnen', () => {
  it('watchHref und watchOf passen zusammen', () => {
    expect(watchHref('v-abc')).toBe('#/hoeren?tab=videos&watch=v-abc');
    expect(watchOf(watchHref('v-abc'))).toBe('v-abc');
    expect(watchOf('#/hoeren?tab=videos')).toBe('');
    expect(watchOf('#/hoeren?tab=videos&watch=<x>')).toBe('');
  });
});
