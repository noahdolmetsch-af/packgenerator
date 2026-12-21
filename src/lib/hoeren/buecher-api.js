/**
 * «Hörbücher» on Hören: asks the free Internet Archive for a book's chapters (only the book's id goes out). The list and the shelves of the
 * big page: katalog-api.js.
 */
import { metaUrl, chaptersFrom, chapterItems } from './buecher.js';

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

const items = new Map();
/** A book's chapters as items of the player (chained), asked once per book while the app is open. */
export async function bookItems(b) {
  if (items.has(b.id)) return items.get(b.id);
  const list = chapterItems(b, await chaptersOf(b.id), [b.title, b.author].filter(Boolean).join(' · '));
  if (list.length) items.set(b.id, list);
  return list;
}
