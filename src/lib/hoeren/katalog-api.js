/**
 * «Hörbücher» as a big page: asks the free Internet Archive for one page of the list (katalog.js builds the address). The shelves on top are
 * kept for a day per language on this device (db.meta SHELVES_CACHE, not in the backup), so the tab opens at once and also without connection.
 */
import { db } from '../db.js';
import { catalogUrl, pageFrom, fitsLength, addPage, PAGE_ROWS, SHELF_ROWS, MAX_TOPUP, PAGE_SHELVES, SHELVES_CACHE, SHELVES_HOURS, filtersOf } from './katalog.js';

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

/** One page of the list. */
export const catalogPage = async (f, page = 1, rows = PAGE_ROWS) => pageFrom(await ask(catalogUrl(f, page, rows)));

/**
 * More books for the list: the next page, and with a length chosen as many pages as it takes (at most MAX_TOPUP) until `want` more books fit.
 * state: { books, page, total, done } (books: all loaded; the list shows those that fit). Returns the new state.
 */
export async function loadMore(f, state = { books: [], page: 0, total: 0, done: false }, want = 12) {
  let { books, page, total, done } = state;
  const fitting = () => books.filter((b) => fitsLength(b, f.len)).length;
  const goal = fitting() + want;
  for (let i = 0; i < (f.len ? MAX_TOPUP : 1) && !done; i++) {
    const r = await catalogPage(f, page + 1);
    page += 1;
    total = r.total;
    books = addPage(books, r.books);
    done = !r.books.length || page * PAGE_ROWS >= total;
    if (fitting() >= goal) break;
  }
  return { books, page, total, done };
}

/** The shelves of a language, from the day's cache or fresh: { byShelf: { art: [book] }, stale }. Throws only when nothing is there at all. */
export async function catalogShelves(lang, { force = false } = {}) {
  let all = {};
  try {
    all = (await db.meta.get(SHELVES_CACHE))?.value ?? {};
  } catch {
    /* no cache */
  }
  const cache = all[lang];
  if (!force && cache?.at && Date.now() - cache.at < SHELVES_HOURS * 3600e3) return { byShelf: cache.byShelf, stale: false };
  try {
    const lists = await Promise.all(PAGE_SHELVES.map((art) => catalogPage(filtersOf({ lang, art }), 1, SHELF_ROWS)));
    const byShelf = Object.fromEntries(PAGE_SHELVES.map((art, i) => [art, lists[i].books]));
    db.meta.put({ key: SHELVES_CACHE, value: { ...all, [lang]: { at: Date.now(), byShelf } } }).catch(() => {});
    return { byShelf, stale: false };
  } catch (e) {
    if (cache?.byShelf) return { byShelf: cache.byShelf, stale: true };
    throw e;
  }
}
