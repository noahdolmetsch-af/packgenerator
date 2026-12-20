// «Aus Vorlage» (Noah «Ja, so umsetzen» 19.12.2026, Packvorlagen auffindbar): what the person changed on a trip against
// the template it came from. Only their own changes count: what the weather or the hours brought (src 'context'), or a
// worn layer the weather swapped, is no change to keep in the template.
import { templateEntries } from '../templates.js';
import { isWorn } from '../blocks2026.js';

/** → { added: [itemId], removed: [itemId], n } for a trip made from tpl (empty when either is missing). */
export function tplChanges(trip, tpl, items = [], setsValue = []) {
  if (!trip || !tpl) return { added: [], removed: [], n: 0 };
  const byId = new Map(items.map((i) => [i.id, i]));
  const want = new Set(templateEntries(tpl, items, setsValue).map((e) => e.itemId));
  const entries = trip.entries ?? [];
  const have = new Set(entries.map((e) => e.itemId));
  const added = [...new Set(entries.filter((e) => !e.src && byId.has(e.itemId) && !want.has(e.itemId)).map((e) => e.itemId))];
  const removed = [...want].filter((id) => !have.has(id) && !isWorn(byId.get(id)));
  return { added, removed, n: added.length + removed.length };
}
