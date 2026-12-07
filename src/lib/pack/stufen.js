/**
 * «Pflicht, empfohlen, optional» (Noah 06.12.2026 «1-4a», Thread «Ideen aus ChatGPT-Analyse prüfen»): every row of a packing list has a level,
 * worked out from rules that already exist, never guessed:
 *   must      first aid (reasons.js: the aid set) and everything in your block «Standard» (it comes on every trip)
 *   optional  a thing you marked «Leave at home» (it does not come by itself; you took it on this trip)
 *   advised   a rule of the app put it here: weather (cold, rain), a layer, an amount by the hour, a night block (the reason line says which)
 *   null      you added it yourself without a rule: no level, no clutter (like the reason line)
 * `must` wins over `optional`, and `optional` over `advised`. Nothing is stored. Pure functions; tested in tests/stufen.test.js.
 */
import { inStandard, leaveHome } from '../blocks2026.js';

/** The words (English keys of t(), the context after | keeps them apart from other texts). */
export const LEVEL_WORD = { must: 'Must|level', advised: 'Advised|level', optional: 'Optional|level' };

/** The one sentence under the word. */
export const LEVEL_WHY = {
  must: 'Always on the list: first aid and your block «Standard».',
  advised: 'A rule of the app put it here, the rule is below.',
  optional: 'You marked it «Leave at home»: you took it along this time and can take it out.',
};

/** The level of one item on a trip: 'must' | 'advised' | 'optional' | null. reason: the row of rowReasons() for this item (or null). */
export function levelOf(item, reason = null) {
  if (!item) return null;
  if (reason?.parts?.some((p) => p.kind === 'aid') || inStandard(item)) return 'must';
  if (leaveHome(item)) return 'optional';
  if (reason?.line) return 'advised';
  return null;
}

/** How many rows of the list have each level: { must, advised, optional, own } (own = no level). reasons: rowReasons(trip, items, sets). */
export function levelCounts(trip, items = [], reasons = {}) {
  const byId = new Map(items.map((i) => [i.id, i]));
  const out = { must: 0, advised: 0, optional: 0, own: 0 };
  for (const e of trip?.entries ?? []) {
    const item = byId.get(e.itemId);
    if (!item) continue;
    out[levelOf(item, reasons[e.itemId]) ?? 'own']++;
  }
  return out;
}
