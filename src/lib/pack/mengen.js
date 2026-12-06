/**
 * «Packen lernt Mengen» (Noah 05.12.2026 «5a»): how much of food and drink you really used, learned from the
 * debriefs, offered as a suggestion in «Packen lernt». Nothing changes by itself.
 * - The debrief may say, per consumable item packed twice or more, how many were used (debrief.amounts[itemId]).
 *   Optional: an old debrief has no `amounts` and works as before. «Not used» (items[id] === 'unused') counts as 0.
 * - From at least MIN_TRIPS of the last LOOK trips with an answer, the app takes the amount used per day and
 *   suggests the amount for this trip (rounded up, so it never packs less than was used).
 * - A quantity set by hand (qtyManual) is the user's own decision and is not suggested again.
 * Pure, tested in tests/mengen.test.js.
 */
import { history } from '../packhints.js';
import { isConsumable, isInventory } from '../gear.js';

export const MIN_TRIPS = 3;
export const LOOK = 5;
export const MAX_ROWS = 3;

const days = (trip) => Math.max(1, Number(trip?.days) || 1);

/** How many of an item were used on a debriefed trip: a number, or null when the debrief says nothing. */
export function usedOn(d, itemId) {
  if (d?.items?.[itemId] === 'unused') return 0; // the chip «not used» always wins over an earlier answer
  const a = d?.amounts?.[itemId];
  return typeof a === 'number' && Number.isFinite(a) && a >= 0 ? a : null;
}

/** Items of a trip the debrief may ask «how many?» for: consumable, packed twice or more. */
export const askable = (e, item) => !!item && isConsumable(item) && (Number(e?.qty) || 1) >= 2;

/**
 * The suggestions for this trip: [{ itemId, name, qty, want, perDay, n, used }] (heaviest change first, at most MAX_ROWS).
 * qty: the amount on the list now, want: the suggested amount, perDay: used per day on average, n: trips counted.
 */
export function mengen(trip, items, trips, debriefs) {
  if (!trip) return [];
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const hist = history(trip, trips, debriefs);
  const rows = [];
  const seen = new Set();
  for (const e of trip.entries ?? []) {
    const item = byId[e.itemId];
    if (!item || seen.has(e.itemId) || !isInventory(item) || !isConsumable(item) || e.qtyManual) continue;
    seen.add(e.itemId);
    const obs = [];
    for (const { d, t } of hist) {
      if (!(t.entries ?? []).some((x) => x.itemId === e.itemId)) continue;
      const used = usedOn(d, e.itemId);
      if (used == null) continue;
      obs.push({ used, perDay: used / days(t) });
      if (obs.length >= LOOK) break;
    }
    if (obs.length < MIN_TRIPS) continue;
    const perDay = obs.reduce((s, o) => s + o.perDay, 0) / obs.length;
    if (perDay <= 0) continue; // never used: that is the ballast rule's business
    const want = Math.max(1, Math.min(20, Math.ceil(perDay * days(trip) - 1e-9)));
    const qty = Number(e.qty) || 1;
    if (want === qty) continue;
    rows.push({ itemId: e.itemId, name: item.name, qty, want, perDay: Math.round(perDay * 10) / 10, n: obs.length, used: Math.round((obs.reduce((s, o) => s + o.used, 0) / obs.length) * 10) / 10 });
  }
  rows.sort((a, b) => Math.abs(b.want - b.qty) - Math.abs(a.want - a.qty) || a.name.localeCompare(b.name));
  return rows.slice(0, MAX_ROWS);
}
