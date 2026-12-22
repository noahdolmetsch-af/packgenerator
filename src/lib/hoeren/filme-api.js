/**
 * «Freie Filme» on Hören: asks the free Internet Archive for one page of a place (filme.js builds the address). The first page of each place
 * (without a search word) is kept for a few hours on this device (db.meta FILME_CACHE, not in the backup), so the part opens at once and also
 * shows the last answer without connection. The pictures and the player come from archive.org after the tap, never before.
 */
import { db } from '../db.js';
import { filmUrl, pageFrom, artOf, addFilms, FILME_CACHE, FILME_HOURS, PAGE_ROWS, MAX_PAGES } from './filme.js';

async function ask(url, ms = 15000) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal, headers: { accept: 'application/json' } });
    if (!r.ok) throw new Error(String(r.status));
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}

/** One page of a place (and a search word): { films, total, page, done }. Throws when the archive does not answer. */
export async function filmPage(artId, { word = '', page = 1 } = {}) {
  const a = artOf(artId);
  const body = await ask(filmUrl(artId, { word, page }));
  const { films, total } = pageFrom(body, word ? null : a.ids);
  const listOnly = !!a.ids?.length && !a.coll && !word;
  return { films, total, page, done: listOnly || !films.length || page * PAGE_ROWS >= total || page >= MAX_PAGES };
}

/** The first page of a place without a word: from the cache (fresh) or the archive; { films, total, page, done, stale }. */
export async function firstFilms(artId, { force = false } = {}) {
  let all = {};
  try {
    all = (await db.meta.get(FILME_CACHE))?.value ?? {};
  } catch {
    /* no cache */
  }
  const hit = all[artId];
  if (!force && hit?.at && Date.now() - hit.at < FILME_HOURS * 3600e3) return { ...hit.page, stale: false };
  try {
    const p = await filmPage(artId, { page: 1 });
    db.meta.put({ key: FILME_CACHE, value: { ...all, [artId]: { at: Date.now(), page: p } } }).catch(() => {});
    return { ...p, stale: false };
  } catch (e) {
    if (hit?.page) return { ...hit.page, stale: true };
    throw e;
  }
}

/** The next page: the state { films, page, total, done } with the next films added. */
export async function moreFilms(artId, state, { word = '' } = {}) {
  const p = await filmPage(artId, { word, page: (state.page ?? 1) + 1 });
  return { films: addFilms(state.films, p.films), page: p.page, total: p.total, done: p.done };
}
