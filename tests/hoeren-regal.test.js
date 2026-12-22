// Bereich: Kochen und Alltag
// «Hören» › Hörbücher › Bücherregal (Hörbuch-Idee 2, Noah 22.12.2026 «Drei Fächer», «Nur Daumen», «Am Ende, still», «Eine Zeile oben»):
// drei Fächer, Daumen, still nach dem letzten Kapitel zu «Gehört», Jahreszeile, Favoriten, Backup-Form.
import { describe, it, expect } from 'vitest';
import { shelvesOf, firstShelf, withDone, withWant, withThumb, yearOf, isLastChapter, favBooks, shelfPart, MAX_SHELF } from '../src/lib/hoeren/regal.js';
import { keepBookPos, goingOn, withBook, booksOf } from '../src/lib/hoeren/buecher.js';
import { stateOf } from '../src/lib/hoeren/hoeren.js';
import { favCounts } from '../src/lib/hoeren/favoriten.js';

const A = { id: 'erfundene_bergfahrt_librivox', title: 'Die erfundene Bergfahrt', author: 'Erna Beispiel', min: 300 };
const B = { id: 'erfundene_seereise_librivox', title: 'Die erfundene Seereise', author: 'Otto Muster', min: 120 };
const C = { id: 'erfundene_waldnacht_librivox', title: 'Eine erfundene Waldnacht', author: 'Lea Probe', min: 0 };

describe('three compartments', () => {
  it('puts a started book under Listening, a starred one under Want to hear', () => {
    let st = withBook(withBook(stateOf({}), A, true), B, true);
    const pos = keepBookPos({}, A, 3, 1000);
    const sh = shelvesOf(st, pos, goingOn(pos, 20));
    expect(sh.going.map((b) => b.id)).toEqual([A.id]);
    expect(sh.going[0].min).toBe(300);
    expect(sh.want.map((b) => b.id)).toEqual([B.id]);
    expect(sh.done).toEqual([]);
    expect(firstShelf(sh)).toBe('going');
    expect(firstShelf({ going: [], want: [], done: [A] })).toBe('done');
    expect(firstShelf({ going: [], want: [], done: [] })).toBe('going');
  });
  it('a started book that is not starred still stands under Listening', () => {
    const pos = keepBookPos({}, C, 2, 1000);
    const sh = shelvesOf(stateOf({}), pos, goingOn(pos, 20));
    expect(sh.going).toEqual([{ id: C.id, title: C.title, author: C.author, min: 0 }]);
  });
});

describe('after the last chapter', () => {
  it('knows the last chapter of a book', () => {
    expect(isLastChapter({ book: A.id, chapter: 12, chapters: 12 })).toBe(true);
    expect(isLastChapter({ book: A.id, chapter: 11, chapters: 12 })).toBe(false);
    expect(isLastChapter({ chapter: 1, chapters: 1 })).toBe(false);
    expect(isLastChapter(null)).toBe(false);
  });
  it('moves the book under Heard without a question, also a book not on the shelf', () => {
    const pos = keepBookPos({}, A, 12, 1000);
    let st = withBook(stateOf({}), B, true);
    st = withDone(st, { id: A.id, title: A.title, author: A.author }, '2026-12-22', 2000);
    const sh = shelvesOf(st, pos, goingOn(pos, 20));
    expect(sh.going).toEqual([]);
    expect(sh.done.map((b) => [b.id, b.doneAt])).toEqual([[A.id, '2026-12-22']]);
    expect(sh.want.map((b) => b.id)).toEqual([B.id]);
  });
  it('keeps the length and the thumb when a heard book ends again', () => {
    let st = withBook(stateOf({}), A, true);
    st = withDone(st, A, '2026-03-01', 100);
    st = withThumb(st, A.id, 1);
    st = withDone(st, A, '2026-12-22', 200);
    expect(st.books).toHaveLength(1);
    expect(st.books[0]).toMatchObject({ min: 300, thumb: 1, doneAt: '2026-12-22', at: 200 });
  });
  it('a heard book started again stands under Listening too', () => {
    let st = withDone(stateOf({}), A, '2026-12-01', 1000);
    let pos = keepBookPos({}, A, 12, 900);
    expect(shelvesOf(st, pos, goingOn(pos, 20)).going).toEqual([]);
    pos = keepBookPos(pos, A, 1, 5000);
    const sh = shelvesOf(st, pos, goingOn(pos, 20));
    expect(sh.going.map((b) => b.id)).toEqual([A.id]);
    expect(sh.done.map((b) => b.id)).toEqual([A.id]);
  });
  it('moves a heard book back to Want to hear', () => {
    let st = withThumb(withDone(stateOf({}), A, '2026-12-22', 1), A.id, -1);
    st = withWant(st, A);
    expect(st.books).toEqual([{ id: A.id, title: A.title, author: A.author, min: 300 }]);
  });
});

describe('thumbs', () => {
  it('a thumb up or down, the same again takes it away, only for heard books', () => {
    let st = withDone(withBook(stateOf({}), A, true), A, '2026-12-22', 1);
    st = withThumb(st, A.id, 1);
    expect(st.books[0].thumb).toBe(1);
    st = withThumb(st, A.id, -1);
    expect(st.books[0].thumb).toBe(-1);
    st = withThumb(st, A.id, -1);
    expect('thumb' in st.books[0]).toBe(false);
    const want = withThumb(withBook(stateOf({}), B, true), B.id, 1);
    expect('thumb' in want.books[0]).toBe(false);
  });
});

describe('the line for the year', () => {
  it('counts the heard books of the year and their hours only when every length is known', () => {
    let st = withDone(stateOf({}), A, '2026-02-01', 1);
    st = withDone(st, B, '2026-12-22', 2);
    st = withDone(st, { ...C, id: 'erfundene_altjahr_librivox' }, '2025-12-31', 0);
    expect(yearOf(st, 2026)).toEqual({ n: 2, min: 420, known: true });
    expect(yearOf(st, 2025)).toEqual({ n: 1, min: 0, known: false });
    expect(yearOf(st, 2027)).toEqual({ n: 0, min: 0, known: true });
  });
});

describe('backup and favourites', () => {
  it('the state of Hören keeps the heard part and drops what is broken', () => {
    let st = withThumb(withDone(withBook(stateOf({}), A, true), A, '2026-12-22', 5), A.id, 1);
    st = withBook(st, B, true);
    const back = stateOf(JSON.parse(JSON.stringify(st)));
    expect(back.books).toEqual([
      { id: B.id, title: B.title, author: B.author, min: 120 },
      { id: A.id, title: A.title, author: A.author, min: 300, shelf: 'done', doneAt: '2026-12-22', at: 5, thumb: 1 },
    ]);
    expect(shelfPart({ shelf: 'done', doneAt: 'gestern', at: -1, thumb: 7 })).toEqual({ shelf: 'done' });
    expect(shelfPart({ shelf: 'irgendwo' })).toEqual({});
    expect(booksOf({ books: Array.from({ length: MAX_SHELF + 3 }, (_, i) => ({ id: `buch_${i}`, title: `B${i}` })) }).books).toHaveLength(MAX_SHELF);
  });
  it('favourites show the books still to hear and the heard ones with a thumb up', () => {
    let st = withBook(withBook(withBook(stateOf({}), A, true), B, true), C, true);
    st = withDone(st, A, '2026-12-22', 1);
    st = withDone(st, B, '2026-12-22', 2);
    st = withThumb(st, B.id, 1);
    expect(favBooks(st).map((b) => b.id).sort()).toEqual([B.id, C.id].sort());
    expect(favCounts(st).books).toBe(2);
  });
});
