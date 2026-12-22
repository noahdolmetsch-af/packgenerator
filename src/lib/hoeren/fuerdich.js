/**
 * «Für dich» and the place of the tour (Hörbuch-Idee 4, Noah 22.12.2026: «Eigenes Regal 'Für dich' oben», «Auch dieselbe Stimme»,
 * «Daumen hoch und Gehört», «Ort zuerst, dann Art»).
 *
 * - «Für dich»: a shelf on top of Hören › Audiobooks with books like the ones you liked. It learns from the books on your shelf with a thumb up
 *   and from the heard ones (a heard book with a thumb down does not count, and keeps its author and its voice away). «Like» means the same
 *   author, the same voice (where LibriVox names it in the text of the book: «Read by …») and the same kind (katalog.js ARTEN, from the
 *   keywords of the book). Books already on your shelf never come again.
 * - The tour shelf (idea 1) first looks for books about the place of the tour (trip.place.name) and its region (the Alps, its country), then the
 *   kind of the tour fills it.
 *
 * Only names, kinds and place words go to the Internet Archive, never your shelf. Pure rules, tested in tests/hoeren-fuerdich.test.js; the
 * archive: fuerdich-api.js.
 */
import { ARCHIVE, cleanWords, plain } from './buecher.js';
import { ARTEN, langOf } from './katalog.js';

export const SEEDS_MAX = 6; // the newest liked books it learns from
export const FOR_YOU_MAX = 12;
export const HITS_ROWS = 12;
export const FOR_YOU_CACHE = 'hoeren.books.foryou';
export const BOOK_META_CACHE = 'hoeren.books.meta';
export const PLACE_CACHE = 'hoeren.books.place';
export const CACHE_HOURS = 24;
export const META_MAX = 200;

const isDone = (b) => b?.shelf === 'done';
const books = (st) => (Array.isArray(st?.books) ? st.books : []);

/** The books it learns from: a thumb up, or heard without a thumb down; the newest first, at most SEEDS_MAX. */
export function seedsOf(st) {
  return books(st)
    .filter((b) => b.thumb === 1 || (isDone(b) && b.thumb !== -1))
    .sort((a, b) => (Number(b.at) || 0) - (Number(a.at) || 0))
    .slice(0, SEEDS_MAX);
}
/** The books with a thumb down: their author and their voice stay away. */
export const dislikedOf = (st) => books(st).filter((b) => b.thumb === -1);

