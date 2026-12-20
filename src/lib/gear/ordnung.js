/**
 * «Material in Ordnung bringen» (Noah «1-5a» 20.12.2026, Material einfacher Schritt 4 = V5): one helper, step by step, that asks
 * only about what is missing or unclear. It takes the place of the three tools «Record weights», «Check items» and «Long not
 * used» in the «…» of Material (their addresses ?tab=weigh, ?tab=check and ?unused=1 stay).
 *
 * The questions, in this order:
 *   weight   no weight yet (the same list as weighing: bikes and bags of the bag list first, weigh.js)
 *   category no category the app knows
 *   unused   on no trip for 12 months and not confirmed in that time (know.js longUnused)
 *   check    never checked («Still there?», the old inventory check), only items the other questions do not ask about
 * One task per thing and question; a thing can have more than one question (weight, then category).
 */
import { CATEGORY, isInventory } from '../gear.js';
import { weighQueue } from '../weigh.js';
import { longUnused } from '../know.js';
import { shiftDays } from '../daymath.js';

export const ASKS = ['weight', 'category', 'unused', 'check'];

/** Does the item have a category the app knows? ('other' is «Other / unknown category») */
export const hasCategory = (item) => !!item.category && item.category !== 'other' && !!CATEGORY[item.category];

/** Was the item confirmed («still there») on or after this day (YYYY-MM-DD)? */
const checkedSince = (item, day) => !!item.reviewedAt && String(item.reviewedAt).slice(0, 10) >= day;

/**
 * The tasks: [{ key, ask, id, name, target }] in order. target: for 'weight' the entry of weighQueue (bike, bag or item),
 * else the item. counts: { weight, category, unused, check }; open: weight + category, what is really missing (the badge;
 * with a real backup copy 20.12.2026: 90 weights, 1 category, 176 long not along, 212 never checked of 412 items).
 */
export function tidyQueue({ items = [], bikes = [], containers = [], trips = [], templates = [], today }) {
  const weigh = weighQueue({ items, bikes, containers, trips, templates, extras: true });
  const owned = items.filter(isInventory);
  const name = (x) => String(x.nameDe || x.name || x.id || '');
  const tasks = weigh.map((w) => ({ key: `weight:${w.key}`, ask: 'weight', id: w.id, name: w.name, target: w }));
  const byName = (a, b) => name(a).localeCompare(name(b));
  for (const item of owned.filter((i) => !hasCategory(i)).sort(byName)) tasks.push({ key: `category:${item.id}`, ask: 'category', id: item.id, name: name(item), target: item });
  const year = shiftDays(today, -365);
  const unused = (longUnused(items, trips, bikes, containers, today)?.items ?? []).filter((i) => !checkedSince(i, year));
  const asked = new Set(unused.map((i) => i.id));
  for (const item of unused) tasks.push({ key: `unused:${item.id}`, ask: 'unused', id: item.id, name: name(item), target: item });
  for (const item of owned.filter((i) => !i.reviewedAt && !asked.has(i.id)).sort(byName)) tasks.push({ key: `check:${item.id}`, ask: 'check', id: item.id, name: name(item), target: item });
  const counts = Object.fromEntries(ASKS.map((a) => [a, tasks.filter((x) => x.ask === a).length]));
  return { tasks, counts, open: counts.weight + counts.category };
}

/** The screen order: skipped tasks at the end (in the order they were skipped), front (a key) first (after an Undo). */
export function orderTasks(tasks, skipped = [], front = null) {
  const skip = new Set(skipped);
  const head = tasks.filter((x) => x.key === front);
  const rest = tasks.filter((x) => x.key !== front && !skip.has(x.key));
  const later = skipped.map((k) => tasks.find((x) => x.key === k && x.key !== front)).filter(Boolean);
  return [...head, ...rest, ...later];
}
