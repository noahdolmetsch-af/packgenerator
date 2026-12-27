/**
 * «Favoriten» on Hören (Noah 20.12.2026 «zudem müssen wir einen Ort schaffen, an dem die Favoriten landen»): one tab where everything you
 * starred or kept in Hören lands: saved episodes, favourite shows, audiobooks, bookmarks (schlaf.js), stations, videos and exercises. The lists themselves stay where
 * they were (setting `hoeren`, the backup carries them); this file adds the star of the exercises (field `exfavs`) and counts.
 */

import { favBooks } from './regal.js';

export const EXFAVS_MAX = 40;
const ID = /^[\w-]{2,40}$/;

/** The starred exercises (ids, newest first), cleaned. */
export function exfavsOf(raw) {
  const out = [];
  for (const x of Array.isArray(raw?.exfavs) ? raw.exfavs : []) {
    const id = String(x ?? '');
    if (ID.test(id) && !out.includes(id)) out.push(id);
  }
  return { exfavs: out.slice(0, EXFAVS_MAX) };
}
export const isExFav = (st, id) => (st.exfavs ?? []).includes(id);
/** Star an exercise (it stands first) or take it off. */
export function withExFav(st, id, on) {
  if (!ID.test(String(id ?? ''))) return st;
  const rest = (st.exfavs ?? []).filter((x) => x !== id);
  return { ...st, exfavs: on ? [id, ...rest].slice(0, EXFAVS_MAX) : rest };
}

/** How many favourites there are per group, and in all (the tab name and the empty state use it). */
export function favCounts(st) {
  const saved = Object.values(st.marks ?? {}).filter((m) => m?.s === 'saved' && m.e).length;
  const c = { saved, shows: (st.favs ?? []).length, books: favBooks(st).length, stations: (st.stations ?? []).length, videos: (st.videos ?? []).length, films: (st.films ?? []).length, exercises: (st.exfavs ?? []).length, bookmarks: (st.bookmarks ?? []).length };
  return { ...c, all: Object.values(c).reduce((a, b) => a + b, 0) };
}

/** The address that shows a video of yours in the tab Videos and plays it there. */
export const watchHref = (id) => `#/hoeren?tab=videos&watch=${encodeURIComponent(id)}`;
/** The id from such an address, or ''. */
export function watchOf(hash) {
  const m = String(hash ?? '').match(/[?&]watch=([\w-]{2,40})/);
  return m ? m[1] : '';
}