const NO_VOICE = /various|verschiedene|librivox|volunteer|freiwillig|group|gruppe/i;
/** The voice of a book from its text on the archive: «Read by X.», «Read in German by X.», «Gelesen von X.»; '' when unclear. */
export function readerOf(description) {
  const s = plain(description, 4000);
  const m = /\bRead(?:\s+in\s+[A-Za-z]+)?\s+by\s+([^.;:()\n]{2,60}?)\s*(?:[.;:(]|$)/i.exec(s) ?? /\bGelesen\s+von\s+([^.;:()\n]{2,60}?)\s*(?:[.;:(]|$)/i.exec(s);
  const name = cleanWords(m?.[1] ?? '').replace(/\s+(and|und)\s+.*$/i, '');
  return name && !NO_VOICE.test(name) && name.split(' ').length <= 5 ? name : '';
}

/** The keyword lists of the kinds, read from their queries (subject:(a OR b …)), so there is one list. */
const KIND_WORDS = ARTEN.map((a) => {
  const m = /subject:\(([^)]*)\)/.exec(a.q);
  return { id: a.id, words: new Set((m?.[1] ?? '').split(/\s+OR\s+/).map((w) => w.replace(/["\\]/g, '').trim().toLowerCase()).filter(Boolean)) };
});
/** The kinds of a book from its keywords (subject, a list or «a; b; c»). */
export function kindsOf(subject) {
  const words = (Array.isArray(subject) ? subject : String(subject ?? '').split(/[;,]/)).map((w) => String(w).trim().toLowerCase()).filter(Boolean);
  return KIND_WORDS.filter((k) => words.some((w) => k.words.has(w))).map((k) => k.id);
}

/** What the archive says about a book (its /metadata answer), as much as «Für dich» needs: { author, reader, kinds }. */
export function bookMetaFrom(answer) {
  const m = answer?.metadata ?? {};
  return { author: plain(m.creator, 80), reader: readerOf(m.description), kinds: kindsOf(m.subject) };
}

/** Counts names, most first. */
function ranked(list) {
  const n = new Map();
  for (const x of list) if (x) n.set(x, (n.get(x) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
}

/**
 * What you like, from the seeds and what the archive says about them (meta: { [id]: { author, reader, kinds } }):
 * { authors, readers, kinds, noAuthors, noReaders } (at most two of each to ask for; the thumb-down ones never).
 */
export function tasteOf(seeds, disliked, meta = {}) {
  const noAuthors = new Set(disliked.map((b) => meta[b.id]?.author || b.author).filter(Boolean));
  const noReaders = new Set(disliked.map((b) => meta[b.id]?.reader).filter(Boolean));
  const authors = ranked(seeds.map((b) => meta[b.id]?.author || b.author)).filter((a) => !noAuthors.has(a));
  const readers = ranked(seeds.map((b) => meta[b.id]?.reader)).filter((r) => !noReaders.has(r));
  const kinds = ranked(seeds.flatMap((b) => meta[b.id]?.kinds ?? []));
  return { authors: authors.slice(0, 2), readers: readers.slice(0, 2), kinds: kinds.slice(0, 2), noAuthors: [...noAuthors], noReaders: [...noReaders] };
}

const phrase = (name) => `"${cleanWords(name)}"`;
const okName = (name) => !!cleanWords(name);
const lang = (l) => (l && l !== 'all' ? ` AND language:${langOf(l).id}` : '');

/** The questions to the archive, in their order (author, voice, kind): [{ why: 'author'|'reader'|'kind', names, q }]. */
export function tasteQueries(taste, l) {
  const base = `collection:librivoxaudio${lang(l)}`;
  const out = [];
  const authors = taste.authors.filter(okName);
  if (authors.length) out.push({ why: 'author', names: authors, q: `${base} AND creator:(${authors.map(phrase).join(' OR ')})` });
  const readers = taste.readers.filter(okName);
  if (readers.length) out.push({ why: 'reader', names: readers, q: `${base} AND description:(${readers.map((r) => phrase(`by ${r}`)).join(' OR ')})` });
  const kinds = taste.kinds.map((id) => ARTEN.find((a) => a.id === id)).filter(Boolean);
  if (kinds.length) out.push({ why: 'kind', names: kinds.map((k) => k.id), q: `${base} AND (${kinds.map((k) => k.q).join(' OR ')})` });
  return out;
}

/** The address of one question (the most listened first). */
export function hitsUrl(q, rows = HITS_ROWS) {
  const p = new URLSearchParams({ q, rows: String(rows), page: '1', output: 'json' });
  for (const x of ['identifier', 'title', 'creator', 'runtime']) p.append('fl[]', x);
  p.append('sort[]', 'downloads desc');
  return `${ARCHIVE}/advancedsearch.php?${p}`;
}

/**
 * The shelf «Für dich» from the answers ([{ why, names, books }] in the order of tasteQueries): the author's books first, then the voice's,
 * then the kind's; without doubles, books on your shelf or by a thumb-down author; at most FOR_YOU_MAX. Each book gets `why`:
 * { k: 'author', name } | { k: 'reader', name } | { k: 'kind', id }.
 */
export function forYouFrom(answers, st, taste) {
  const mine = new Set(books(st).map((b) => b.id));
  const noAuthors = new Set(taste?.noAuthors ?? []);
  const out = [];
  for (const a of answers ?? []) {
    for (const b of a.books ?? []) {
      if (out.length >= FOR_YOU_MAX) break;
      if (!b?.id || mine.has(b.id) || out.some((x) => x.id === b.id) || noAuthors.has(b.author)) continue;
      const why =
        a.why === 'author'
          ? { k: 'author', name: a.names.find((n) => n === b.author) ?? a.names[0] }
          : a.why === 'reader'
            ? { k: 'reader', name: a.names[0] }
            : { k: 'kind', id: a.names[0] };
      out.push({ ...b, why });
    }
  }
  return out;
}

/** What the shelf depends on: the seeds, the thumbs down and the language (a new thumb asks again). */
export const tasteKey = (st, l) =>
  [l, ...seedsOf(st).map((b) => `${b.id}:${b.thumb ?? 0}`), '|', ...dislikedOf(st).map((b) => b.id)].join(',');

// ── the place of the tour ──

/** Words of a place that say nothing about it. */
const NOT_A_PLACE = new Set(
  'tour touren runde rundtour velotour veloreise bikepacking ausfahrt fahrt ride trip loop gravel mtb ski skitour wanderung hike tag tage etappe wochenende weekend nach über ueber von und mit the and to from via start ziel bahnhof hbf'.split(
    ' ',
  ),
);

/** The place words of a tour (trip.place.name, else nothing; «Engadin, Graubünden» → ['Engadin', 'Graubünden']), at most 4. */
export function placeWords(trip) {
  const name = typeof trip?.place === 'string' ? trip.place : (trip?.place?.name ?? '');
  const out = [];
  for (const w of cleanWords(String(name).replace(/[-–→/,]/g, ' ')).split(' ')) {
    if (w.length >= 4 && !NOT_A_PLACE.has(w.toLowerCase()) && !/^\d/.test(w) && !out.includes(w)) out.push(w);
  }
  return out.slice(0, 4);
}

const LOCALE = { deu: 'de', eng: 'en', fre: 'fr', spa: 'es', ita: 'it' };
const ALPS = { de: 'Alpen', en: 'Alps', fr: 'Alpes', es: 'Alpes', it: 'Alpi' };
/** Is a point in the Alps (a rough box: south of Munich to north of Milan, Lyon to Vienna)? */
export const inAlps = (lat, lon) => Number(lat) >= 45.4 && Number(lat) <= 47.9 && Number(lon) >= 5.5 && Number(lon) <= 16.5;

/** The region of a tour in the language of the books (the card said «Alpen, Schweiz, Meer»): the Alps when it lies there, then its country (none: Switzerland). */
export function regionWords(trip, l = 'deu') {
  const loc = LOCALE[l] ?? 'de';
  const out = [];
  const p = trip?.place;
  if (p && typeof p === 'object' && inAlps(p.lat, p.lon)) out.push(ALPS[loc]);
  const code = /^[A-Za-z]{2}$/.test(String(trip?.country ?? '')) ? String(trip.country).toUpperCase() : 'CH';
  try {
    const name = new Intl.DisplayNames([loc], { type: 'region' }).of(code);
    if (name && name !== code) out.push(name);
  } catch {
    /* no names in this browser */
  }
  return out;
}

/** All words for the tour shelf: the place first, then its region; at most 6. */
export const tourWords = (trip, l) => [...new Set([...placeWords(trip), ...regionWords(trip, l)])].slice(0, 6);

/** The question for books about the place: the words in the title or the keywords (not in the long text, it finds too much). */
export function placeQuery(words, l) {
  const w = words.map((x) => cleanWords(x)).filter(Boolean).map((x) => (x.includes(' ') ? `"${x}"` : x));
  if (!w.length) return '';
  const or = w.join(' OR ');
  return `collection:librivoxaudio${lang(l)} AND (title:(${or}) OR subject:(${or}))`;
}

/** The books about the place before the ones about its region (a title or author with a place word first). */
export function placeOrder(books, place) {
  const words = place.map((w) => w.toLowerCase());
  const hit = (b) => words.some((w) => `${b.title} ${b.author}`.toLowerCase().includes(w));
  return [...(books ?? []).filter(hit), ...(books ?? []).filter((b) => !hit(b))];
}

/** The tour shelf (4: place first, then kind): the place's books, then the kind's ones not already there. Each keeps `place` true or not. */
export function placeFirst(placeBooks, kindBooks) {
  const seen = new Set();
  const out = [];
  for (const [list, place] of [
    [placeBooks, true],
    [kindBooks, false],
  ]) {
    for (const b of list ?? []) {
      if (!b?.id || seen.has(b.id)) continue;
      seen.add(b.id);
      out.push({ ...b, place });
    }
  }
  return out;
}
