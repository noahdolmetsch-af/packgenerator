/**
 * «Hörbücher» as a big page (Noah 21.12.2026 «hörbücher ausbauen … riesige auswahl, filtermöglichkeiten», answer «1-5a»): the whole free
 * LibriVox shelf of the Internet Archive (about 22 000 books, 852 in German), searched by title, author or voice, filtered by language, length
 * and kind, sorted by popular, new or A–Z. The kinds come from the keywords the readers gave their books (subject) and from title words, without
 * a server of ours (answer 2a). German is chosen at the start (3a). Only the search words and the filters go out. Pure rules, tested in
 * tests/hoeren-katalog.test.js; the archive: katalog-api.js.
 * More sources (Noah 21.12.2026, package E): the filter `src` (quellen.js) chooses between the LibriVox books (as before), Old Time Radio of the
 * same archive and the radio plays of the stations and for children as podcast episodes (quellen.js, hoerspiel-api.js).
 */
import { ARCHIVE, cleanWords, booksFrom } from './buecher.js';
import { START_SRC, quelleOf, artenOfSrc, hasGroup } from './quellen.js';

export const PAGE_ROWS = 24;
export const SHELF_ROWS = 10;
export const MAX_TOPUP = 6; // pages asked at most in one go when the length filter leaves too few
export const SHELVES_CACHE = 'hoeren.books.shelves';
export const SHELVES_HOURS = 24;

/** Languages: ISO-3 of the archive; 'all' asks every language. name: English key for t(). */
export const LANG_CHOICES = [
  { id: 'deu', name: 'German' },
  { id: 'eng', name: 'English' },
  { id: 'fre', name: 'French' },
  { id: 'spa', name: 'Spanish' },
  { id: 'ita', name: 'Italian' },
  { id: 'all', name: 'All languages' },
];
export const START_LANG = 'deu';

/**
 * Kinds: what the readers wrote as keywords (subject), in German and English, plus a few title words. Tried on 21.12.2026 against the archive
 * (German books: adventure 33, crime 32, fairy tales 77, children 31, poems 103, Switzerland 48, philosophy 39, humour 54, nature 19, history 34).
 */
export const ARTEN = [
  { id: 'abenteuer', name: 'Adventure and travel', q: '(subject:(abenteuer OR adventure OR reise OR reisen OR travel OR expedition) OR title:(abenteuer OR reise OR reisen))' },
  { id: 'krimi', name: 'Crime', q: '(subject:(krimi OR kriminalroman OR detektiv OR detective OR mystery OR crime OR grusel) OR title:(sherlock OR holmes OR mord OR detektiv OR verbrechen))' },
  { id: 'berge', name: 'Switzerland and mountains', q: '(subject:(schweiz OR alpen OR berge OR berg OR mountains OR alps OR switzerland) OR creator:(gotthelf OR spyri) OR title:(alpen OR schweiz OR tell OR heidi OR berg OR berge))' },
  { id: 'maerchen', name: 'Fairy tales and legends', q: '(subject:(märchen OR maerchen OR sage OR sagen OR fabel OR fairy OR fables OR legends) OR title:(märchen OR sagen OR fabeln))' },
  { id: 'kinder', name: 'For children', q: '(subject:(kinder OR kinderbuch OR jugend OR children OR juvenile OR "children\'s"))' },
  { id: 'natur', name: 'Nature and animals', q: '(subject:(natur OR nature OR tiere OR animals OR wald) OR title:(natur OR tiere))' },
  { id: 'geschichte', name: 'History and lives', q: '(subject:(geschichte OR history OR biographie OR biography OR autobiographie OR autobiography OR tagebuch OR diary))' },
  { id: 'humor', name: 'Humour', q: '(subject:(humor OR humour OR satire OR komödie OR comedy))' },
  { id: 'gedichte', name: 'Poems', q: '(subject:(lyrik OR gedicht OR gedichte OR poetry OR poesie OR poems))' },
  { id: 'philosophie', name: 'Philosophy', q: '(subject:(philosophie OR philosophy OR essay OR essays))' },
  { id: 'winter', name: 'Winter and Christmas', q: '(subject:(weihnachten OR advent OR christmas OR winter OR schnee) OR title:(weihnacht OR weihnachten OR christmas OR winter))' },
];

/** Lengths in minutes (the archive keeps the length as text, so this filter works on the books already loaded). */
export const LAENGEN = [
  { id: 'kurz', name: 'Under 1 h', lo: 1, hi: 59 },
  { id: 'mittel', name: '1 to 5 h', lo: 60, hi: 300 },
  { id: 'lang', name: '5 to 15 h', lo: 301, hi: 900 },
  { id: 'sehrlang', name: 'Longer', lo: 901, hi: Infinity },
];

/** Order: the archive sorts. */
export const SORTS = [
  { id: 'beliebt', name: 'Popular', sort: 'downloads desc' },
  { id: 'neu', name: 'New', sort: 'publicdate desc' },
  { id: 'az', name: 'A–Z', sort: 'titleSorter asc' },
];

