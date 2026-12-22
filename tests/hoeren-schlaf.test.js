// Bereich: Kochen und Alltag
// «Hören»: eingeschlafen und Lesezeichen (Hörbuch-Idee 3, Noah 22.12.2026 «Schlaf-Timer lief ab», «5 Minuten fest», «Knopf im Player,
// Liste im Buch», «Hörbücher und Podcasts», «Eine Zeile im Player»): 5 Minuten zurück, Hinweis, Lesezeichen im Backup.
import { describe, it, expect } from 'vitest';
import { SLEPT_BACK, sleptBack, sleptNote, sleptFor, sleptPassed, bookmarksOf, withBookmark, withoutBookmark, bookmarksOfBook, MARKS_MAX } from '../src/lib/hoeren/schlaf.js';
import { stateOf } from '../src/lib/hoeren/hoeren.js';
import { favCounts } from '../src/lib/hoeren/favoriten.js';

const EP = { id: '9001', title: 'Erfundene Folge', show: 'Erfundene Sendung', audio: 'https://audio.example.test/9001.mp3', link: 'https://podcasts.example.test/9001' };
const CH = (n) => ({ id: `book-erfundene_bergfahrt_librivox-${n}`, title: `Kapitel ${n}`, show: 'LibriVox', audio: `https://archive.example.test/${n}.mp3`, link: '', book: 'erfundene_bergfahrt_librivox', bookTitle: 'Die erfundene Bergfahrt', author: 'Erna Beispiel', chapter: n, chapters: 12, after: null });

describe('fell asleep', () => {
  it('goes 5 minutes back, never below the start', () => {
    expect(SLEPT_BACK).toBe(300);
    expect(sleptBack(1810.4)).toBe(1510);
    expect(sleptBack(120)).toBe(0);
    expect(sleptBack('kaputt')).toBe(0);
  });
  it('keeps a note for a chapter or an episode, not for a station, a calm sound or the very start', () => {
    expect(sleptNote(EP, 1810, 5)).toEqual({ id: '9001', from: 1810, to: 1510, at: 5 });
    expect(sleptNote(CH(3), 200, 5)).toEqual({ id: CH(3).id, from: 200, to: 0, at: 5 });
    expect(sleptNote({ ...EP, live: true }, 1810)).toBe(null);
    expect(sleptNote({ ...EP, loop: true }, 1810)).toBe(null);
    expect(sleptNote(EP, 0)).toBe(null);
    expect(sleptNote(null, 100)).toBe(null);
  });
  it('the note belongs to its item, lasts a week and ends once the place is passed', () => {
    const note = sleptNote(EP, 1810, 1000);
    expect(sleptFor(note, '9001', 2000)).toEqual({ from: 1810, to: 1510 });
    expect(sleptFor(note, '9002', 2000)).toBe(null);
    expect(sleptFor(note, '9001', 1000 + 8 * 86400e3)).toBe(null);
    expect(sleptFor({ id: '9001', from: 10, to: 50, at: 1000 }, '9001', 2000)).toBe(null);
    expect(sleptFor(null, '9001')).toBe(null);
    expect(sleptPassed({ from: 1810, to: 1510 }, 1700)).toBe(false);
    expect(sleptPassed({ from: 1810, to: 1510 }, 1810)).toBe(true);
    expect(sleptPassed(null, 9999)).toBe(false);
  });
});

describe('bookmarks', () => {
  it('a bookmark for a chapter and for an episode, newest first, the same place not twice', () => {
    let st = stateOf({});
    expect(st.bookmarks).toEqual([]);
    st = withBookmark(st, CH(3), 754.6, 100);
    st = withBookmark(st, EP, 1200, 200);
    st = withBookmark(st, EP, 1205, 300);
    expect(st.bookmarks.map((m) => [m.e.id, m.t])).toEqual([['9001', 1200], [CH(3).id, 755]]);
    expect(st.bookmarks[1].e).toMatchObject({ book: 'erfundene_bergfahrt_librivox', chapter: 3, chapters: 12, bookTitle: 'Die erfundene Bergfahrt' });
    expect(withBookmark(st, { ...EP, live: true }, 10, 400)).toBe(st);
  });
  it('the book lists its own bookmarks in the order of the book', () => {
    let st = stateOf({});
    st = withBookmark(st, CH(5), 30, 1);
    st = withBookmark(st, CH(2), 400, 2);
    st = withBookmark(st, CH(2), 100, 3);
    st = withBookmark(st, EP, 50, 4);
    expect(bookmarksOfBook(st, 'erfundene_bergfahrt_librivox').map((m) => [m.e.chapter, m.t])).toEqual([[2, 100], [2, 400], [5, 30]]);
    expect(bookmarksOfBook(st, 'anderes_buch')).toEqual([]);
  });
  it('deletes one bookmark and keeps the rest', () => {
    let st = withBookmark(withBookmark(stateOf({}), CH(1), 10, 1), EP, 20, 2);
    st = withoutBookmark(st, st.bookmarks[0]);
    expect(st.bookmarks.map((m) => m.e.id)).toEqual([CH(1).id]);
  });
  it('the backup keeps them, broken ones go, at most MARKS_MAX', () => {
    const st = withBookmark(withBookmark(stateOf({}), CH(4), 61, 7), EP, 99, 8);
    const back = stateOf(JSON.parse(JSON.stringify(st)));
    expect(back.bookmarks).toEqual(st.bookmarks);
    expect(bookmarksOf({ bookmarks: [{ e: { id: 'x', title: 'X', audio: 'http://unsicher.test/a.mp3' }, t: 1, at: 1 }, { e: EP, t: -5, at: 1 }, 'kaputt'] }).bookmarks).toEqual([]);
    const many = { bookmarks: Array.from({ length: MARKS_MAX + 5 }, (_, i) => ({ e: { ...EP, id: `e${i}` }, t: i, at: i + 1 })) };
    expect(bookmarksOf(many).bookmarks).toHaveLength(MARKS_MAX);
    expect(favCounts(back).bookmarks).toBe(2);
  });
});
