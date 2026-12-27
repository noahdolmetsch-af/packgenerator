// Bereich: Kochen und Alltag
// «Meine Filme» auf Hören (Noah 23.12.2026 «D»): Stern bei einem freien Film, Liste in der Einstellung `hoeren` (Feld `films`), Adresse, Zähler,
// neue Sammlungen. Nur erfundene Daten.
import { describe, it, expect } from 'vitest';
import { filmsOf, isFilm, withFilm, withFilmRenamed, withoutFilm, filmHref, filmFromHash, MAX_FILMS } from '../src/lib/hoeren/meinefilme.js';
import { stateOf } from '../src/lib/hoeren/hoeren.js';
import { favCounts } from '../src/lib/hoeren/favoriten.js';
import { ARTEN, NATUR, BERGE, REISEN, DOKUS, KLASSIKER, TRICK, queryOf, filmUrl, okFilmId } from '../src/lib/hoeren/filme.js';

const f = (id, extra = {}) => ({ id, title: `Erfundener Film ${id}`, maker: 'Erfunden', year: 1927, min: 12, ...extra });

describe('the list of kept films', () => {
  it('filmsOf keeps only valid films, no doubles, no foreign fields', () => {
    const out = filmsOf({ films: [f('abc_1'), f('abc_1'), { id: 'a b', title: 'x' }, { id: 'ok_2', title: '  ' }, { id: 'ok_3', title: 'Drei', year: 3000, min: -4, secret: 'x' }, null, 5] }).films;
    expect(out.map((x) => x.id)).toEqual(['abc_1', 'ok_3']);
    expect(out[1]).toEqual({ id: 'ok_3', title: 'Drei', maker: '', year: 0, min: 0 });
  });
  it('is empty for nothing and cut at the maximum', () => {
    expect(filmsOf(null).films).toEqual([]);
    expect(filmsOf({ films: Array.from({ length: MAX_FILMS + 20 }, (_, i) => f(`film_${i}`)) }).films).toHaveLength(MAX_FILMS);
  });
  it('a star puts the film first, a second star is no double, the same star takes it out', () => {
    let st = { films: [] };
    st = withFilm(st, f('eins_1'));
    st = withFilm(st, f('zwei_2'));
    expect(st.films.map((x) => x.id)).toEqual(['zwei_2', 'eins_1']);
    expect(withFilm(st, f('eins_1'))).toBe(st);
    expect(isFilm(st, 'eins_1')).toBe(true);
    st = withoutFilm(st, 'eins_1');
    expect(isFilm(st, 'eins_1')).toBe(false);
    expect(withFilm(st, { id: 'a b', title: 'x' })).toBe(st);
  });
  it('a new name is kept, an empty name changes nothing', () => {
    const st = withFilm({ films: [] }, f('eins_1'));
    expect(withFilmRenamed(st, 'eins_1', '  Mein   Film ').films[0].title).toBe('Mein Film');
    expect(withFilmRenamed(st, 'eins_1', '   ')).toBe(st);
  });
  it('the setting of Hören carries the films, and the count of the favourites too', () => {
    const st = stateOf({ films: [f('eins_1'), f('zwei_2')] });
    expect(st.films).toHaveLength(2);
    expect(stateOf(null).films).toEqual([]);
    expect(favCounts(st).films).toBe(2);
    expect(favCounts(st).all).toBe(2);
  });
});

describe('the address of a kept film', () => {
  it('goes through the address and back, also with a dot in the id', () => {
    for (const id of ['Sintel', 'Nosferatu_most_complete_version_93_mins.', '0434_Skiing_in_the_Swiss_Mountains_01_33_41_00']) {
      expect(filmFromHash(filmHref(id))).toBe(id);
    }
    expect(filmHref('x_y')).toContain('src=filme');
  });
  it('a wrong address gives nothing', () => {
    expect(filmFromHash('#/hoeren?tab=videos')).toBe('');
    expect(filmFromHash('#/hoeren?tab=videos&film=a%22b')).toBe('');
    expect(filmFromHash('#/hoeren?tab=videos&film=%E0%A4%A')).toBe('');
  });
});

describe('the new collections', () => {
  it('Nature, Mountains, Travel, Documentaries are hand-picked lists with safe ids and no double', () => {
    for (const [id, l] of [['natur', NATUR], ['berge', BERGE], ['reisen', REISEN], ['doku', DOKUS]]) {
      expect(ARTEN.find((a) => a.id === id).ids).toBe(l);
      expect(l.length).toBeGreaterThanOrEqual(4);
      expect(new Set(l).size).toBe(l.length);
      expect(l.every((x) => okFilmId(x) === x)).toBe(true);
    }
  });
  it('«All» holds every hand-picked film once', () => {
    const all = ARTEN.find((a) => a.id === 'alle').ids;
    expect(new Set(all).size).toBe(all.length);
    for (const x of [...KLASSIKER, ...TRICK, ...NATUR, ...BERGE, ...REISEN, ...DOKUS]) expect(all).toContain(x);
  });
  it('a hand-picked list is asked as one page with all its films, still without adult subjects', () => {
    const u = new URL(filmUrl('natur'));
    expect(u.searchParams.get('rows')).toBe(String(NATUR.length));
    expect(queryOf('berge')).toContain('-collection:nsfw');
    expect(queryOf('reisen')).toContain('identifier:(');
  });
});
