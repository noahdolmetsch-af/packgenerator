/**
 * «Wie voll ist die Tasche?» (Noah 06.12.2026 «1-4a», Thread «Ideen aus ChatGPT-Analyse prüfen»): how full a bag is, from the
 * litres you typed. Only a look at known litres, never a guess: an item without litres adds nothing and the line says «at least»
 * (the real fill can only be higher). The limit is the one of trips.js (FILL_LIMIT: keep 20 % free; a bottle cage may be full).
 * Pure functions; tested in tests/auslastung.test.js. The old all-or-nothing rule of bagVolumes (Noah 15b) stays for «{used} of {cap} L».
 */
import { fillLimit } from '../trips.js';

const SKIP = new Set(['body', 'mounted']);

/**
 * One bag (a zone of tripStats: { key, bag, entries, … }) → { need, cap, pct, known, count, exact, level } or null.
 * level: 'ok' | 'tight' (over the limit, still inside) | 'over' (more than it holds). null without litres on the bag or on any item.
 */
export function fillOf(zone, itemsById = {}) {
  const cap = Number(zone?.bag?.volumeL);
  if (!zone?.entries?.length || !(cap > 0) || SKIP.has(zone.key)) return null;
  let need = 0;
  let known = 0;
  for (const e of zone.entries) {
    const v = Number(itemsById[e.itemId]?.volumeL);
    if (!(v > 0)) continue;
    need += v * (e.qty || 1);
    known++;
  }
  if (!known) return null;
  const level = need > cap + 1e-9 ? 'over' : need > cap * fillLimit(zone) + 1e-9 ? 'tight' : 'ok';
  return { need: Math.round(need * 10) / 10, cap, pct: Math.round((need / cap) * 100), known, count: zone.entries.length, exact: known === zone.entries.length, level };
}

/** The fill of every bag in use: { [zoneKey]: fillOf(…) } without the bags that have nothing to say. */
export function fillByBag(stats, itemsById = {}) {
  const out = {};
  for (const z of stats?.zones ?? []) {
    const f = fillOf(z, itemsById);
    if (f) out[z.key] = f;
  }
  return out;
}
