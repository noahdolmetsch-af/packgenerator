/**
 * «Hörbücher» on Hören (Noah 19.12.2026 «3a und weiter ausbauen»): free audiobooks of LibriVox (read by volunteers, the texts are in the public
 * domain), played chapter by chapter in the player of Hören. The books are found through the free Internet Archive, where LibriVox keeps them
 * (archive.org: no account, no key; only the search word goes out). Pure rules, tested in tests/hoeren-buecher.test.js.
 *
 * - Shelves: «Popular in German», «Adventure and travel», «In English: adventure», and a search by title or author (German or English).
 * - A book opens to its chapters; «Listen» starts where you stopped (the chapter, and in it the place, as with an episode); at the end of a chapter
 *   the next one starts by itself.
 * - «My audiobooks»: books you starred, in the setting `hoeren` (field `books`, in the backup). The chapter you are at stays on this device
 *   (db.meta BOOKPOS_KEY, like the place in an episode).
 */

export const ARCHIVE = 'https://archive.org';
export const BOOKPOS_KEY = 'hoeren.bookpos';
export const BOOKS_CACHE = 'hoeren.books.cache';
export const CACHE_HOURS = 24;
export const MAX_BOOKS = 60;
export const ROWS = 12;

/** The shelves: key, English name for t(), the query and the language. */
export const BOOK_SHELVES = [
  { id: 'beliebt', name: 'Popular in German', q: '', lang: 'deu' },
  { id: 'abenteuer', name: 'Adventure and travel', q: '(Abenteuer OR Reise OR Berge OR Alpen OR Wildnis OR Expedition)', lang: 'deu' },
  { id: 'adventure', name: 'In English: adventure', q: 'subject:(adventure OR travel OR exploration)', lang: 'eng' },
];
export const LANGS = ['deu', 'eng'];

/** A search word as a safe part of the query: letters (also umlauts), digits and spaces only, at most 6 words. */
export function cleanWords(raw) {
  return String(raw ?? '')
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1)
    .slice(0, 6)
    .join(' ');
}

/** The query for archive.org: LibriVox, one language, optionally more words. */
export function queryOf(q, lang = 'deu') {
  const parts = ['collection:librivoxaudio', `language:${LANGS.includes(lang) ? lang : 'deu'}`];
  if (q) parts.push(q);
  return parts.join(' AND ');
}
/** A search by title or author for what you typed. */
export const searchQuery = (raw) => {
  const w = cleanWords(raw);
  return w ? `(title:(${w}) OR creator:(${w}))` : '';
};

/** The address of a search in the archive (most listened to first). */
export function searchUrl(q, lang = 'deu', rows = ROWS) {
  const p = new URLSearchParams({ q: queryOf(q, lang), rows: String(rows), output: 'json' });
  for (const f of ['identifier', 'title', 'creator', 'runtime']) p.append('fl[]', f);
  p.append('sort[]', 'downloads desc');
  return `${ARCHIVE}/advancedsearch.php?${p}`;
}
export const metaUrl = (id) => `${ARCHIVE}/metadata/${encodeURIComponent(id)}`;
export const detailsUrl = (id) => `${ARCHIVE}/details/${encodeURIComponent(id)}`;
export const fileUrl = (id, name) => `${ARCHIVE}/download/${encodeURIComponent(id)}/${name.split('/').map(encodeURIComponent).join('/')}`;

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", auml: 'ä', ouml: 'ö', uuml: 'ü', Auml: 'Ä', Ouml: 'Ö', Uuml: 'Ü', szlig: 'ß', eacute: 'é', egrave: 'è' };
/** Text of the archive: entities decoded, tags and extra spaces out, cut to max. */
export function plain(raw, max = 120) {
  const s = (Array.isArray(raw) ? raw.join(', ') : String(raw ?? ''))
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#\d+|[a-zA-Z]+);/g, (m, e) => (e[0] === '#' ? String.fromCodePoint(Number(e.slice(1))) : (ENT[e] ?? m)))
    .replace(/\s+/g, ' ')
    .trim();
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
}

/** «7:20:52» or «08:28:34» → minutes (0 when unknown). */
export function minutesOf(runtime) {
  const p = String(runtime ?? '').trim().split(':').map(Number);
  if (!p.length || p.some((n) => !Number.isFinite(n))) return 0;
  const sec = p.reduce((a, n) => a * 60 + n, 0);
  return Math.round(sec / 60);
}

/** A hit of the archive as our book; null without an id or title. */
export function bookFrom(doc) {
  const id = String(doc?.identifier ?? '');
  const title = plain(doc?.title, 140);
  if (!/^[\w.-]{2,100}$/.test(id) || !title) return null;
  return { id, title, author: plain(doc?.creator, 80), min: minutesOf(doc?.runtime) };
}
export const booksFrom = (answer) => {
  const out = [];
  for (const d of answer?.response?.docs ?? []) {
    const b = bookFrom(d);
    if (b && !out.some((x) => x.id === b.id)) out.push(b);
  }
  return out;
};

