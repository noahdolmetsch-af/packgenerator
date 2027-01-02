/**
 * «Was hattest du an?» (Noah «1-5a» 01.01.2027, thread «Kleider nach der Fahrt erfassen», docs/decisions/kleider-nach-fahrt.md):
 * after a ride the clothes are noted on the page of the tour, straight from the wardrobe. Pure functions; the writes at the
 * bottom take the database like touren/tourgear.js.
 *
 *   - Worn = entries of the tour on the body (swap.js isOnMe), in the bag = clothes on the list that are not on the body.
 *     Only a piece in the bag can be «not used» (what you wear you have used): debrief.items, the same mark as for all gear.
 *   - The start: the list of the tour when it has clothes, else the clothes of the last ride in similar weather (similarClothes).
 *     A ride that is no trip yet becomes one when you save (packTour), like «Enter the gear».
 *   - «What did you miss?» suggests pieces of the wardrobe that were not along (missedChoices); a thing you do not own goes to
 *     the wishlist (wishFromName), with Undo.
 * Pure parts are tested in tests/kleider-nach-fahrt.test.js.
 */
import { isInventory, nextId } from '../gear.js';
import { isClothing, guessZone, guessLayer, ZONES } from '../wardrobe.js';
import { zoneOf, layerOf, tripRange, tripRain, fitOf, isOnMe, swapEntries, ZONE_ORDER } from '../swap.js';
import { domainOf, itemDomains } from '../domains.js';
import { packedList } from '../review/ganz.js';

const LAYER_ORDER = ['base', 'mid', 'outer', 'accessory'];
/** How far (°C, the middle of the range; a wet ride against a dry one counts 4 more) a ride may be from this one to be «similar». */
export const SIMILAR_MAX = 5;

const zoneRank = (z) => {
  const i = ZONE_ORDER.indexOf(z);
  return i < 0 ? ZONE_ORDER.length : i;
};
const layerRank = (l) => {
  const i = LAYER_ORDER.indexOf(l);
  return i < 0 ? LAYER_ORDER.length : i;
};
const byPlace = (a, b) => zoneRank(a.zone) - zoneRank(b.zone) || layerRank(a.layer) - layerRank(b.layer) || String(a.item.name).localeCompare(String(b.item.name));

/** The clothes of a list: { worn, bag }, each [{ entry, item, zone, layer }], head to feet, inside a zone from the skin outwards. */
export function clothesOn(entries = [], itemsById = {}) {
  const rows = [];
  for (const entry of entries) {
    const item = itemsById[entry.itemId];
    if (!item || !isClothing(item)) continue;
    rows.push({ entry, item, zone: zoneOf(item) ?? 'other', layer: layerOf(item) });
  }
  rows.sort(byPlace);
  return { worn: rows.filter((r) => isOnMe(r.entry)), bag: rows.filter((r) => !isOnMe(r.entry)) };
}

/** Rows in groups by zone, head to feet: [{ zone, rows }]. */
export function byZone(rows = []) {
  const out = [];
  for (const r of rows) {
    const g = out.find((x) => x.zone === r.zone);
    if (g) g.rows.push(r);
    else out.push({ zone: r.zone, rows: [r] });
  }
  return out;
}

/** The name of a zone for t() (key of ZONES), 'other' for a piece without one. */
export const zoneName = (zone) => ZONES.find((z) => z.key === zone)?.name ?? 'More clothing';

/**
 * 2a: the clothes of the last ride in similar weather, as ids: { trip, worn, bag } or null. `target` is a trip-like object with
 * its weather (wx, or forecast / wxReal of the ride); `trips` the others. Not itself, not cancelled, started by `today`, of the
 * same area (a ski tour learns from ski tours), with at least one worn piece still in the wardrobe.
 */
