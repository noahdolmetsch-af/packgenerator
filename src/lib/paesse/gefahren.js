/**
 * «Pässe» = the passes of Neuland (Noah «a» 29.12.2026, Runde 7, Karten-Seiten): ONE place that says which passes you
 * rode. Before, the page «Pässe» kept its own list of 29 well-known passes that you collected by a tap (18) next to the
 * 38 passes Neuland finds on its own among 130; now both read the collection «passes» of Neuland (neuland.js: the app's
 * finds, your ticks over them, your «not there» taking them away), and the page, the wall of collections, the adventure
 * album and Today say the same number.
 * Pure, tested in tests/paesse-gefahren.test.js.
 */

export const PASS_COLLECTION = 'passes';

/**
 * The collection «passes» of a computeFrom() result → [{ id, name, m, date, own, by }], newest first (without a day last).
 * `date` is the first day you were there; `by` is 'auto' (the app found it) or 'hand' (you ticked it).
 */
export function ridenList(result) {
  const part = (result?.collections ?? []).find((c) => c.id === PASS_COLLECTION);
  if (!part) return [];
  const out = [];
  for (const it of part.items) {
    const v = part.visited.get(it.id);
    if (!v) continue;
    out.push({ id: it.id, name: it.name, m: Number.isFinite(it.alt) ? it.alt : null, date: v.day ?? '', own: !!it.own, by: v.by ?? 'auto' });
  }
  return out.sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.name.localeCompare(b.name, 'de'));
}

/** How many passes you rode and how many there are: { n, total }. */
export function ridenCount(result) {
  const part = (result?.collections ?? []).find((c) => c.id === PASS_COLLECTION);
  return part ? { n: part.visited.size, total: part.items.length } : { n: 0, total: 0 };
}

/** The highest pass of a ridenList(), or null. */
export const highestRiden = (list) => list.reduce((b, p) => (p.m && (!b || p.m > b.m) ? p : b), null);

/** The passes of New ground read from the database: [{ id, name, m, date, own, by }], newest first (for a card that has no result of its own). */
export async function readRiden(db, today) {
  const { readRaw, computeFrom } = await import('../neuland/store.js');
  return ridenList(await computeFrom(await readRaw(db), { today, only: [PASS_COLLECTION] }));
}
