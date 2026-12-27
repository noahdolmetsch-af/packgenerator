// Bereich: Kochen und Alltag
// «Freie Filme» auf Hören (Noah 21.12.2026 «c»): Filme aus ausgewählten Sammlungen des Internet Archive, Abfrage, Länge, Bühne, Mehr laden.
// Nur erfundene Antworten; nichts geht ins Netz.
import { describe, it, expect, vi, afterEach } from 'vitest';
import 'fake-indexeddb/auto';
import { ARTEN, KLASSIKER, TRICK, NATUR, BERGE, REISEN, DOKUS, artOf, okFilmId, wordOf, queryOf, filmUrl, minOf, lengthParts, filmOf, pageFrom, addFilms, posterUrl, filmStage, srcOf, PAGE_ROWS } from '../src/lib/hoeren/filme.js';
import { filmPage, firstFilms, moreFilms } from '../src/lib/hoeren/filme-api.js';

describe('the places', () => {
  it('eight places and «All»; the hand-picked lists have no double and only safe ids', () => {
    expect(ARTEN.map((a) => a.id)).toEqual(['klassiker', 'stumm', 'lehr', 'trick', 'natur', 'berge', 'reisen', 'doku', 'alle']);
    for (const l of [KLASSIKER, TRICK, NATUR, BERGE, REISEN, DOKUS]) {
      expect(new Set(l).size).toBe(l.length);
      expect(l.every((id) => okFilmId(id) === id)).toBe(true);
    }
    expect(artOf('gibtesnicht').id).toBe('klassiker');
  });
  it('an id with a quote, a slash or a space is not let into an address', () => {
    expect(okFilmId('a"b')).toBe('');
    expect(okFilmId('a/b')).toBe('');
    expect(okFilmId('a b')).toBe('');
    expect(okFilmId('x')).toBe('');
    expect(okFilmId('Sintel')).toBe('Sintel');
  });
});

describe('the question', () => {
  it('special signs of the archive language are taken out of a word, short words are none', () => {
    expect(wordOf('  Charlie   Chaplin ')).toBe('Charlie Chaplin');
    expect(wordOf('a')).toBe('');
    expect(wordOf('Chap" OR collection:nsfw')).toBe('Chap OR collection nsfw');
    expect(wordOf('x'.repeat(100)).length).toBe(60);
    expect(wordOf('(((')).toBe('');
  });
  it('every question asks films only and leaves out what the archive marks as adult', () => {
    for (const a of ARTEN) {
      const q = queryOf(a.id, '');
      expect(q).toContain('mediatype:movies');
      expect(q).toContain('-collection:nsfw');
      expect(q).toContain('-subject:(nudity');
    }
    expect(queryOf('stumm')).toContain('collection:(silent_films)');
    expect(queryOf('lehr')).toContain('collection:(prelinger)');
    expect(queryOf('klassiker')).toContain('identifier:("Nosferatu_most_complete_version_93_mins." OR ');
    expect(queryOf('alle')).toMatch(/^\(identifier:\(.*\) OR collection:\(silent_films OR prelinger\)\) AND mediatype:movies/);
  });
  it('a word looks at title, maker and keywords of the chosen place only', () => {
    const q = queryOf('stumm', 'Charlie Chaplin');
    expect(q).toContain('title:(Charlie AND Chaplin)');
    expect(q).toContain('creator:(Charlie AND Chaplin)');
    expect(q).toContain('subject:(Charlie AND Chaplin)');
    expect(q).toContain('collection:(silent_films)');
    expect(q).not.toContain('prelinger');
  });
  it('a hand-picked list is one page with all its films; a collection pages by PAGE_ROWS', () => {
    const list = new URL(filmUrl('klassiker'));
    expect(list.origin + list.pathname).toBe('https://archive.org/advancedsearch.php');
    expect(list.searchParams.get('rows')).toBe(String(KLASSIKER.length));
    const coll = new URL(filmUrl('stumm', { page: 3 }));
    expect(coll.searchParams.get('rows')).toBe(String(PAGE_ROWS));
    expect(coll.searchParams.get('page')).toBe('3');
    expect(coll.searchParams.get('sort[]')).toBe('downloads desc');
    expect(coll.searchParams.get('output')).toBe('json');
    // a word on a hand-picked list is a search with pages
    expect(new URL(filmUrl('klassiker', { word: 'Chaplin' })).searchParams.get('rows')).toBe(String(PAGE_ROWS));
    expect(new URL(filmUrl('stumm', { page: 999 })).searchParams.get('page')).toBe('20');
  });
});

