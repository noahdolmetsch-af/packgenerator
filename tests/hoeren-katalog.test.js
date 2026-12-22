// Bereich: Kochen und Alltag
// «Hörbücher» als grosse Seite (Noah 21.12.2026 «1-5a»): Abfrage ans Internet Archive mit Sprache, Art, Suche und Reihenfolge; Länge auf den geladenen Büchern.
import { describe, it, expect } from 'vitest';
import DE from '../src/lib/i18n/de/index.js';
import { ARTEN, LAENGEN, SORTS, LANG_CHOICES, MORE_LINKS, PAGE_SHELVES, START_FILTERS, filtersOf, isFiltered, wordsQuery, catalogQuery, catalogUrl, pageFrom, fitsLength, addPage, coverUrl, chipsOf, withoutChip } from '../src/lib/hoeren/katalog.js';

describe('the choices', () => {
  it('every language, kind, length, order and link has German', () => {
    for (const x of [...ARTEN, ...LAENGEN, ...SORTS, ...LANG_CHOICES, ...MORE_LINKS]) expect(x.name in DE, x.name).toBe(true);
    for (const l of MORE_LINKS) expect(l.note in DE, l.note).toBe(true);
  });
  it('starts with German, popular first, nothing filtered', () => {
    expect(START_FILTERS).toEqual({ q: '', src: 'librivox', lang: 'deu', art: '', len: '', sort: 'beliebt' });
    expect(isFiltered(START_FILTERS)).toBe(false);
    expect(isFiltered({ ...START_FILTERS, lang: 'eng', sort: 'az' })).toBe(false);
    expect(isFiltered({ ...START_FILTERS, art: 'krimi' })).toBe(true);
    expect(isFiltered({ ...START_FILTERS, q: '  ' })).toBe(false);
  });
  it('cleans unknown choices', () => {
    expect(filtersOf({ lang: 'xx', art: 'nope', len: 'nope', sort: 'nope', q: 'a'.repeat(99) })).toEqual({ q: 'a'.repeat(60), src: 'librivox', lang: 'deu', art: '', len: '', sort: 'beliebt' });
  });
  it('the shelves on top are kinds', () => {
    for (const id of PAGE_SHELVES) expect(ARTEN.some((a) => a.id === id), id).toBe(true);
  });
  it('the links are https and open start pages only', () => {
    for (const l of MORE_LINKS) expect(new URL(l.url).protocol).toBe('https:');
  });
});

describe('the query', () => {
  it('asks LibriVox in one language, or in all', () => {
    expect(catalogQuery(filtersOf({}))).toBe('collection:librivoxaudio AND language:deu');
    expect(catalogQuery(filtersOf({ lang: 'all' }))).toBe('collection:librivoxaudio');
    expect(catalogQuery(filtersOf({ lang: 'fre' }))).toBe('collection:librivoxaudio AND language:fre');
  });
  it('searches title, author and the voice (in the description), only plain words', () => {
    expect(wordsQuery('Karl May!')).toBe('(title:(Karl May) OR creator:(Karl May) OR description:(Karl May))');
    expect(wordsQuery(' ) ')).toBe('');
    expect(catalogQuery(filtersOf({ q: 'Verne', art: 'krimi' }))).toBe(`collection:librivoxaudio AND language:deu AND ${wordsQuery('Verne')} AND ${ARTEN.find((a) => a.id === 'krimi').q}`);
  });
  it('builds the address with page, rows and order', () => {
    const u = new URL(catalogUrl(filtersOf({ sort: 'az' }), 3, 24));
    expect(u.hostname).toBe('archive.org');
    expect(u.pathname).toBe('/advancedsearch.php');
    expect(u.searchParams.get('page')).toBe('3');
    expect(u.searchParams.get('rows')).toBe('24');
    expect(u.searchParams.getAll('fl[]')).toEqual(['identifier', 'title', 'creator', 'runtime']);
    expect(u.searchParams.get('sort[]')).toBe('titleSorter asc');
    expect(new URL(catalogUrl(filtersOf({}), 0)).searchParams.get('page')).toBe('1');
  });
});

describe('the answer and the length', () => {
  it('reads books and the total', () => {
    const p = pageFrom({ response: { numFound: 852, docs: [{ identifier: 'erfunden_librivox', title: 'Erfunden', creator: 'A. Muster', runtime: '1:30:00' }] } });
    expect(p.total).toBe(852);
    expect(p.books).toEqual([{ id: 'erfunden_librivox', title: 'Erfunden', author: 'A. Muster', min: 90 }]);
    expect(pageFrom(null)).toEqual({ books: [], total: 0 });
  });
  it('a length fits by minutes; unknown length fits only without a choice', () => {
    expect(fitsLength({ min: 45 }, 'kurz')).toBe(true);
    expect(fitsLength({ min: 60 }, 'kurz')).toBe(false);
    expect(fitsLength({ min: 60 }, 'mittel')).toBe(true);
    expect(fitsLength({ min: 300 }, 'mittel')).toBe(true);
    expect(fitsLength({ min: 301 }, 'lang')).toBe(true);
    expect(fitsLength({ min: 2000 }, 'sehrlang')).toBe(true);
    expect(fitsLength({ min: 0 }, 'kurz')).toBe(false);
    expect(fitsLength({ min: 0 }, '')).toBe(true);
  });
  it('adds a page without doubles', () => {
    expect(addPage([{ id: 'a' }], [{ id: 'a' }, { id: 'b' }, { id: 'b' }]).map((b) => b.id)).toEqual(['a', 'b']);
  });
  it('the cover comes from the archive', () => {
    expect(coverUrl('a b')).toBe('https://archive.org/services/img/a%20b');
  });
  it('shows the chosen filters as chips and takes one away', () => {
    const f = filtersOf({ q: ' Heidi ', art: 'berge', len: 'mittel' });
    expect(chipsOf(f).map((c) => c.key)).toEqual(['q', 'art', 'len']);
    expect(chipsOf(f)[0].text).toBe('Heidi');
    expect(withoutChip(f, 'art').art).toBe('');
  });
});
