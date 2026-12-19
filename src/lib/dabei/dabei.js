/**
 * «Was war dabei» (Noah 17.12.2026 «danach b», 18.12.2026 «1b 2a 3a 4a»): what was with you on a tour, with the
 * photo of every item, and on which tours one item was with you. Pure functions, only reading what is there.
 *
 *   - snapOf: the list of one tour as bags with items. A saved Rückblick keeps the list as it was packed, with the
 *     tiny photo of each item (kept: true, Teil per Foto Paket 2). A tour without it (older, or not debriefed yet)
 *     is built from the tour's list and the gear of today (kept: false, shown with the note «Stand heute»).
 *   - tripsWith: the tours an item was on, newest first (for the row «Dabei auf Touren» in the item window).
 * Tested in tests/dabei.test.js.
 */
import { packedList } from '../review/ganz.js';
import { gearState } from '../neverused.js';

const done = (d) => !!d && d.status === 'done';

/**
 * One tour's list: { kept, bags: [{ slot, name, g, n, items: [{ id, name, nameDe, qty, g, photo, category, state }] }], n, photos }.
 * state: 'used' | 'unused' | null (null: the tour has no saved Rückblick yet). photo: the kept tiny photo, else today's
 * photo of the item, else ''.
 */
export function snapOf(trip, debrief, items = [], containers = []) {
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const kept = done(debrief) && Array.isArray(debrief.packed) && debrief.packed.length > 0;
  const list = packedList(trip, items, containers, kept ? debrief.packed : null);
  const bags = list.map((b) => ({
    ...b,
    items: b.items.map((x) => ({
      id: x.id,
      name: x.name,
      nameDe: x.nameDe ?? null,
      qty: x.qty ?? 1,
      g: x.g ?? null,
      photo: x.photo ?? byId[x.id]?.photo ?? '',
      category: byId[x.id]?.category ?? null,
      state: done(debrief) && gearState(debrief, x.id) ? (gearState(debrief, x.id) === 'unused' ? 'unused' : 'used') : null, // Noah «1a» 19.12.2026: no answer, no mark
    })),
  }));
  return { kept, bags, n: bags.reduce((s, b) => s + b.items.length, 0), photos: bags.reduce((s, b) => s + b.items.filter((x) => x.photo).length, 0) };
}

/**
 * The tours an item was on that have started by today (not skipped), newest first:
 * [{ id, title, date, state: 'used' | 'unused' | null, kept }]. A saved Rückblick counts by the list it kept,
 * every other tour by its list.
 */
export function tripsWith(itemId, trips = [], debriefs = [], today = '9999-12-31') {
  const byTrip = new Map(debriefs.filter(done).map((d) => [d.tripId, d]));
  const out = [];
  for (const tr of trips) {
    if (tr.skipped || !tr.startDate || tr.startDate > today) continue;
    const d = byTrip.get(tr.id);
    const kept = !!d && Array.isArray(d.packed) && d.packed.length > 0;
    const on = kept ? d.packed.some((b) => b.items?.some((x) => x.id === itemId)) : (tr.entries ?? []).some((e) => e.itemId === itemId);
    if (!on) continue;
    const st = d ? gearState(d, itemId) : null;
    out.push({ id: tr.id, title: tr.title ?? '', date: tr.startDate, state: st ? (st === 'unused' ? 'unused' : 'used') : null, kept });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}
