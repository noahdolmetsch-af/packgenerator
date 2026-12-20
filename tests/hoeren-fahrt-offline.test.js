// Bereich: Kochen und Alltag
// «Hören»: «Für die Fahrt» (Hörliste füllt die Fahrzeit) und «Offline hören» (aufs Handy laden, Gehörtes nach 7 Tagen weg), Noah 20.12.2026 «1a … 2a».
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import DE from '../src/lib/i18n/de/index.js';
import { rideMinutes, fillRide, chained, DEFAULT_MIN, SLACK, MAX_ITEMS } from '../src/lib/hoeren/fahrt.js';
import { indexOf, dueOf, listOf, sizeOf, rangeOf, playable, OFFLINE_CACHE, SW_MESSAGE, KEEP_DAYS } from '../src/lib/hoeren/offline.js';

const ep = (id, min, more = {}) => ({ id, title: `Folge ${id}`, show: 'Erfundene Sendung', min, audio: `https://example.org/${id}.mp3`, ...more });
const ch = (n, sec) => ({ id: `book-b1-${n}`, title: `Kapitel ${n}`, show: 'Erfundenes Buch', sec, audio: `https://archive.org/download/b1/${n}.mp3`, book: 'b1', chapter: n, chapters: 9 });

describe('Fuer die Fahrt: riding time', () => {
  it('takes the hours of the tour, rounded to 5 minutes, else two hours', () => {
    expect(rideMinutes(2.4)).toBe(145);
    expect(rideMinutes(null)).toBe(DEFAULT_MIN);
    expect(rideMinutes(0)).toBe(DEFAULT_MIN);
    expect(rideMinutes(0.1)).toBe(15);
    expect(rideMinutes(40)).toBe(14 * 60);
  });
});

describe('Fuer die Fahrt: filling the time', () => {
  it('takes saved episodes first, then chapters, then the topic', () => {
    const r = fillRide({ target: 120, saved: [ep('s1', 40)], chapters: [ch(3, 1800), ch(4, 1800)], topic: [ep('t1', 30)] });
    expect(r.items.map((x) => x.id)).toEqual(['s1', 'book-b1-3', 'book-b1-4', 't1']);
    expect(r.total).toBe(130); // within the slack of 20 minutes
    expect(r.items[1].min).toBe(30);
  });
  it('skips an episode that passes the time too much, but takes a shorter one later', () => {
    const r = fillRide({ target: 60, saved: [ep('s1', 30), ep('long', 30 + 60 + SLACK)], topic: [ep('t1', 25)] });
    expect(r.items.map((x) => x.id)).toEqual(['s1', 't1']);
  });
  it('never skips a chapter in the middle of the story', () => {
    const r = fillRide({ target: 60, chapters: [ch(1, 1200), ch(2, 6000), ch(3, 600)] });
    expect(r.items.map((x) => x.id)).toEqual(['book-b1-1']);
  });
  it('leaves out heard ones, doubles and ones without sound', () => {
    const r = fillRide({ target: 300, saved: [ep('a', 20), ep('a', 20), ep('b', 20), { ...ep('c', 20), audio: '' }], heard: ['b'] });
    expect(r.items.map((x) => x.id)).toEqual(['a']);
  });
  it('stops at the most items', () => {
    const many = Array.from({ length: 40 }, (_, i) => ep(`e${i}`, 5));
    expect(fillRide({ target: 600, saved: many }).items.length).toBe(MAX_ITEMS);
  });
  it('chains the items for the player', () => {
    const list = chained(fillRide({ target: 120, saved: [ep('a', 30), ep('b', 30)] }).items);
    expect(list[0].after.id).toBe('b');
    expect(list[1].after).toBe(null);
  });
});

