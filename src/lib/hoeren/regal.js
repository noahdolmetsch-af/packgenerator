/**
 * «Bücherregal» on Hören › Audiobooks (Hörbuch-Idee 2, Noah 22.12.2026: «Drei Fächer», «Nur Daumen», «Am Ende, still», «Eine Zeile oben»,
 * «Oben im Reiter Hörbücher»): your audiobooks in three compartments instead of the one list «My audiobooks».
 *
 * - «Listening» (going): the books you are in, from the chapter kept on this device (db.meta BOOKPOS_KEY, buecher.js goingOn).
 * - «Want to hear» (want): the books you starred and have not started.
 * - «Heard» (done): after the last chapter a book moves here by itself, without a question (player.svelte.js); a thumb up or down is all
 *   it keeps. A heard book you start again stands under «Listening» too, until its end.
 *
 * The books stay in the setting `hoeren`, field `books` (in the backup), each { id, title, author, min } and for a heard one
 * also shelf 'done', doneAt (the day), at (the time) and thumb (1 or -1). One line on top counts the year («2026: 4 heard · 31 h»).
 * Pure rules, tested in tests/hoeren-regal.test.js.
 */

export const SHELVES = ['going', 'want', 'done'];
/** How many books the shelf keeps (the heard ones count for the year, so more than the chapters kept on the device). */
export const MAX_SHELF = 500;
const GOING_MAX = 20;

const okId = (id) => typeof id === 'string' && /^[\w.-]{2,100}$/.test(id);
const isDone = (b) => b?.shelf === 'done';

/** The heard part of a stored book, cleaned (only what is set, so a starred book stays { id, title, author, min }). */
export function shelfPart(x) {
  if (!isDone(x)) return {};
  const out = { shelf: 'done' };
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(x.doneAt ?? ''))) out.doneAt = x.doneAt;
  if (Number(x.at) > 0) out.at = Number(x.at);
  if (x.thumb === 1 || x.thumb === -1) out.thumb = x.thumb;
  return out;
}

/** The three compartments: { going, want, done }, each a list of books for BookRow. */
export function shelvesOf(st, pos, goingList = []) {
  const books = Array.isArray(st?.books) ? st.books : [];
  const byId = new Map(books.map((b) => [b.id, b]));
  const going = goingList
    .filter((g) => okId(g.id))
    .filter((g) => {
      const b = byId.get(g.id);
      // a heard book you started again: «Listening» once you play it after its end
      return !isDone(b) || (Number(pos?.[g.id]?.at) || 0) > (Number(b.at) || 0);
    })
    .slice(0, GOING_MAX)
    .map((g) => {
      const b = byId.get(g.id);
      return b ? { id: b.id, title: b.title, author: b.author ?? '', min: b.min ?? 0 } : { id: g.id, title: g.title, author: g.author ?? '', min: 0 };
    });
  const goingIds = new Set(going.map((g) => g.id));
  const want = books.filter((b) => !isDone(b) && !goingIds.has(b.id));
  const done = books.filter(isDone).sort((a, b) => (Number(b.at) || 0) - (Number(a.at) || 0));
  return { going, want, done };
}

/** The compartment to show first: where something is, in the order of the shelf. */
export const firstShelf = (sh) => SHELVES.find((k) => sh[k]?.length) ?? 'going';

/** Put a book under «Heard» (after its last chapter or by hand); a book not on the shelf yet is added. The thumb stays. */
export function withDone(st, b, day, now = Date.now()) {
  const books = Array.isArray(st?.books) ? st.books : [];
  const old = books.find((x) => x.id === b.id);
  const entry = {
    id: b.id,
    title: String(old?.title ?? b.title ?? '').slice(0, 140),
    author: String(old?.author ?? b.author ?? '').slice(0, 80),
    min: old?.min || b.min || 0,
    shelf: 'done',
    doneAt: day,
    at: now,
    ...(old?.thumb === 1 || old?.thumb === -1 ? { thumb: old.thumb } : {}),
  };
  return { ...st, books: [entry, ...books.filter((x) => x.id !== b.id)].slice(0, MAX_SHELF) };
}

/** Back under «Want to hear» (the heard part goes). */
export function withWant(st, b) {
  const books = Array.isArray(st?.books) ? st.books : [];
  const old = books.find((x) => x.id === b.id);
  const entry = { id: b.id, title: old?.title ?? b.title, author: old?.author ?? b.author ?? '', min: old?.min || b.min || 0 };
  return { ...st, books: [entry, ...books.filter((x) => x.id !== b.id)].slice(0, MAX_SHELF) };
}

/** Thumb up (1) or down (-1) for a heard book; the same again takes it away. */
export function withThumb(st, id, v) {
  const books = Array.isArray(st?.books) ? st.books : [];
  return {
    ...st,
    books: books.map((b) => {
      if (b.id !== id || !isDone(b)) return b;
      const { thumb, ...rest } = b;
      return thumb === v || (v !== 1 && v !== -1) ? rest : { ...rest, thumb: v };
    }),
  };
}

/** The heard books of a year: { n, min, known } (known: every one has a length, so the hours are true). */
export function yearOf(st, year) {
  const done = (Array.isArray(st?.books) ? st.books : []).filter((b) => isDone(b) && String(b.doneAt ?? '').startsWith(`${year}-`));
  return { n: done.length, min: done.reduce((s, b) => s + (Number(b.min) || 0), 0), known: done.every((b) => Number(b.min) > 0) };
}

/** The last chapter of a book ended: it goes under «Heard». */
export const isLastChapter = (e) => !!e?.book && Number(e.chapters) > 0 && Number(e.chapter) >= Number(e.chapters);

/** The books for «Favourites» on Hören: the starred ones still to hear, and the heard ones with a thumb up (not every heard book). */
export const favBooks = (st) => (Array.isArray(st?.books) ? st.books : []).filter((b) => !isDone(b) || b.thumb === 1);
