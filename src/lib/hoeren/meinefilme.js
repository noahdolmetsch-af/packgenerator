/**
 * «Meine Filme» on Hören › Videos › Freie Filme (Noah 23.12.2026 «D»): a star at a free film keeps it under «My films» and in the tab
 * «Favourites». Pure rules; the list lives in the setting `hoeren` (field `films`, carried by the backup) and stores only what the card shows
 * (id, title, maker, year, minutes), never the film itself: the film plays from the archive's own player after the tap. Tested in
 * tests/hoeren-meinefilme.test.js.
 */
import { okFilmId } from './filme.js';

export const MAX_FILMS = 100;

/** The stored films, cleaned: [{ id, title, maker, year, min }], newest first, no doubles. */
export function filmsOf(raw) {
  const out = [];
  for (const x of Array.isArray(raw?.films) ? raw.films : []) {
    const id = okFilmId(x?.id);
    const title = String(x?.title ?? '').replace(/\s+/g, ' ').trim().slice(0, 90);
    if (!id || !title || out.some((y) => y.id === id)) continue;
    const year = Number(x?.year);
    const min = Number(x?.min);
    out.push({
      id,
      title,
      maker: String(x?.maker ?? '').replace(/\s+/g, ' ').trim().slice(0, 60),
      year: Number.isInteger(year) && year >= 1880 && year <= 2100 ? year : 0,
      min: Number.isFinite(min) && min > 0 && min <= 600 ? Math.round(min) : 0,
    });
  }
  return { films: out.slice(0, MAX_FILMS) };
}
export const isFilm = (st, id) => (st.films ?? []).some((f) => f.id === id);

/** Keep a film (it stands first); the same film again is not added twice. */
export function withFilm(st, f) {
  const one = filmsOf({ films: [f] }).films[0];
  if (!one || isFilm(st, one.id)) return st;
  return { ...st, films: [one, ...(st.films ?? [])].slice(0, MAX_FILMS) };
}
/** Own name for a film (the archive's title stays the default). */
export function withFilmRenamed(st, id, title) {
  const name = String(title ?? '').replace(/\s+/g, ' ').trim().slice(0, 90);
  if (!name) return st;
  return { ...st, films: (st.films ?? []).map((f) => (f.id === id ? { ...f, title: name } : f)) };
}
export const withoutFilm = (st, id) => ({ ...st, films: (st.films ?? []).filter((f) => f.id !== id) });

/** The address that plays a kept film in Videos › Freie Filme (from the tab Favourites). */
export const filmHref = (id) => `#/hoeren?tab=videos&src=filme&film=${encodeURIComponent(id)}`;
/** The film id from such an address, or ''. */
export function filmFromHash(hash) {
  const m = /[?&]film=([A-Za-z0-9._%-]{2,160})(?:&|$)/.exec(String(hash ?? ''));
  if (!m) return '';
  try {
    return okFilmId(decodeURIComponent(m[1]));
  } catch {
    return '';
  }
}
