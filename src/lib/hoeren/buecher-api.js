/**
 * «Hörbücher» on Hören: asks the free Internet Archive for a book's chapters (only the book's id goes out). The list and the shelves of the
 * big page: katalog-api.js.
 */
import { metaUrl, chaptersFrom, chapterItems, aboutFrom } from './buecher.js';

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

/** The chapters of a book (a few seconds; the archive answers with the list of its files). */
export const chaptersOf = async (id) => chaptersFrom(await ask(metaUrl(id), 15000));

const books = new Map();
/** A book's chapters as items of the player (chained) and its short text, asked once per book while the app is open: { items, about }. */
export async function bookInfo(b) {
  if (books.has(b.id)) return books.get(b.id);
  const meta = await ask(metaUrl(b.id), 15000);
  const info = { items: chapterItems(b, chaptersFrom(meta), [b.title, b.author].filter(Boolean).join(' · ')), about: aboutFrom(meta) };
  if (info.items.length) books.set(b.id, info);
  return info;
}
/** Only the chapters as items of the player. */
export const bookItems = async (b) => (await bookInfo(b)).items;
