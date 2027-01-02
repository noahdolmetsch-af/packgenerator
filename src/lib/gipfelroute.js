/**
 * «Offene Orte auf der geplanten Route» (Noah «alles umsetzen» 01.01.2027, Idee a): the places of a collection that a planned route
 * passes and that are not in the summit book yet. One rule with the finding on rides: a catalogue place counts when the line comes
 * within SURE_KM of it (passregel.js), and it is «yours» when `placeFor` finds a place of the book (by name or by a visit nearby).
 * Only a hint: nothing is written. Pure, tested in tests/gipfelroute.test.js.
 */
import { passHitsOnLine } from './paesse/katalog.js';
import { SURE_KM } from './passregel.js';
import { placeFor, COLLECTIONS } from './gipfelkatalog.js';

/**
 * line: [[lat, lon], …] of the planned route; catalog: buildCatalog(); book: the summit book; hidden: ids of collections the person hid.
 * → { gaps: [{ it, coll: [ids] }] (highest first), kind: 'pass'|'peak'|'mixed', coll: id|null } or null when nothing is missing.
 * `coll` is the one collection all gaps share (the hint names it), else null.
 */
export function routeGaps(line, catalog = [], book = { places: [], visits: [] }, hidden = []) {
  const pool = catalog.filter((c) => c.coll.some((id) => !hidden.includes(id)));
  const found = passHitsOnLine(line, SURE_KM, pool)
    .map((h) => pool.find((c) => c.key === h.key))
    .filter((it) => it && !placeFor(book, it));
  if (!found.length) return null;
  const gaps = found.map((it) => ({ it, coll: it.coll.filter((id) => !hidden.includes(id) && COLLECTIONS.some((c) => c.id === id)) })).sort((a, b) => (b.it.m ?? 0) - (a.it.m ?? 0));
  const kinds = new Set(gaps.map((g) => g.it.kind));
  const shared = gaps[0].coll.filter((id) => gaps.every((g) => g.coll.includes(id)));
  return { gaps, kind: kinds.size === 1 ? [...kinds][0] : 'mixed', coll: shared[0] ?? null };
}
