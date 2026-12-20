// Bereich: Kochen und Alltag
// «Hören» › Hörbücher (Noah 19.12.2026 «3a und weiter ausbauen»): LibriVox über das Internet Archive, Kapitel für Kapitel im Player.
import { describe, it, expect } from 'vitest';
import DE from '../src/lib/i18n/de/index.js';
import { BOOK_SHELVES, cleanWords, queryOf, searchQuery, searchUrl, metaUrl, fileUrl, plain, minutesOf, bookFrom, booksFrom, secondsOf, chaptersFrom, chapterItems, startChapter, keepBookPos, goingOn, booksOf, isMyBook, withBook, hoursOf, MAX_BOOKS } from '../src/lib/hoeren/buecher.js';
import { stateOf } from '../src/lib/hoeren/hoeren.js';

const meta = {
  metadata: { identifier: 'erfundenes_buch_1901_librivox' },
  files: [
    { name: 'erfunden_02_autor_64kb.mp3', title: 'Kapitel 2 &amp; Schluss', length: '12:30', track: '02' },
    { name: 'erfunden_01_autor_64kb.mp3', title: 'Kapitel 1', length: '754.2', track: '01' },
    { name: 'erfunden_01_autor_128kb.mp3', title: 'Kapitel 1', length: '754.2', track: '01' },
    { name: 'erfunden_10_autor_64kb.mp3', title: '', length: '1:00:05', track: '10/10' },
    { name: 'cover.jpg' },
  ],
};

describe('the shelves and the search', () => {
  it('has three shelves with German names', () => {
    expect(BOOK_SHELVES.map((s) => s.id)).toEqual(['beliebt', 'abenteuer', 'adventure']);
    for (const s of BOOK_SHELVES) expect(s.name in DE, s.name).toBe(true);
  });
  it('keeps only words in a search, never query syntax', () => {
    expect(cleanWords(' Jules  Verne! ')).toBe('Jules Verne');
    expect(cleanWords('a) OR collection:(x')).toBe('OR collection');
    expect(cleanWords('Grüne Hügel Afrikas')).toBe('Grüne Hügel Afrikas');
    expect(searchQuery('  ')).toBe('');
    expect(searchQuery('Verne')).toBe('(title:(Verne) OR creator:(Verne))');
  });
  it('asks only LibriVox in one language, most listened to first', () => {
    expect(queryOf('', 'eng')).toBe('collection:librivoxaudio AND language:eng');
    expect(queryOf('x', 'fra')).toBe('collection:librivoxaudio AND language:deu AND x');
    const u = new URL(searchUrl('', 'deu'));
    expect(u.hostname).toBe('archive.org');
    expect(u.pathname).toBe('/advancedsearch.php');
    expect(u.searchParams.get('q')).toBe('collection:librivoxaudio AND language:deu');
    expect(u.searchParams.getAll('fl[]')).toEqual(['identifier', 'title', 'creator', 'runtime']);
    expect(u.searchParams.get('sort[]')).toBe('downloads desc');
    expect(metaUrl('a b')).toBe('https://archive.org/metadata/a%20b');
  });
});

describe('books from the archive', () => {
  it('reads title, author and length, decodes entities, drops bad ids and doubles', () => {
    expect(plain('Tom &amp; Huck <b>neu</b>  &#228;')).toBe('Tom & Huck neu ä');
    expect(minutesOf('7:20:52')).toBe(441);
    expect(minutesOf('abc')).toBe(0);
    const ans = { response: { docs: [{ identifier: 'buch_a', title: 'Buch A', creator: ['Autor A', 'Autor B'], runtime: '1:30:00' }, { identifier: 'buch_a', title: 'Doppelt' }, { identifier: 'bad id!', title: 'X' }, { identifier: 'ohne_titel' }] } };
    expect(booksFrom(ans)).toEqual([{ id: 'buch_a', title: 'Buch A', author: 'Autor A, Autor B', min: 90 }]);
    expect(bookFrom(null)).toBe(null);
  });
  it('takes the 64 kbit chapters in track order with title and length', () => {
    expect(secondsOf('12:30')).toBe(750);
    expect(secondsOf('754.2')).toBe(754);
    expect(secondsOf('1:00:05')).toBe(3605);
    const ch = chaptersFrom(meta);
    expect(ch.map((c) => c.n)).toEqual([1, 2, 3]);
    expect(ch.map((c) => c.title)).toEqual(['Kapitel 1', 'Kapitel 2 & Schluss', '3']);
    expect(ch[0].url).toBe(fileUrl('erfundenes_buch_1901_librivox', 'erfunden_01_autor_64kb.mp3'));
    expect(ch[0].url.startsWith('https://archive.org/download/')).toBe(true);
    expect(chaptersFrom({})).toEqual([]);
  });
  it('chains the chapters for the player, the last has no next', () => {
    const book = { id: 'erfundenes_buch_1901_librivox', title: 'Erfundenes Buch', author: 'Autor' };
    const items = chapterItems(book, chaptersFrom(meta), 'Erfundenes Buch · Autor');
    expect(items.map((i) => i.id)).toEqual(['book-erfundenes_buch_1901_librivox-1', 'book-erfundenes_buch_1901_librivox-2', 'book-erfundenes_buch_1901_librivox-3']);
    expect(items[0].after).toBe(items[1]);
    expect(items[2].after).toBe(null);
    expect(items[1]).toMatchObject({ sec: 750, book: book.id, chapter: 2, chapters: 3, bookTitle: 'Erfundenes Buch', show: 'Erfundenes Buch · Autor' });
  });
});

describe('where you are and my audiobooks', () => {
  it('keeps the chapter per book on the device, newest first', () => {
    let pos = keepBookPos({}, { id: 'a_1', title: 'A' }, 3, 1000);
    pos = keepBookPos(pos, { id: 'b_2', title: 'B', author: 'X' }, 1, 2000);
    expect(goingOn(pos).map((g) => [g.id, g.ch])).toEqual([['b_2', 1], ['a_1', 3]]);
    expect(startChapter(pos, 'a_1', 5)).toBe(3);
    expect(startChapter(pos, 'a_1', 2)).toBe(1);
    expect(startChapter(pos, 'nope', 2)).toBe(1);
    let many = {};
    for (let i = 0; i < MAX_BOOKS + 5; i++) many = keepBookPos(many, { id: `b_${i}`, title: `B${i}` }, 1, i);
    expect(Object.keys(many)).toHaveLength(MAX_BOOKS);
    expect(goingOn('kaputt')).toEqual([]);
  });
  it('stars and unstars a book, the state of Hören keeps it', () => {
    const st = stateOf({});
    expect(st.books).toEqual([]);
    const b = { id: 'buch_a', title: 'Buch A', author: 'A', min: 90 };
    const on = withBook(st, b, true);
    expect(isMyBook(on, 'buch_a')).toBe(true);
    expect(withBook(on, b, true).books).toHaveLength(1);
    expect(stateOf(on).books).toEqual([b]);
    expect(isMyBook(withBook(on, b, false), 'buch_a')).toBe(false);
    expect(booksOf({ books: [{ id: 'bad id', title: 'x' }, 'kaputt'] }).books).toEqual([]);
  });
  it('writes the length in hours and minutes', () => {
    expect(hoursOf(0)).toBe('');
    expect(hoursOf(45)).toBe('45 min');
    expect(hoursOf(120)).toBe('2 h');
    expect(hoursOf(441)).toBe('7 h 21 min');
  });
});
