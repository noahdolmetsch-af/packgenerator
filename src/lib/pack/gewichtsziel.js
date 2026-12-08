/**
 * «Gewichtsziel» (Noah 06.12.2026 «1.1», Ausbau der Packliste; thread «Mehr schwere MTB-Touren»): a target weight for
 * every tour. The weight card says how far over (or under) the target the tour is, and names the three heaviest things
 * with a lighter piece from the person's own gear, one tap swaps it.
 *
 * The compared number is `stats.packG`: the one weight of the trip (everything packed and worn, food and water
 * included), the same as in the trip head, on Today and in the big number of the weight card. The target is kept on the
 * trip (`trip.weightGoalG`, grams); nothing else is stored. Pure functions, tested in tests/gewichtsziel.test.js.
 */
import { isConsumable, isInventory } from '../gear.js';
import { isClothing } from '../wardrobe.js';

export const MAX_GOAL_G = 99000;
/** A lighter piece has to save at least this much (grams, and a share of the piece), else the swap is not worth a tap. */
export const MIN_SAVE_G = 30;
export const MIN_SAVE_SHARE = 0.15;
export const MAX_IDEAS = 3;

/** The target of a trip in grams, or null. */
export const goalOf = (trip) => (Number.isFinite(trip?.weightGoalG) && trip.weightGoalG > 0 ? Math.round(trip.weightGoalG) : null);

/**
 * What the person typed as grams: «12», «12,5», «12.5 kg» are kilograms, «800 g» is grams. null when it is no usable
 * number (empty, zero, negative, over 99 kg).
 */
export function parseGoal(text) {
  const s = String(text ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  const m = /^(\d+(?:[.,]\d+)?)\s*(kg|g)?$/.exec(s);
  if (!m) return null;
  const n = Number(m[1].replace(',', '.'));
  const g = Math.round(m[2] === 'g' ? n : n * 1000);
  return g > 0 && g <= MAX_GOAL_G ? g : null;
}

/** { over, diff (grams, always ≥ 0), ok } of the tour's weight against the target; null without a target. */
export function goalState(goalG, packG) {
  if (!goalG) return null;
  const d = (packG ?? 0) - goalG;
  return { over: d > 0, diff: Math.abs(d), ok: d <= 0 };
}

const eats = (it) => isConsumable(it) || it.waterL > 0;

/**
 * The lighter piece for one thing on the list: from the person's own gear (owned, not on the tour yet), the same
 * category and role, at least MIN_SAVE_G and MIN_SAVE_SHARE lighter. Of those the HEAVIEST one is taken: the most
 * similar piece that still saves something. null when there is none.
 */
export function lighterFor(item, items, onTrip = new Set()) {
  if (item?.weightG == null) return null;
  const need = Math.max(MIN_SAVE_G, item.weightG * MIN_SAVE_SHARE);
  const pool = items.filter(
    (c) => c.id !== item.id && !onTrip.has(c.id) && isInventory(c) && c.category === item.category && (c.role ?? null) === (item.role ?? null) && !isClothing(c) && !eats(c) && c.weightG != null && item.weightG - c.weightG >= need,
  );
  if (!pool.length) return null;
  pool.sort((a, b) => b.weightG - a.weightG || String(a.name).localeCompare(String(b.name)));
  return { id: pool[0].id, saveG: item.weightG - pool[0].weightG };
}

/**
 * The heaviest things of the tour (by the weight of their entry, amount included) with their lighter piece:
 * [{ itemId, g (entry), qty, alt: { id, saveG (per piece), saveEntryG } | null }]. Food, water and clothing are left out
 * (clothing swaps by weather, «Swap»), and so is everything without a weight.
 */
export function heaviestIdeas(trip, itemsById, max = MAX_IDEAS) {
  const items = Object.values(itemsById ?? {});
  const taken = new Set((trip?.entries ?? []).map((e) => e.itemId));
  const rows = [];
  for (const e of trip?.entries ?? []) {
    const it = itemsById?.[e.itemId];
    if (!it || it.weightG == null || it.weightG <= 0 || eats(it) || isClothing(it)) continue;
    const qty = e.qty || 1;
    rows.push({ itemId: e.itemId, g: it.weightG * qty, qty, alt: null });
  }
  rows.sort((a, b) => b.g - a.g || String(a.itemId).localeCompare(String(b.itemId)));
  // one lighter piece is offered once: the second heavy thing gets another one (or none)
  return rows.slice(0, max).map((r) => {
    const alt = lighterFor(itemsById[r.itemId], items, taken);
    if (alt) taken.add(alt.id);
    return { ...r, alt: alt ? { ...alt, saveEntryG: alt.saveG * r.qty } : null };
  });
}
