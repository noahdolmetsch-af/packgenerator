/**
 * «Radio» as a big list (Noah 21.12.2026, answer c of «noch mehr Quellen»): all stations of the open directory Radio Browser (radio-browser.info,
 * free, no key), searched by name and filtered by country, language and kind (the tag the stations give themselves), sorted by popular or A–Z,
 * 24 at a time with «Load more». Switzerland is chosen at the start (like German with the audiobooks). Only the search word and the filters go
 * out. Pure rules, tested in tests/hoeren-radio-katalog.test.js; the directory: radio-api.js.
 */
import { stationsFrom } from './radio.js';

export const PAGE_ROWS = 24;
export const WORD_MAX = 60;

/** Countries (ISO-2 of the directory); '' asks every country. name: English key for t(). */
export const COUNTRIES = [
  { id: 'CH', name: 'Switzerland' },
  { id: 'DE', name: 'Germany' },
  { id: 'AT', name: 'Austria' },
  { id: 'LI', name: 'Liechtenstein' },
  { id: 'FR', name: 'France' },
  { id: 'IT', name: 'Italy' },
  { id: 'GB', name: 'United Kingdom' },
  { id: 'US', name: 'United States' },
  { id: '', name: 'All countries' },
];
export const START_COUNTRY = 'CH';

/** Languages as the directory names them (a part of the name is enough: «german» also finds «swiss german»); '' asks every language. */
export const LANGS = [
  { id: '', name: 'All languages' },
  { id: 'german', name: 'German' },
  { id: 'french', name: 'French' },
  { id: 'italian', name: 'Italian' },
  { id: 'english', name: 'English' },
  { id: 'spanish', name: 'Spanish' },
];

/**
 * Kinds: the tags the stations give themselves (a part of the tag is enough). Counted on 21.12.2026 in Switzerland / Germany:
 * pop 84 / 708, rock 45 / 503, news 16 / 88, classical 13 / 88, jazz 12 / 144, schlager 7 / 127, volksmusik 3 / 23, kids – / 15.
 */
export const ARTS = [
  { id: 'pop', name: 'Pop', tag: 'pop' },
  { id: 'rock', name: 'Rock', tag: 'rock' },
  { id: 'news', name: 'News|radio', tag: 'news' },
  { id: 'talk', name: 'Talk', tag: 'talk' },
  { id: 'classical', name: 'Classical', tag: 'classical' },
  { id: 'jazz', name: 'Jazz', tag: 'jazz' },
  { id: 'electronic', name: 'Electronic', tag: 'electronic' },
  { id: 'dance', name: 'Dance', tag: 'dance' },
  { id: 'oldies', name: 'Oldies', tag: 'oldies' },
  { id: 'schlager', name: 'Schlager', tag: 'schlager' },
  { id: 'volksmusik', name: 'Folk music of the Alps', tag: 'volksmusik' },
  { id: 'hiphop', name: 'Hip-Hop', tag: 'hiphop' },
  { id: 'country', name: 'Country|radio', tag: 'country' },
  { id: 'ambient', name: 'Calm|radio', tag: 'ambient' },
  { id: 'culture', name: 'Culture', tag: 'culture' },
  { id: 'kids', name: 'For children', tag: 'kids' },
  { id: 'sport', name: 'Sport|radio', tag: 'sport' },
];

/** Order: the directory sorts. */
export const SORTS = [
  { id: 'beliebt', name: 'Popular', order: 'clickcount', reverse: true },
  { id: 'az', name: 'A–Z', order: 'name', reverse: false },
];

export const countryOf = (id) => COUNTRIES.find((c) => c.id === id) ?? COUNTRIES[0];
export const langOf = (id) => LANGS.find((l) => l.id === id) ?? LANGS[0];
export const artOf = (id) => ARTS.find((a) => a.id === id) ?? null;
export const sortOf = (id) => SORTS.find((s) => s.id === id) ?? SORTS[0];

/** The word of a search, cleaned. */
export const cleanWord = (raw) => String(raw ?? '').replace(/\s+/g, ' ').trim().slice(0, WORD_MAX);

/** The filters, cleaned: { q, country, lang, art, sort }. */
export function filtersOf(raw = {}) {
  return {
    q: cleanWord(raw.q),
    country: COUNTRIES.some((c) => c.id === raw.country) ? raw.country : START_COUNTRY,
    lang: langOf(raw.lang).id,
    art: artOf(raw.art)?.id ?? '',
    sort: sortOf(raw.sort).id,
  };
}
export const START_FILTERS = filtersOf({});

/** Something chosen beyond the start (the order does not count: it only changes what the list shows first). */
export const isFiltered = (f) => !!(f.q || f.art || f.lang || f.country !== START_COUNTRY);

/** The address of one page of the list: `offset` stations are skipped. https streams only (the app's page is https). */
export function catalogUrl(host, f, offset = 0, limit = PAGE_ROWS) {
  const s = sortOf(f.sort);
  const p = new URLSearchParams();
  if (f.q) p.set('name', f.q);
  if (f.country) p.set('countrycode', f.country);
  if (f.lang) p.set('language', f.lang);
  const a = artOf(f.art);
  if (a) p.set('tag', a.tag);
  p.set('hidebroken', 'true');
  p.set('is_https', 'true');
  p.set('order', s.order);
  p.set('reverse', String(s.reverse));
  p.set('limit', String(limit));
  p.set('offset', String(Math.max(0, offset | 0)));
  return `https://${host}/json/stations/search?${p}`;
}

/** An answer of the directory as a page: { stations, got } (got: how many the directory sent, also those we leave out). */
export const pageFrom = (answer, limit = PAGE_ROWS) => ({
  stations: stationsFrom(answer, limit),
  got: Array.isArray(answer) ? answer.length : 0,
});

/** Add a page to the stations loaded so far, without doubles (the same stream or the same station). */
export function addPage(list, more) {
  const seen = new Set(list.flatMap((s) => [s.id, s.url]));
  return [...list, ...more.filter((s) => !seen.has(s.id) && !seen.has(s.url) && seen.add(s.id).add(s.url))];
}

/** The chosen filters as removable chips: [{ key, name | text }] (names as English keys for t(), the search word as typed). */
export function chipsOf(f) {
  const out = [];
  if (f.q) out.push({ key: 'q', text: f.q });
  if (f.art) out.push({ key: 'art', name: artOf(f.art).name });
  if (f.lang) out.push({ key: 'lang', name: langOf(f.lang).name });
  if (f.country !== START_COUNTRY) out.push({ key: 'country', name: countryOf(f.country).name });
  return out;
}
/** A chip taken off: the search and the kind and the language go empty, the country goes back to the start. */
export const withoutChip = (f, key) => ({ ...f, [key]: key === 'country' ? START_COUNTRY : '' });
