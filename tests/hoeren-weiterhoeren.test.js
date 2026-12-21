// Bereich: Kochen und Alltag
// «Hören»: weiterhören, wo ich war (Noah 20.12.2026 «nach einem Update genau dort weiterhören, wo ich zuletzt war»).
// Prüft: was vom Gespielten auf dem Gerät bleibt (lastFrom), was nach einem neuen Start zurückkommt (lastOf), und dass der Player das Neuladen hält.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { lastFrom, lastOf, lastPos, LAST_KEY, LAST_FLOAT_HOURS, POS_KEEP_DAYS } from '../src/lib/hoeren/player.js';

const NOW = Date.UTC(2026, 11, 20, 12);
const ep = { id: '9001', title: 'Erfundene Folge', show: 'Erfundene Sendung', audio: 'https://audio.example.test/9001.mp3', link: 'https://example.test/9001', text: 'lang', after: { id: 'x' } };
const ch = { id: 'book-erfunden-2', title: 'Zweites Kapitel', show: 'Erna Beispiel', audio: 'https://archive.example.test/2.mp3', book: 'erfunden', bookTitle: 'Die erfundene Bergfahrt', author: 'Erna Beispiel', chapter: 2, chapters: 3, after: { id: 'book-erfunden-3' } };

describe('Weiterhoeren: was bleibt', () => {
  it('lastFrom behaelt nur, was der Player braucht, ohne Kette', () => {
    const v = lastFrom(ep, NOW);
    expect(v.t).toBeUndefined();
    expect(v.at).toBe(NOW);
    expect(v.e).toEqual({ id: '9001', title: 'Erfundene Folge', show: 'Erfundene Sendung', audio: ep.audio, link: ep.link });
    expect(v.e.after).toBeUndefined();
    expect(LAST_KEY).toBe('hoeren.last');
  });
  it('ein Kapitel behaelt Buch, Kapitel und Zahl der Kapitel', () => {
    const v = lastFrom(ch, NOW).e;
    expect(v).toMatchObject({ book: 'erfunden', bookTitle: 'Die erfundene Bergfahrt', author: 'Erna Beispiel', chapter: 2, chapters: 3 });
    expect(v.after).toBeUndefined();
  });
  it('Radio bleibt als Sender, ohne Adresse nichts', () => {
    expect(lastFrom({ id: 'radio-srf3', title: 'SRF 3', audio: 'https://stream.example.test/srf3', live: true }, NOW).e.live).toBe(true);
    expect(lastFrom({ id: 'x', title: 'Ohne', audio: '' }, NOW)).toBeNull();
    expect(lastFrom({ id: 'x', title: 'Ohne', audio: 'http://unsicher.example.test/a.mp3' }, NOW)).toBeNull();
    expect(lastFrom(null, NOW)).toBeNull();
  });
});

describe('Weiterhoeren: die Stelle kommt mit', () => {
  it('lastFrom behaelt die Stelle sofort mit, ein Sender nie', () => {
    const v = lastFrom(ch, NOW, 754.6, 1800.2);
    expect([v.t, v.d]).toEqual([755, 1800]);
    expect(lastPos(v)).toEqual({ t: 755, d: 1800 });
    expect(lastPos(lastFrom(ch, NOW))).toBeNull();
    expect(lastFrom({ id: 'radio-a', title: 'A', audio: 'https://s.example.test/a', live: true }, NOW, 300, 0).t).toBeUndefined();
  });
});

describe('Weiterhoeren: was zurueckkommt', () => {
  it('lastOf gibt das Gespielte zurueck, auf Hoeren auch nach Tagen', () => {
    const raw = lastFrom(ch, NOW - 5 * 86400e3);
    expect(lastOf(raw, NOW)).toMatchObject({ id: 'book-erfunden-2', chapter: 2, chapters: 3 });
  });
  it('die kleine Leiste nur in den letzten Stunden', () => {
    const fresh = lastFrom(ep, NOW - 3 * 3600e3);
    const old = lastFrom(ep, NOW - (LAST_FLOAT_HOURS + 1) * 3600e3);
    expect(lastOf(fresh, NOW, LAST_FLOAT_HOURS)?.id).toBe('9001');
    expect(lastOf(old, NOW, LAST_FLOAT_HOURS)).toBeNull();
    expect(lastOf(lastFrom(ep, NOW - (POS_KEEP_DAYS + 1) * 86400e3), NOW)).toBeNull();
  });
  it('Kaputtes kommt nicht zurueck, Kapitelzahlen werden Zahlen', () => {
    expect(lastOf(null, NOW)).toBeNull();
    expect(lastOf({ e: { id: 9, title: 'x', audio: 'https://a.example.test/a' }, at: NOW }, NOW)).toBeNull();
    expect(lastOf({ e: { id: 'a', title: '', audio: 'https://a.example.test/a' }, at: NOW }, NOW)).toBeNull();
    expect(lastOf({ e: { id: 'a', title: 'A', audio: 'javascript:alert(1)' }, at: NOW }, NOW)).toBeNull();
    expect(lastOf({ e: { id: 'a', title: 'A', audio: 'https://a.example.test/a' } }, NOW)).toBeNull();
    expect(lastOf({ e: { id: 'b', title: 'B', audio: 'https://a.example.test/b', book: 'z', chapter: '4', chapters: undefined }, at: NOW }, NOW)).toMatchObject({ chapter: 4, chapters: 4 });
  });
});

describe('Weiterhoeren: kein Neuladen mitten im Hoeren', () => {
  // with the screen off the app counts as «in the background», where a new version loads the page anew (swupdate.js);
  // while something plays the player holds that (holdreload.js), like a recorded ride
  const src = readFileSync(new URL('../src/lib/hoeren/player.svelte.js', import.meta.url), 'utf8');
  it('der Player haelt das Neuladen, solange etwas laeuft', () => {
    expect(src).toMatch(/import \{ hold \} from '\.\.\/holdreload\.js'/);
    expect(src).toMatch(/addEventListener\('play', \(\) => \{[^}]*holdOn\(\)/);
    expect(src).toMatch(/addEventListener\('pause', \(\) => \{[^}]*holdOff\(\)/);
    expect(src).toMatch(/export function stop[\s\S]*?holdOff\(\)/);
  });
});
