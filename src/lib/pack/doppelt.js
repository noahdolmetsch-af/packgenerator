/**
 * Klicktest Tour-Reise 3.3 («Reflexweste 2×: zusammenführen?»): two different pieces of the wardrobe with the same name on one
 * trip's list (a copied list brings them). One stays, the others leave the LIST only: the wardrobe keeps every piece.
 * The one that stays is the packed one, else the first on the list. Pure: no database.
 */
const norm = (s) => String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');

/** doublesOf(trip, itemsById, nameOf) → [{ name, keep, drop: [itemId, …] }] (only names that stand twice or more). */
export function doublesOf(trip, itemsById = {}, nameOf = (i) => i.name) {
  const groups = new Map();
  for (const e of trip?.entries ?? []) {
    const it = itemsById[e.itemId];
    if (!it) continue;
    const k = norm(nameOf(it));
    if (!k) continue;
    if (!groups.has(k)) groups.set(k, { name: nameOf(it).trim(), entries: [] });
    groups.get(k).entries.push(e);
  }
  const out = [];
  for (const g of groups.values()) {
    const ids = [...new Set(g.entries.map((e) => e.itemId))];
    if (ids.length < 2) continue;
    const keep = (g.entries.find((e) => e.packed) ?? g.entries[0]).itemId;
    out.push({ name: g.name, keep, drop: ids.filter((x) => x !== keep) });
  }
  return out;
}

/** The list after the merge: dropped entries gone; the kept one is packed if any of the group was, and keeps the biggest amount. */
export function mergeDoubles(entries = [], groups = []) {
  const drop = new Map();
  for (const g of groups) for (const id of g.drop) drop.set(id, g.keep);
  const gone = new Map();
  for (const e of entries) if (drop.has(e.itemId)) gone.set(drop.get(e.itemId), [...(gone.get(drop.get(e.itemId)) ?? []), e]);
  return entries
    .filter((e) => !drop.has(e.itemId))
    .map((e) => {
      const more = gone.get(e.itemId);
      if (!more) return e;
      return { ...e, packed: e.packed || more.some((x) => x.packed), qty: Math.max(Number(e.qty) || 1, ...more.map((x) => Number(x.qty) || 1)) };
    });
}