describe('what the archive answers', () => {
  it('lengths of the free text: hours, minutes, «min», bare minutes', () => {
    expect(minOf('1:33.13')).toBe(93);
    expect(minOf('1:17:57')).toBe(77);
    expect(minOf('01:26:35')).toBe(86);
    expect(minOf('00:52:20.10')).toBe(52);
    expect(minOf('06:10')).toBe(6);
    expect(minOf('15:00')).toBe(15);
    expect(minOf('108 min')).toBe(108);
    expect(minOf('42')).toBe(42);
    expect(minOf('0:50')).toBe(0);
    expect(minOf('')).toBe(0);
    expect(minOf(null)).toBe(0);
    expect(minOf('Charlie Chaplin — No Audio')).toBe(0);
    expect(minOf(['73 min'])).toBe(73);
  });
  it('lengthParts: hours and minutes, null when unknown', () => {
    expect(lengthParts(93)).toEqual({ h: 1, m: 33 });
    expect(lengthParts(6)).toEqual({ h: 0, m: 6 });
    expect(lengthParts(0)).toBe(null);
  });
  it('a film is small and checked; no good id or no title is no film', () => {
    expect(filmOf({ identifier: 'Sintel', title: '  Sintel  ', year: 2010, runtime: '14:48', creator: ['Blender Foundation', 'x'] })).toEqual({ id: 'Sintel', title: 'Sintel', maker: 'Blender Foundation', year: 2010, min: 14 });
    expect(filmOf({ identifier: 'a"b', title: 'x' })).toBe(null);
    expect(filmOf({ identifier: 'ok_id', title: '   ' })).toBe(null);
    expect(filmOf({ identifier: 'ok_id', title: 'Ohne Jahr', year: 'unbekannt' }).year).toBe(0);
    expect(filmOf({ identifier: 'ok_id', title: 'x'.repeat(200) }).title.length).toBe(90);
  });
  it('the page: each film once, a hand-picked list in the order of the list, the total of the archive', () => {
    const body = { response: { numFound: 250, docs: [{ identifier: 'b_film', title: 'B' }, { identifier: 'a_film', title: 'A' }, { identifier: 'a_film', title: 'A doppelt' }, { identifier: 'bad id', title: 'X' }] } };
    expect(pageFrom(body).films.map((f) => f.id)).toEqual(['b_film', 'a_film']);
    expect(pageFrom(body).total).toBe(250);
    expect(pageFrom(body, ['a_film', 'b_film']).films.map((f) => f.id)).toEqual(['a_film', 'b_film']);
    expect(pageFrom(null)).toEqual({ films: [], total: 0 });
    expect(addFilms([{ id: 'a_film' }], [{ id: 'a_film' }, { id: 'c_film' }]).map((f) => f.id)).toEqual(['a_film', 'c_film']);
  });
  it('the stage plays in the archive own player; the picture and the open link come from the archive', () => {
    const s = filmStage({ id: 'Sintel', title: 'Sintel', year: 2010, maker: 'Blender Foundation', min: 14 });
    expect(s).toEqual({ kind: 'ia', id: 'f-Sintel', title: 'Sintel', show: '2010 · Blender Foundation', src: 'https://archive.org/embed/Sintel', open: 'https://archive.org/details/Sintel' });
    expect(posterUrl('Sintel')).toBe('https://archive.org/services/img/Sintel');
  });
  it('the address names the part: filme, pods, else YouTube', () => {
    expect(srcOf('#/hoeren?tab=videos&src=filme')).toBe('filme');
    expect(srcOf('#/hoeren?tab=videos&src=pods&yt=x')).toBe('pods');
    expect(srcOf('#/hoeren?tab=videos&src=andere')).toBe('youtube');
    expect(srcOf('#/hoeren?tab=videos')).toBe('youtube');
    expect(srcOf('')).toBe('youtube');
  });
});

// an invented archive: 30 silent films, 12 per page
const SILENT = Array.from({ length: 30 }, (_, i) => ({ identifier: `erfunden_stumm_${i}`, title: `Erfundener Stummfilm ${i}`, year: 1920 + (i % 9), runtime: '0:50' }));
function archive(seen = []) {
  vi.stubGlobal('fetch', async (url) => {
    const u = new URL(url);
    seen.push(u);
    const page = Number(u.searchParams.get('page'));
    const rows = Number(u.searchParams.get('rows'));
    return { ok: true, json: async () => ({ response: { numFound: SILENT.length, docs: SILENT.slice((page - 1) * rows, page * rows) } }) };
  });
  return seen;
}
afterEach(() => vi.unstubAllGlobals());

describe('load more films', () => {
  it('a page of a collection, then the next one, done at the end', async () => {
    const seen = archive();
    let s = await filmPage('stumm', { page: 1 });
    expect(s.films).toHaveLength(PAGE_ROWS);
    expect(s.total).toBe(30);
    expect(s.done).toBe(false);
    s = await moreFilms('stumm', s);
    expect(s.films).toHaveLength(2 * PAGE_ROWS);
    expect(s.page).toBe(2);
    s = await moreFilms('stumm', s);
    expect(s.films).toHaveLength(30);
    expect(s.done).toBe(true);
    expect(seen.map((u) => u.searchParams.get('page'))).toEqual(['1', '2', '3']);
  });
  it('a hand-picked list is done at once', async () => {
    archive();
    const s = await filmPage('klassiker', { page: 1 });
    expect(s.done).toBe(true);
  });
  it('the first page is kept for a few hours: the second call asks nothing; when the archive is away the kept one comes back as stale', async () => {
    const seen = archive();
    const a = await firstFilms('stumm', { force: true });
    expect(a.stale).toBe(false);
    const n = seen.length;
    const b = await firstFilms('stumm');
    expect(seen.length).toBe(n);
    expect(b.films).toHaveLength(PAGE_ROWS);
    vi.stubGlobal('fetch', async () => {
      throw new Error('weg');
    });
    const c = await firstFilms('stumm', { force: true });
    expect(c.stale).toBe(true);
    expect(c.films).toHaveLength(PAGE_ROWS);
    await expect(firstFilms('lehr', { force: true })).rejects.toThrow();
  });
});
