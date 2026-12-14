/**
 * «Routenbuch bauen», stage 2 (Noah 14.12.2026): the places along the route from the free map data (OpenStreetMap through Overpass),
 * one section of about 40 km after the other, because one request for a route of 1000 km would run out of time. After every section the
 * places are kept in the shared list of the route (`orte/strecke.js`, the same one «Along the route» and the live map read) and the
 * book is made anew from route and list (`auto.js`), so the pages fill while it loads and a stop in between loses nothing: the next
 * tap goes on with the sections that are missing. Network only on a tap; nothing costs money.
 */
import { OVERPASS, poiQuery, poisFrom, overpassFailed } from '../race/outside.js';
import { queued, postTimed } from '../route/oneatatime.js';
import { keepRoute, readRoute } from '../orte/strecke.js';
import { autoBook, sectionsOf } from './auto.js';
import { readBook, saveBook } from './bookstore.js';

/** The servers that answer the same questions; the next one is tried when one is busy. */
export const MIRRORS = [OVERPASS, 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
export const SECTION_KM = 40;

/** The places of one section: the route points of that stretch (a kilometre more on both sides) and the places that lie in it. */
export async function fetchSection(pts, a, b, { fetcher = fetch, first = 0 } = {}) {
  const part = pts.filter((p) => p.km >= a - 1 && p.km <= b + 1);
  if (part.length < 2) return [];
  let last = null;
  for (let i = 0; i < MIRRORS.length; i++) {
    const url = MIRRORS[(first + i) % MIRRORS.length];
    try {
      const res = await queued(() => postTimed(fetcher, url, { method: 'POST', body: `data=${encodeURIComponent(poiQuery(part))}`, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }, 70_000));
      if (!res.ok) throw new Error(res.status === 429 ? 'busy' : 'failed');
      const json = await res.json();
      if (overpassFailed(json)) throw new Error('failed');
      return poisFrom(json, part).filter((p) => p.km >= a - 1e-6 && p.km <= b + 1e-6);
    } catch (err) {
      last = err;
    }
  }
  throw last ?? new Error('failed');
}

/** Which sections of this book are already loaded (none for a book that is not made by the app, or made with other sections). */
export function doneOf(book, secs, km = null) {
  const au = book?.meta?.auto;
  return au && au.total === secs.length && au.len === SECTION_KM && (km == null || Math.abs(au.km - km) < 0.15) ? new Set(au.done) : new Set();
}

/** Has the route of the race changed since the book was made from it? (a book of the app only) */
export const routeChanged = (book, route, pts = []) => {
  const au = book?.meta?.auto;
  const km = Number(route?.km) || 0;
  return !!au && !!au.km && km > 0 && (Math.abs(au.km - km) > 0.15 || (au.n > 0 && pts.length > 0 && au.n !== pts.length));
};

/**
 * Makes the book of a race and loads the places. `onStep(done, total)` after every section; `stop()` true ends it after the running
 * section; `refresh` loads every section anew. Returns { done, total, stopped }; an error of a section is thrown (what was loaded stays).
 */
export async function buildBook({ id, route, pts, title = '', fetcher = fetch, onStep = () => {}, stop = () => false, refresh = false } = {}) {
  const secs = sectionsOf(route?.km, SECTION_KM);
  const old = await readBook(id);
  const kmOf = Math.round((Number(route?.km) || 0) * 10) / 10;
  const done = refresh || (old && !old.data.meta.auto) ? new Set() : doneOf(old?.data, secs, kmOf);
  const make = async () => {
    const auto = { len: SECTION_KM, total: secs.length, done: [...done].sort((x, y) => x - y), at: new Date().toISOString(), km: kmOf, n: pts.length };
    const book = autoBook({ route, pts, places: await readRoute(id), title, auto });
    if (book) await saveBook(id, book);
    return book;
  };
  if (!(await make())) throw new Error('route');
  onStep(done.size, secs.length);
  let k = 0;
  for (const s of secs) {
    if (done.has(s.n)) continue;
    if (stop()) return { done: done.size, total: secs.length, stopped: true };
    const places = await fetchSection(pts, s.a, s.b, { fetcher, first: k++ % MIRRORS.length });
    await keepRoute(id, places, { replaceKm: [s.a, s.b] });
    done.add(s.n);
    await make();
    onStep(done.size, secs.length);
  }
  return { done: done.size, total: secs.length, stopped: false };
}
