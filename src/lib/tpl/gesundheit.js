/**
 * «Vorlagen-Gesundheit» (Noah «alles verbessern» 01.01.2027, Impeccable Vorlagen): one quiet line in the weekly review on Heute when a
 * template needs a look: not used for a long time (templates.js isStale, 12 months) or holding items you have let go («Ausmustern», ownership «gone»).
 * Pure rules; nothing changes by itself. → { stale: [tpl], gone: [{ tpl, n }], n } (n: how many templates need a look)
 */
import { isStale, templateItems } from '../templates.js';

export function templateHealth(templates = [], trips = [], items = [], setsValue = [], today = '') {
  const byId = new Map(items.map((i) => [i.id, i]));
  const active = templates.filter((x) => !x.archivedAt);
  const stale = active.filter((x) => isStale(x, trips, today));
  const gone = active
    .map((tpl) => ({ tpl, n: templateItems(tpl, items, setsValue).filter((e) => byId.get(e.itemId)?.ownership === 'gone').length }))
    .filter((x) => x.n > 0);
  const ids = new Set([...stale.map((x) => x.id), ...gone.map((x) => x.tpl.id)]);
  return { stale, gone, n: ids.size };
}
