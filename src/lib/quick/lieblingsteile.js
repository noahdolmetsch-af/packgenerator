/**
 * «Lieblingsteile» bei den Favoriten (Noah 13.12.2026, Navigationstest, Vorschlag 9): the things with a star of the person's gear («Bewährtes», `#/favorites`)
 * as a quiet group on the page Favoriten. Pure: nothing is stored or changed here; the star stays on the thing itself, the group reads it.
 *
 * lieblingsteile(items, trips, today, { max }) → { total, rows: [{ item, last }] }
 *   total: how many things have a star (the same number as the page «Bewährtes», own things only, no wishlist);
 *   rows: the `max` most recently taken first («zuletzt dabei»), then the rest by name; last: the date of the last tour with it, or null.
 */
import { favoritesByDomain } from '../domains.js';
import { lastTrips } from '../favplus.js';

/** How many things the group names before it points to the whole page. */
export const MAX_TEILE = 5;

export function lieblingsteile(items = [], trips = [], today = '', { max = MAX_TEILE } = {}) {
  const seen = new Map();
  for (const g of favoritesByDomain(items ?? [])) for (const i of g.items) if (!seen.has(i.id)) seen.set(i.id, i);
  const last = lastTrips(trips ?? [], today);
  const all = [...seen.values()].map((item) => ({ item, last: last[item.id]?.date ?? null }));
  all.sort((a, b) => (b.last ?? '').localeCompare(a.last ?? '') || String(a.item.name ?? '').localeCompare(String(b.item.name ?? '')));
  return { total: all.length, rows: all.slice(0, Math.max(0, max)) };
}
