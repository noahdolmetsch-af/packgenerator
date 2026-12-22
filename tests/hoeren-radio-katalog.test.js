// Bereich: Kochen und Alltag
// «Hören» › Radio als grosse Liste mit Filtern (Noah 21.12.2026, Antwort c): Adresse, Filter, Seiten, Chips, deutsche Texte.
import { describe, it, expect } from 'vitest';
import DE from '../src/lib/i18n/de/index.js';
import { COUNTRIES, LANGS, ARTS, SORTS, START_FILTERS, PAGE_ROWS, filtersOf, isFiltered, catalogUrl, pageFrom, addPage, chipsOf, withoutChip, cleanWord } from '../src/lib/hoeren/radio-katalog.js';
import { RB_HOSTS } from '../src/lib/hoeren/radio.js';

const rb = (n, o = {}) => ({ stationuuid: `u${n}`, name: `Erfundenes Radio ${n}`, url_resolved: `https://stream.example/${n}.mp3`, country: 'Switzerland', tags: 'pop', ...o });
const q = (f, offset, limit) => new URL(catalogUrl(RB_HOSTS[0], f, offset, limit)).searchParams;

describe('the filters', () => {
  it('start in Switzerland, with every language, every kind and the most heard first', () => {
    expect(START_FILTERS).toEqual({ q: '', country: 'CH', lang: '', art: '', sort: 'beliebt' });
    expect(isFiltered(START_FILTERS)).toBe(false);
  });
  it('are cleaned: unknown values fall back to the start, the word is short and plain', () => {
    expect(filtersOf({ country: 'XX', lang: 'klingon', art: 'polka', sort: 'x', q: '  Jazz   Blues  ' })).toEqual({ q: 'Jazz Blues', country: 'CH', lang: '', art: '', sort: 'beliebt' });
    expect(filtersOf({ country: '' }).country).toBe('');
    expect(cleanWord('x'.repeat(100))).toHaveLength(60);
  });
  it('count as chosen with a word, a kind, a language or another country (not with the order)', () => {
    expect(isFiltered(filtersOf({ q: 'jazz' }))).toBe(true);
    expect(isFiltered(filtersOf({ art: 'jazz' }))).toBe(true);
    expect(isFiltered(filtersOf({ lang: 'german' }))).toBe(true);
    expect(isFiltered(filtersOf({ country: 'DE' }))).toBe(true);
    expect(isFiltered(filtersOf({ country: '' }))).toBe(true);
    expect(isFiltered(filtersOf({ sort: 'az' }))).toBe(false);
  });
  it('each choice has a German name and the kinds are tags the directory knows', () => {
    for (const c of [...COUNTRIES, ...LANGS, ...ARTS, ...SORTS]) expect(c.name in DE, c.name).toBe(true);
    expect(new Set(ARTS.map((a) => a.id)).size).toBe(ARTS.length);
    expect(ARTS.every((a) => /^[a-z]+$/.test(a.tag))).toBe(true);
  });
});

describe('the address of a page', () => {
  it('asks https stations only, working ones, Switzerland first, the most heard first', () => {
    const p = q(START_FILTERS, 0);
    expect(new URL(catalogUrl(RB_HOSTS[0], START_FILTERS)).pathname).toBe('/json/stations/search');
    expect(p.get('countrycode')).toBe('CH');
    expect(p.get('is_https')).toBe('true');
    expect(p.get('hidebroken')).toBe('true');
    expect(p.get('order')).toBe('clickcount');
    expect(p.get('reverse')).toBe('true');
    expect(p.get('limit')).toBe(String(PAGE_ROWS));
    expect(p.get('offset')).toBe('0');
    expect(p.has('name') || p.has('language') || p.has('tag')).toBe(false);
  });
  it('sends only what is chosen: the word, the country, the language, the kind, the order, the page', () => {
    const p = q(filtersOf({ q: 'Radio 24', country: 'DE', lang: 'german', art: 'hiphop', sort: 'az' }), 48, 24);
    expect(p.get('name')).toBe('Radio 24');
    expect(p.get('countrycode')).toBe('DE');
    expect(p.get('language')).toBe('german');
    expect(p.get('tag')).toBe('hiphop');
    expect(p.get('order')).toBe('name');
    expect(p.get('reverse')).toBe('false');
    expect(p.get('offset')).toBe('48');
    expect(q(filtersOf({ country: '' }), 0).has('countrycode')).toBe(false);
    expect(q(START_FILTERS, -5).get('offset')).toBe('0');
  });
});

describe('the pages', () => {
  it('a page keeps the stations with an https stream and counts what the directory sent', () => {
    const page = pageFrom([rb(1), rb(2, { url_resolved: 'http://a.example/x', url: 'http://a.example/x' }), rb(3)]);
    expect(page.stations.map((s) => s.name)).toEqual(['Erfundenes Radio 1', 'Erfundenes Radio 3']);
    expect(page.got).toBe(3);
    expect(pageFrom(null)).toEqual({ stations: [], got: 0 });
  });
  it('the next page adds no station twice (same station or same stream)', () => {
    const a = pageFrom([rb(1), rb(2)]).stations;
    const b = pageFrom([rb(2), rb(3, { url_resolved: 'https://stream.example/1.mp3' }), rb(4)]).stations;
    expect(addPage(a, b).map((s) => s.name)).toEqual(['Erfundenes Radio 1', 'Erfundenes Radio 2', 'Erfundenes Radio 4']);
  });
});

describe('the chosen filters as chips', () => {
  it('shows the word, the kind, the language and another country; the order and the start country not', () => {
    expect(chipsOf(START_FILTERS)).toEqual([]);
    expect(chipsOf(filtersOf({ q: 'jazz', art: 'jazz', lang: 'german', country: 'AT', sort: 'az' })).map((c) => c.key)).toEqual(['q', 'art', 'lang', 'country']);
  });
  it('taking a chip off empties it; the country goes back to Switzerland', () => {
    const f = filtersOf({ q: 'jazz', art: 'jazz', country: 'AT' });
    expect(withoutChip(f, 'q').q).toBe('');
    expect(withoutChip(f, 'art').art).toBe('');
    expect(withoutChip(f, 'country').country).toBe('CH');
  });
});