export function similarClothes(target, trips = [], itemsById = {}, { self = null, today = '9999-12-31' } = {}) {
  const range = tripRange(target);
  if (!range) return null;
  const rain = tripRain(target);
  const area = domainOf(target);
  const mid = (r) => (r.min + r.max) / 2;
  let best = null;
  for (const tr of trips) {
    if (tr.id === self || tr.skipped || !tr.startDate || tr.startDate > today || domainOf(tr) !== area) continue;
    const r = tripRange(tr);
    if (!r) continue;
    const dist = Math.abs(mid(r) - mid(range)) + (tripRain(tr) === rain ? 0 : 4);
    if (dist > SIMILAR_MAX) continue;
    const { worn, bag } = clothesOn(tr.entries, itemsById);
    if (!worn.length) continue;
    if (!best || dist < best.dist || (dist === best.dist && tr.startDate > best.trip.startDate)) best = { trip: tr, dist, worn, bag };
  }
  return best ? { trip: best.trip, worn: best.worn.map((r) => r.item.id), bag: best.bag.map((r) => r.item.id) } : null;
}

/** A new entry for a piece: on the body, or in its usual bag (never the body). */
export const clothEntry = (item, where = 'body') => ({
  itemId: item.id,
  slot: where === 'body' ? 'body' : item.defaultBag && item.defaultBag !== 'body' ? item.defaultBag : 'top',
  qty: 1,
  packed: true,
});

/**
 * The entries after the clothes were chosen: everything that was there stays; a chosen piece that is on the list already
 * moves to where it was chosen (body or bag), a new one is added.
 */
export function withClothes(entries = [], { worn = [], bag = [] } = {}, itemsById = {}) {
  const out = entries.map((e) => (worn.includes(e.itemId) && !isOnMe(e) ? { ...e, slot: 'body' } : bag.includes(e.itemId) && isOnMe(e) && itemsById[e.itemId] ? { ...e, slot: clothEntry(itemsById[e.itemId], 'bag').slot } : e));
  const have = new Set(out.map((e) => e.itemId));
  for (const id of worn) if (!have.has(id) && itemsById[id]) (out.push(clothEntry(itemsById[id], 'body')), have.add(id));
  for (const id of bag) if (!have.has(id) && itemsById[id]) (out.push(clothEntry(itemsById[id], 'bag')), have.add(id));
  return out;
}

/** A swap of one worn piece: swapEntries, but the piece keeps the «packed» of the one it replaces (nothing was packed again). */
export function swapWorn(entries = [], from, to) {
  const was = entries.find((e) => e.itemId === from);
  return swapEntries(entries, from, to).map((e) => (e.itemId === to && was ? { ...e, packed: was.packed } : e));
}

/** A piece taken off the list. */
export const takeOff = (entries = [], id) => entries.filter((e) => e.itemId !== id);

/**
 * 4a: the pieces of the wardrobe that were not along, for «What did you miss?»: [{ item, zone, fit }], best first: pieces of a
 * place where nothing was worn (no gloves on the list: the gloves first), then the ones that fit the weather, then favourites, then by
 * place. `said`: the missing entries already noted (their itemId).
 */
export function missedChoices(trip, items = [], said = [], { range = tripRange(trip), rain = tripRain(trip) } = {}) {
  const entries = trip?.entries ?? [];
  const on = new Set(entries.map((e) => e.itemId));
  const noted = new Set(said.map((m) => m.itemId).filter(Boolean));
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const wornZones = new Set(clothesOn(entries, byId).worn.map((r) => r.zone));
  const ski = domainOf(trip) === 'ski';
  return items
    .filter((i) => isInventory(i) && isClothing(i) && !on.has(i.id) && !noted.has(i.id) && (!ski || itemDomains(i).includes('ski')))
    .map((item) => ({ item, zone: zoneOf(item) ?? 'other', layer: layerOf(item), fit: fitOf(item, range, rain) }))
    .sort((a, b) => Number(wornZones.has(a.zone)) - Number(wornZones.has(b.zone)) || Number(!a.fit.ok) - Number(!b.fit.ok) || Number(!!b.item.favorite) - Number(!!a.item.favorite) || byPlace(a, b));
}

