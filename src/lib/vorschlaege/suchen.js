// «Saved searches» of the tour suggestions (Noah «fortfahren» 18.12.2026, package 4 of «Beste Tourenplanung»): the filters and the order
// the person set, kept under a name and put back with one tap («Sunday tour near home», «Not ridden yet, 20 to 40 km»).
// Stored in the settings row «toursuchen» = { searches: [{ id, name, flt, sort }] }, so it travels with the backup. `flt` is the filter
// object of the page as it was; the page reads it through the same check as its own filters (a field that no longer exists is dropped, a
// new one falls back to its start value), so an old search never breaks. Every write keeps the fields it does not touch.
// Pure functions, tested in tests/vorschlaege-suchen.test.js.

export const SUCHEN_KEY = 'toursuchen';
export const NAME_MAX = 30;
export const MAX_SEARCHES = 30;

const plain = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const cleanName = (n) => String(n ?? '').trim().replace(/\s+/g, ' ').slice(0, NAME_MAX);
const json = (v) => JSON.parse(JSON.stringify(v ?? {}));

/** The searches of the stored value: only rows with an id, a name and a filter object; the first of a name stays. */
export function searchesOf(value) {
  const seen = new Set();
  const out = [];
  for (const s of Array.isArray(value?.searches) ? value.searches : []) {
    const name = cleanName(s?.name);
    const id = typeof s?.id === 'string' ? s.id : '';
    if (!id || !name || seen.has(name.toLowerCase()) || !s?.flt || typeof s.flt !== 'object') continue;
    seen.add(name.toLowerCase());
    out.push({ id, name, flt: json(s.flt), sort: typeof s.sort === 'string' ? s.sort : 'default' });
  }
  return out;
}

const keepRest = (value, searches) => ({ ...plain(value), searches });

/** Is this name free (other than for the search `except`)? Case does not count. */
export const nameFree = (value, name, except = null) => {
  const n = cleanName(name).toLowerCase();
  return !!n && !searchesOf(value).some((s) => s.id !== except && s.name.toLowerCase() === n);
};

/** The value with a new search at the end (the list holds at most MAX_SEARCHES; a name that exists or is empty changes nothing). */
export function withSearch(value, { id, name, flt, sort = 'default' }) {
  const list = searchesOf(value);
  const n = cleanName(name);
  if (!id || !nameFree(value, n) || list.length >= MAX_SEARCHES) return keepRest(value, list);
  return keepRest(value, [...list, { id, name: n, flt: json(flt), sort }]);
}

/** The value with search `id` under a new name (a name that exists or is empty changes nothing). */
export function withRenamed(value, id, name) {
  const n = cleanName(name);
  const list = searchesOf(value);
  if (!nameFree(value, n, id)) return keepRest(value, list);
  return keepRest(value, list.map((s) => (s.id === id ? { ...s, name: n } : s)));
}

/** The value with search `id` taken off. */
export const withoutSearch = (value, id) => keepRest(value, searchesOf(value).filter((s) => s.id !== id));

/** The value with search `id` set to the filters and the order that are on the page now (name stays). */
export const withReplaced = (value, id, flt, sort = 'default') => keepRest(value, searchesOf(value).map((s) => (s.id === id ? { ...s, flt: json(flt), sort } : s)));

/** The id of the search that is on the page now (same filters, same order), or null. `norm` reads a filter object like the page does. */
export function activeSearch(value, flt, sort, norm) {
  const now = JSON.stringify(norm(flt));
  return searchesOf(value).find((s) => s.sort === sort && JSON.stringify(norm(s.flt)) === now)?.id ?? null;
}
