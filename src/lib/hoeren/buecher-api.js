/**
 * «Hörbücher» on Hören: asks the free Internet Archive for LibriVox audiobooks (search and a book's chapters). Only the search word or the
 * book's id goes out. The shelves are kept for a day on this device (db.meta BOOKS_CACHE, not in the backup), so the tab opens at once.
 */
import { db } from '../db.js';
import { BOOK_SHELVES, BOOKS_CACHE, CACHE_HOURS, searchUrl, metaUrl, booksFrom, chaptersFrom } from './buecher.js';

async function ask(url, ms = 12000) {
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

/** Books for a query and a language. */
export const findBooks = async (q, lang) => booksFrom(await ask(searchUrl(q, lang)));

/** The shelves, from the day's cache or fresh. { byShelf: { id: [book] }, stale }. Throws only when nothing is there at all. */
export async function bookShelves({ force = false } = {}) {
  let cache = null;
  try {
    cache = (await db.meta.get(BOOKS_CACHE))?.value ?? null;
  } catch {
    /* no cache */
  }
  if (!force && cache?.at && Date.now() - cache.at < CACHE_HOURS * 3600e3) return { byShelf: cache.byShelf, stale: false };
  try {
    const lists = await Promise.all(BOOK_SHELVES.map((s) => findBooks(s.q, s.lang)));
    const byShelf = Object.fromEntries(BOOK_SHELVES.map((s, i) => [s.id, lists[i]]));
    db.meta.put({ key: BOOKS_CACHE, value: { at: Date.now(), byShelf } }).catch(() => {});
    return { byShelf, stale: false };
  } catch (e) {
    if (cache?.byShelf) return { byShelf: cache.byShelf, stale: true };
    throw e;
  }
}

/** The chapters of a book (a few seconds; the archive answers with the list of its files). */
export const chaptersOf = async (id) => chaptersFrom(await ask(metaUrl(id), 15000));
