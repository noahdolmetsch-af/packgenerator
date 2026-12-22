/**
 * «Für dich» and the place of the tour (fuerdich.js): asks the free Internet Archive. What the archive says about your liked books (author,
 * voice, kinds) and the answers are kept on this device (db.meta, not in the backup: they come again from the archive), the answers for a day.
 * Only names, kinds and place words go out, never your shelf.
 */
import { db } from '../db.js';
import { metaUrl, booksFrom } from './buecher.js';
import {
  seedsOf,
  dislikedOf,
  bookMetaFrom,
  tasteOf,
  tasteQueries,
  hitsUrl,
  forYouFrom,
  tasteKey,
  placeQuery,
  FOR_YOU_CACHE,
  BOOK_META_CACHE,
  PLACE_CACHE,
  CACHE_HOURS,
  META_MAX,
} from './fuerdich.js';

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
const kept = async (key) => {
  try {
    return (await db.meta.get(key))?.value ?? null;
  } catch {
    return null;
  }
};
const keep = (key, value) => db.meta.put({ key, value }).catch(() => {});
const fresh = (x) => x?.at && Date.now() - x.at < CACHE_HOURS * 3600e3;

/** Author, voice and kinds of these books, from the device or the archive (a book the archive does not answer for is left out). */
async function metaOf(list) {
  const all = (await kept(BOOK_META_CACHE)) ?? {};
  const want = list.filter((b) => !all[b.id]);
  const got = await Promise.all(want.map((b) => ask(metaUrl(b.id)).then(bookMetaFrom, () => null)));
  let changed = false;
  want.forEach((b, i) => {
    if (got[i]) {
      all[b.id] = got[i];
      changed = true;
    }
  });
  if (changed) {
    const ids = Object.keys(all);
    const trimmed = ids.length > META_MAX ? Object.fromEntries(ids.slice(-META_MAX).map((id) => [id, all[id]])) : all;
    keep(BOOK_META_CACHE, trimmed);
  }
  return all;
}

/**
 * The shelf «Für dich» for your shelf (st) in a language: { books, stale } ([] without liked books). From the day's answer on this device
 * when nothing changed; a new thumb asks again. Throws only when nothing is there at all.
 */
export async function forYou(st, lang, { force = false } = {}) {
  const seeds = seedsOf(st);
  if (!seeds.length) return { books: [], stale: false };
  const key = tasteKey(st, lang);
  const old = await kept(FOR_YOU_CACHE);
  if (!force && old?.key === key && fresh(old)) return { books: old.books, stale: false };
  try {
    const disliked = dislikedOf(st).slice(0, 4);
    const meta = await metaOf([...seeds, ...disliked]);
    const taste = tasteOf(seeds, disliked, meta);
    const qs = tasteQueries(taste, lang);
    const answers = await Promise.all(qs.map((x) => ask(hitsUrl(x.q)).then((a) => ({ ...x, books: booksFrom(a) }))));
    const books = forYouFrom(answers, st, taste);
    keep(FOR_YOU_CACHE, { key, at: Date.now(), books });
    return { books, stale: false };
  } catch (e) {
    if (old?.books?.length) return { books: old.books, stale: true };
    throw e;
  }
}

/** Books about the place of a tour (its words), for a day on this device: [book]. [] without words or when the archive does not answer. */
export async function placeBooks(words, lang) {
  const q = placeQuery(words, lang);
  if (!q) return [];
  const all = (await kept(PLACE_CACHE)) ?? {};
  if (fresh(all[q])) return all[q].books;
  try {
    const books = booksFrom(await ask(hitsUrl(q)));
    keep(PLACE_CACHE, { [q]: { at: Date.now(), books } });
    return books;
  } catch {
    return all[q]?.books ?? [];
  }
}