/** The shelves on top of the page when nothing is filtered: one kind each, most popular first. */
export const PAGE_SHELVES = ['abenteuer', 'berge', 'krimi', 'maerchen'];

/** More free listening at the end of the page (answer 5a): only start pages we know, opened in a new tab. name/note: English keys for t(). */
export const MORE_LINKS = [
  { id: 'ard', name: 'ARD Sounds', note: 'Audiobooks and radio plays of all ARD stations, often free for a time', url: 'https://www.ardaudiothek.de/' },
  { id: 'srf', name: 'SRF radio plays', note: 'Crime and radio plays from Switzerland', url: 'https://www.srf.ch/sendungen/hoerspiel' },
  { id: 'dlf', name: 'Deutschlandfunk Kultur', note: 'Radio plays and features', url: 'https://www.deutschlandfunkkultur.de/' },
  { id: 'vorleser', name: 'vorleser.net', note: 'German audiobooks to listen to for free', url: 'https://www.vorleser.net/' },
];

export const artOf = (id) => ARTEN.find((a) => a.id === id) ?? null;
/** The kind (or station) of a source, by its id. */
export const artIn = (src, id) => artenOfSrc(src, ARTEN).find((a) => a.id === id) ?? null;
export const laengeOf = (id) => LAENGEN.find((l) => l.id === id) ?? null;
export const sortOf = (id) => SORTS.find((s) => s.id === id) ?? SORTS[0];
export const langOf = (id) => LANG_CHOICES.find((l) => l.id === id) ?? LANG_CHOICES[0];

/** The filters, cleaned: { q, src, lang, art, len, sort }. A filter the source does not know is empty (Old Time Radio keeps no length). */
export function filtersOf(raw = {}) {
  const src = quelleOf(raw.src).id;
  return {
    q: String(raw.q ?? '').slice(0, 60),
    src,
    lang: langOf(raw.lang).id,
    art: artIn(src, raw.art)?.id ?? '',
    len: hasGroup(src, 'len') ? (laengeOf(raw.len)?.id ?? '') : '',
    sort: sortOf(raw.sort).id,
  };
}
export const START_FILTERS = filtersOf({ lang: START_LANG, src: START_SRC });

/** Something chosen beyond the start (language and order do not count: they only change what the list shows first). */
export const isFiltered = (f) => !!(cleanWords(f.q) || f.art || f.len);

/** A search for title, author or voice (LibriVox names the voice in the description: «Read by …»). */
export function wordsQuery(raw) {
  const w = cleanWords(raw);
  return w ? `(title:(${w}) OR creator:(${w}) OR description:(${w}))` : '';
}

/** The query for the archive (LibriVox, or Old Time Radio: all of it audio, English, no language filter). */
export function catalogQuery(f) {
  const otr = f.src === 'otr';
  const parts = otr ? ['collection:oldtimeradio', 'mediatype:audio'] : ['collection:librivoxaudio'];
  if (!otr && f.lang !== 'all') parts.push(`language:${langOf(f.lang).id}`);
  const w = wordsQuery(f.q);
  if (w) parts.push(w);
  const a = artIn(otr ? 'otr' : 'librivox', f.art);
  if (a) parts.push(a.q);
  return parts.join(' AND ');
}

/** The address of one page (1, 2, …) of the list. */
export function catalogUrl(f, page = 1, rows = PAGE_ROWS) {
  const p = new URLSearchParams({ q: catalogQuery(f), rows: String(rows), page: String(Math.max(1, page | 0)), output: 'json' });
  for (const x of ['identifier', 'title', 'creator', 'runtime']) p.append('fl[]', x);
  p.append('sort[]', sortOf(f.sort).sort);
  return `${ARCHIVE}/advancedsearch.php?${p}`;
}

/** An answer of the archive: { books, total }. */
export const pageFrom = (answer) => ({ books: booksFrom(answer), total: Number(answer?.response?.numFound) || 0 });

/** Does a book fit the length? A book without a known length only fits when no length is chosen. */
export function fitsLength(b, len) {
  const l = laengeOf(len);
  if (!l) return true;
  return b.min >= l.lo && b.min <= l.hi;
}

/** Add a page to the books loaded so far, without doubles. */
export function addPage(list, books) {
  const seen = new Set(list.map((b) => b.id));
  return [...list, ...books.filter((b) => !seen.has(b.id) && seen.add(b.id))];
}

/** The cover the archive makes for every book (small, free). */
export const coverUrl = (id) => `${ARCHIVE}/services/img/${encodeURIComponent(id)}`;

/** The chosen filters as removable chips: [{ key, label }] (labels as English keys for t(), the search word as typed). */
export function chipsOf(f) {
  const out = [];
  if (cleanWords(f.q)) out.push({ key: 'q', text: f.q.trim() });
  if (f.art) out.push({ key: 'art', name: artIn(f.src, f.art).name });
  if (f.len) out.push({ key: 'len', name: laengeOf(f.len).name });
  return out;
}
export const withoutChip = (f, key) => ({ ...f, [key]: '' });
