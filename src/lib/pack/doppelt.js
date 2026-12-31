/**
 * Klicktest Tour-Reise 3.3 («Reflexweste 2×: zusammenführen?»): two different pieces of the wardrobe with the same name on one
 * trip's list (a copied list brings them). One stays, the others leave the LIST only: the wardrobe keeps every piece.
 * The one that stays is the packed one, else the first on the list. Pure: no database.
 */
const norm = (s) => String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
/**
 * La-Gloria-Klicktest 29.12.2026 (Noah «4a»): «Spare tube», «Spare tube #2» and «Latex spare tube» are one thing three times, but
 * the names differ. The words of a name without a number mark («#2»), without brackets, without «mAh»: two names are the same thing when
 * these words are equal, or when the shorter one has two words or more and all of them stand in the longer one. A different size
 * («10,000» against «20,000») is another word, so it never joins. Only a suggestion: nothing is merged without a tap.
 */
const words = (s) =>
  new Set(
    norm(s)
      .replace(/\([^)]*\)/g, ' ')
      .replace(/#\s*\d+/g, ' ')
      .replace(/(\d)[,'’.](\d{3})\b/g, '$1$2')
      .replace(/\bmah\b/g, ' ')
      .split(/[^a-zäöüéèàß0-9]+/)
      .filter(Boolean),
  );
const same = (a, b) => {
  if (!a.size || !b.size) return false;
  const [small, big] = a.size <= b.size ? [a, b] : [b, a];
  if (small.size === big.size) return [...small].every((w) => big.has(w));
  return small.size >= 2 && [...small].every((w) => big.has(w));
};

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
  // names that are the same thing joined to one group (union by the words above)
  const list = [...groups.values()];
  const ws = list.map((g) => words(g.name));
  const root = list.map((_, i) => i);
  const find = (i) => (root[i] === i ? i : (root[i] = find(root[i])));
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (same(ws[i], ws[j])) root[find(j)] = find(i);
  const merged = new Map();
  list.forEach((g, i) => {
    const r = find(i);
    if (!merged.has(r)) merged.set(r, { name: g.name, entries: [] });
    const m = merged.get(r);
    m.entries.push(...g.entries);
    if (g.name.length < m.name.length) m.name = g.name;
  });
  const out = [];
  for (const g of merged.values()) {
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