/** «54:30» or «1:02:03» or seconds → seconds. */
export function secondsOf(len) {
  if (typeof len === 'number') return Math.round(len);
  const s = String(len ?? '').trim();
  if (/^\d+(\.\d+)?$/.test(s)) return Math.round(Number(s));
  const p = s.split(':').map(Number);
  return p.length > 1 && p.every(Number.isFinite) ? p.reduce((a, n) => a * 60 + n, 0) : 0;
}

/**
 * The chapters of a book from the archive's metadata: the 64 kbit MP3 files (the ones LibriVox makes for listening), in the order of their
 * track number or name; title and length of each. Falls back to any MP3 when a book has no 64 kbit files.
 */
export function chaptersFrom(meta) {
  const files = Array.isArray(meta?.files) ? meta.files : [];
  let mp3 = files.filter((f) => /_64kb\.mp3$/i.test(f?.name ?? ''));
  if (!mp3.length) mp3 = files.filter((f) => /\.mp3$/i.test(f?.name ?? ''));
  const id = String(meta?.metadata?.identifier ?? '');
  const track = (f) => Number.parseInt(String(f.track ?? '').split('/')[0], 10);
  return mp3
    .map((f) => ({ f, n: track(f) }))
    .sort((a, b) => (Number.isFinite(a.n) && Number.isFinite(b.n) ? a.n - b.n : 0) || a.f.name.localeCompare(b.f.name, 'en', { numeric: true }))
    .map(({ f }, i) => ({ n: i + 1, title: plain(f.title, 120) || `${i + 1}`, sec: secondsOf(f.length), url: id ? fileUrl(id, f.name) : '' }))
    .filter((c) => c.url);
}

/**
 * The chapters as items of the player, chained: each knows the one after it (`after`), so the next starts by itself at the end.
 * show: the line under the title (already written: book and author).
 */
export function chapterItems(book, chapters, show) {
  const items = chapters.map((c) => ({ id: `book-${book.id}-${c.n}`, title: c.title, show, audio: c.url, sec: c.sec, link: detailsUrl(book.id), book: book.id, chapter: c.n, chapters: chapters.length, bookTitle: book.title, author: book.author, after: null }));
  for (let i = 0; i < items.length - 1; i++) items[i].after = items[i + 1];
  return items;
}

/** The chapter to start with: the one you are at (kept per book), else the first. */
export const startChapter = (pos, bookId, count) => {
  const n = Number(pos?.[bookId]?.ch) || 1;
  return n >= 1 && n <= count ? n : 1;
};

/** Keep the chapter you are at (newest first, at most MAX_BOOKS books). */
export function keepBookPos(all, book, ch, now = Date.now()) {
  const next = { ...(all && typeof all === 'object' ? all : {}) };
  next[book.id] = { ch, title: String(book.title ?? '').slice(0, 140), author: String(book.author ?? '').slice(0, 80), at: now };
  return Object.fromEntries(Object.entries(next).sort((a, b) => (b[1]?.at ?? 0) - (a[1]?.at ?? 0)).slice(0, MAX_BOOKS));
}
/** The books you are listening to (newest first): [{ id, title, author, ch }]. */
export const goingOn = (pos, n = 6) =>
  Object.entries(pos && typeof pos === 'object' ? pos : {})
    .filter(([id, v]) => /^[\w.-]{2,100}$/.test(id) && v?.title)
    .sort((a, b) => (b[1].at ?? 0) - (a[1].at ?? 0))
    .slice(0, n)
    .map(([id, v]) => ({ id, title: v.title, author: v.author ?? '', ch: Number(v.ch) || 1 }));

/** My audiobooks of a stored state, cleaned (used by hoeren.js stateOf). */
export function booksOf(raw) {
  const out = [];
  for (const x of Array.isArray(raw?.books) ? raw.books : []) {
    const b = bookFrom({ identifier: x?.id, title: x?.title, creator: x?.author });
    if (b && !out.some((y) => y.id === b.id)) out.push({ ...b, min: Number(x?.min) || 0 });
  }
  return { books: out.slice(0, MAX_BOOKS) };
}
export const isMyBook = (st, id) => (st.books ?? []).some((b) => b.id === id);
export function withBook(st, b, on) {
  const rest = (st.books ?? []).filter((x) => x.id !== b.id);
  return { ...st, books: on ? [{ id: b.id, title: b.title, author: b.author ?? '', min: b.min ?? 0 }, ...rest].slice(0, MAX_BOOKS) : rest };
}

/** «7 h 21 min» / «45 min» (empty when unknown). */
export const hoursOf = (min) => (!min ? '' : min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}` : `${min} min`);