/** A typed name that is a piece of the wardrobe (same name, any case) or null: then the missing entry is linked to it. */
export const pieceNamed = (name, items = []) => {
  const v = String(name ?? '').trim().toLowerCase();
  return v ? (items.find((i) => String(i.name ?? '').trim().toLowerCase() === v && i.ownership !== 'gone') ?? null) : null;
};

/** A thing you do not own yet, as a wishlist piece of the wardrobe (zone and layer guessed from the name). */
export function wishFromName(name, items = [], { reason = '', now = new Date().toISOString() } = {}) {
  const v = String(name ?? '').trim();
  const zone = guessZone(v);
  return {
    id: nextId(items, 'onbike'), name: v, brand: '', model: '', category: 'onbike', weightG: null, qty: 1, weightStatus: 'missing', carry: 'body',
    defaultBag: 'body', ownership: 'wishlist', role: null, sets: [], domains: ['velo'], layer: guessLayer(v), ...(zone ? { zone: ZONES.find((z) => z.key === zone)?.set ?? zone } : {}),
    note: reason, from: 'kleider-nach-fahrt', updatedAt: now,
  };
}

/* ---------------- writes ---------------- */

/**
 * The list of a tour changed after the ride: the saved Rückblick keeps «Packliste, wie gepackt» (debrief.packed), which «Was war
 * dabei» shows, so that is made again from the new list (the tiny photos of the pieces stay). → the debrief fields to put, or {}.
 */
export function rekept(debrief, trip, items = [], containers = []) {
  if (!Array.isArray(debrief?.packed) || !debrief.packed.length) return {};
  const thumbs = Object.fromEntries(debrief.packed.flatMap((b) => b.items ?? []).filter((x) => x.photo).map((x) => [x.id, x.photo]));
  return { packed: packedList(trip, items, containers, null, thumbs) };
}

/** Writes the new entries of a tour (and the kept list of its Rückblick). → the tour before (for Undo). */
export async function setEntries(db, tripId, entries) {
  const trip = await db.trips.get(tripId);
  if (!trip) return null;
  const [items, containers, deb] = await Promise.all([db.items.toArray(), db.containers.toArray(), db.debriefs.get(tripId)]);
  const next = { ...trip, entries, updatedAt: new Date().toISOString() };
  await db.trips.put(next);
  if (deb?.packed?.length) await db.debriefs.put({ ...deb, ...rekept(deb, next, items, containers), updatedAt: next.updatedAt });
  return { trip, debrief: deb ?? null };
}

/** Undo of setEntries: the tour and its Rückblick as they were. */
export async function restoreEntries(db, before) {
  if (!before?.trip) return;
  await db.trips.put(before.trip);
  if (before.debrief) await db.debriefs.put(before.debrief);
}

/** «Wish» for a missed thing: the piece goes on the wishlist and the missing entry remembers it (wishId). → { item, undo }. */
export async function wishMissing(db, trip, missingId, { now = new Date().toISOString() } = {}) {
  const deb = await db.debriefs.get(trip.id);
  const m = (deb?.missing ?? []).find((x) => x.id === missingId);
  if (!m || m.wishId) return null;
  const items = await db.items.toArray();
  const item = wishFromName(m.name, items, { reason: trip.title ? `${trip.title}` : '', now });
  await db.items.put(item);
  await db.debriefs.put({ ...deb, missing: deb.missing.map((x) => (x.id === missingId ? { ...x, wishId: item.id } : x)), updatedAt: now });
  const undo = async () => {
    await db.items.delete(item.id);
    const cur = await db.debriefs.get(trip.id);
    if (cur) await db.debriefs.put({ ...cur, missing: (cur.missing ?? []).map((x) => (x.id === missingId ? { ...x, wishId: undefined } : x)) });
  };
  return { item, undo };
}
