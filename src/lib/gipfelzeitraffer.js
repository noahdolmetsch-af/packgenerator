/**
 * «Zeitraffer» der Gipfel-Karte (Noah «4a» 19.12.2026, thread «Gipfelbuch zum Sammelalbum ausbauen»,
 * docs/decisions/gipfelbuch-zeitraffer.md): ▶ under the map fills it year by year, from the year of your first visit
 * to this year; a tap on a year shows the map as it stood at the end of that year. Pure and tested
 * (tests/gipfelzeitraffer.test.js); the page is src/pages/flow/GipfelKarte.svelte. Nothing is stored.
 *
 *   zrYears(book, thisYear) → ['2021', …, '2026']   every year from the first visit on (also the empty ones), [] with fewer than two
 *   bookUntil(book, year)   → the book as it stood at the end of that year (later visits and their new places left out)
 *   zrLine(book, year)      → { total, added: [names], more }   places until the end of the year, the ones new that year
 *   newIn(book, year)       → Set of place ids   the places whose first visit fell in that year (the «only the new ones» map)
 */

/** Names of the places new in a year that the line shows; the rest is «and n more». */
export const ZR_NAMES = 3;
/** Time between two years while it plays, in ms. */
export const ZR_STEP_MS = 1100;

const yearOf = (day) => (/^\d{4}-/.test(day ?? '') ? day.slice(0, 4) : null);

/** Every year from the first visit to this year; [] when the book has fewer than two years (nothing to play). */
export function zrYears(book, thisYear) {
  const first = (book?.visits ?? []).map((v) => yearOf(v.day)).filter(Boolean).sort()[0];
  if (!first) return [];
  const last = String(thisYear);
  const out = [];
  for (let y = Number(first); y <= Number(last); y++) out.push(String(y));
  return out.length > 1 ? out : [];
}

/** The book as it stood at the end of the year: the visits up to then, the places that had one. */
export function bookUntil(book, year) {
  const visits = (book?.visits ?? []).filter((v) => (yearOf(v.day) ?? '9999') <= String(year));
  const keep = new Set(visits.map((v) => v.placeId));
  return { ...book, places: (book?.places ?? []).filter((p) => keep.has(p.id)), visits };
}

/** The day of the first visit of every place (id → day). */
function firstDays(book) {
  const first = new Map();
  for (const v of book?.visits ?? []) {
    const d = v.day ?? '';
    if (!first.has(v.placeId) || d < first.get(v.placeId)) first.set(v.placeId, d);
  }
  return first;
}

/** The ids of the places that were new in a year (first visit in that year): the «only the new ones» map and the line under it read the same set. */
export function newIn(book, year) {
  const y = String(year);
  return new Set([...firstDays(book)].filter(([, d]) => yearOf(d) === y).map(([id]) => id));
}

/** The line under the map: how many places until the end of the year, and which came that year (by first visit). */
export function zrLine(book, year) {
  const first = firstDays(book);
  const names = new Map((book?.places ?? []).map((p) => [p.id, p.name]));
  const y = String(year);
  const until = [...first].filter(([id, d]) => names.has(id) && (yearOf(d) ?? '9999') <= y);
  const added = until.filter(([, d]) => yearOf(d) === y).sort((a, b) => a[1].localeCompare(b[1])).map(([id]) => names.get(id));
  return { total: until.length, added: added.slice(0, ZR_NAMES), more: Math.max(0, added.length - ZR_NAMES), n: added.length };
}