describe('Offline hoeren: index', () => {
  it('cleans the index and keeps the chosen days', () => {
    const raw = { keepDays: 30, items: { 'https://x.org/a.mp3': { url: 'https://x.org/a.mp3', id: 'a', title: 'A', bytes: 5e6, heard: '2026-12-01' }, 'http://x.org/b.mp3': { url: 'http://x.org/b.mp3' }, 'https://x.org/c.mp3': { url: 'https://x.org/other.mp3' } } };
    const ix = indexOf(raw);
    expect(Object.keys(ix.items)).toEqual(['https://x.org/a.mp3']);
    expect(ix.keepDays).toBe(30);
    expect(indexOf({ keepDays: 3 }).keepDays).toBe(KEEP_DAYS);
    expect(indexOf(null)).toEqual({ items: {}, keepDays: KEEP_DAYS });
  });
  it('keeps the book of a chapter, so it plays on as a chapter', () => {
    const u = 'https://archive.org/download/b1/3.mp3';
    const ix = indexOf({ items: { [u]: { url: u, id: 'book-b1-3', kind: 'chap', book: 'b1', bookTitle: 'Buch', chapter: 3, chapters: 9 } } });
    const p = playable(ix.items[u]);
    expect(p).toMatchObject({ id: 'book-b1-3', audio: u, book: 'b1', chapter: 3, chapters: 9, after: null });
    expect(playable(indexOf({ items: { 'https://x.org/a.mp3': { url: 'https://x.org/a.mp3', id: 'a' } } }).items['https://x.org/a.mp3']).book).toBeUndefined();
  });
  it('removes heard ones after the chosen days, never when it is set to keep', () => {
    const items = { 'https://x.org/a.mp3': { url: 'https://x.org/a.mp3', heard: '2026-12-13' }, 'https://x.org/b.mp3': { url: 'https://x.org/b.mp3', heard: '2026-12-14' }, 'https://x.org/c.mp3': { url: 'https://x.org/c.mp3' } };
    expect(dueOf(indexOf({ items }), '2026-12-20').map((x) => x.url)).toEqual(['https://x.org/a.mp3']);
    expect(dueOf(indexOf({ items, keepDays: 1 }), '2026-12-20').length).toBe(2);
    expect(dueOf(indexOf({ items, keepDays: 0 }), '2027-06-01')).toEqual([]);
  });
  it('lists the newest first and writes sizes in Swiss style', () => {
    const ix = indexOf({ items: { 'https://x.org/a.mp3': { url: 'https://x.org/a.mp3', at: 1 }, 'https://x.org/b.mp3': { url: 'https://x.org/b.mp3', at: 2 } } });
    expect(listOf(ix).map((x) => x.url)).toEqual(['https://x.org/b.mp3', 'https://x.org/a.mp3']);
    expect(sizeOf(212e6)).toBe('212 MB');
    expect(sizeOf(4.5e6)).toBe('4,5 MB');
    expect(sizeOf(800e3)).toBe('800 kB');
  });
});

describe('Offline hoeren: pieces for the player', () => {
  it('reads a range like a server', () => {
    expect(rangeOf('bytes=0-', 1000)).toEqual({ start: 0, end: 999 });
    expect(rangeOf('bytes=100-199', 1000)).toEqual({ start: 100, end: 199 });
    expect(rangeOf('bytes=900-5000', 1000)).toEqual({ start: 900, end: 999 });
    expect(rangeOf('bytes=-100', 1000)).toEqual({ start: 900, end: 999 });
    expect(rangeOf('bytes=1000-', 1000)).toBe(null);
    expect(rangeOf('items=0-1', 1000)).toBe(null);
    expect(rangeOf('', 1000)).toBe(null);
  });
  it('the service worker part says the same as offline.js and is loaded by the worker', () => {
    const sw = readFileSync(new URL('../public/hoeren-offline-sw.js', import.meta.url), 'utf8');
    expect(sw).toContain(`var CACHE = '${OFFLINE_CACHE}'`);
    expect(sw).toContain(`var MESSAGE = '${SW_MESSAGE}'`);
    const src = sw.slice(sw.indexOf('function rangeOf'), sw.indexOf('function answer'));
    const swRange = new Function(`${src}; return rangeOf;`)();
    for (const h of ['bytes=0-', 'bytes=100-199', 'bytes=900-5000', 'bytes=-100', 'bytes=1000-', 'bytes=-', 'items=0-1', '', null]) expect(swRange(h, 1000), String(h)).toEqual(rangeOf(h, 1000));
    const vite = readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8');
    expect(vite).toMatch(/importScripts:\s*\[[^\]]*'hoeren-offline-sw\.js'/);
  });
});

describe('German', () => {
  it('has every new text', () => {
    for (const k of ['For the ride · {time}', 'Play all', 'Save to phone', 'On this phone', 'Heard ones stay', 'Remove heard ones', '{n} item|listen']) expect(DE[k], k).toBeTruthy();
  });
});
