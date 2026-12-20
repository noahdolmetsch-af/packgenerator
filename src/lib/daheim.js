/**
 * «Darf das daheim bleiben?» (Noah «2a 3a 4a 5a» 19.12.2026, thread «Unbenutztes Material nach Touren erkennen").
 *
 * After a debrief the app asks about every item that was along 3 times in a row on answered trips and
 * never used, this trip included. It never asks about tools, first aid, what you wear, bags, bike parts
 * and food. Three answers:
 *   home   «Bleibt daheim»: out of Standard and marked «Stays at home» (the old «leave at home»)
 *   cold   «Unter n °C» (clothing): out of Standard, comes along with the layers when it gets colder
 *   night  «Nur über Nacht» (an item in Standard): out of Standard, into the night blocks Biwak and Hotel/Hütte
 *   keep   «Bleibt dabei»: nothing changes; the item remembers the day (item.keepAlong) and the app asks
 *          again only after 3 more trips without use (unusedStreak counts only the trips after that day)
 * Pure functions; the page writes the fields with Undo. Tested in tests/daheim.test.js.
 */
import { STANDARD, inStandard, isWorn, leaveHome, blockKeys } from './blocks2026.js';
import { isInventory, itemWeight, CLOTHING_CATEGORIES } from './gear.js';
import { leaveHomeFields } from './gear/comes.js';
import { history, unusedStreak } from './packhints.js';
import { NEVER_USED_MIN } from './neverused.js';

/** Asked after this many trips in a row without use (the shared number, 3). */
export const ASK_AFTER = NEVER_USED_MIN;
/** The categories the question never asks about. */
export const NEVER_ASK = ['tools', 'bags', 'bike', 'food'];
/** The night blocks «Nur über Nacht» puts an item into: one of them comes with every night (Biwak also brings the tent). */
export const NIGHT_HOME = ['bivy', 'hotel'];
const CLOTHES = CLOTHING_CATEGORIES.filter((c) => c !== 'shoes');

/** Is an item one the question never asks about (tools, first aid, worn, bags, bike parts, food)? */
export const neverAsk = (item) => !item || !isInventory(item) || isWorn(item) || NEVER_ASK.includes(item.category) || blockKeys(item).includes('firstaid');

/** The second answer for an item: 'cold' (clothing without a temperature rule), 'night' (in Standard, not in a night block yet) or null. */
export function secondChoice(item) {
  if (!item) return null;
  if (CLOTHES.includes(item.category) && typeof item.coldBelow !== 'number') return 'cold';
  if (inStandard(item) && !NIGHT_HOME.every((k) => blockKeys(item).includes(k))) return 'night';
  return null;
}

/**
 * The items to ask about after this trip's debrief d (draft or done), most often unused first:
 * [{ item, n, titles, second }]. trips, debriefs: all of them; only older trips count.
 */
export function homeAsks(trip, d, items = [], trips = [], debriefs = []) {
  if (!trip || !d) return [];
  const byId = new Map(items.map((i) => [i.id, i]));
  const older = history(trip, trips, debriefs).filter(({ t }) => (t.startDate ?? '') <= (trip.startDate ?? ''));
  const hist = [{ d, t: trip }, ...older];
  const out = [];
  for (const id of new Set((trip.entries ?? []).map((e) => e.itemId))) {
    const item = byId.get(id);
    if (d.items?.[id] !== 'unused' || neverAsk(item) || leaveHome(item)) continue;
    const s = unusedStreak(id, hist, item);
    if (s.n >= ASK_AFTER) out.push({ item, n: s.n, titles: s.titles, second: secondChoice(item) });
  }
  return out.sort((a, b) => b.n - a.n || (itemWeight(b.item) ?? 0) - (itemWeight(a.item) ?? 0));
}

/** The fields an answer writes on the item. coldC: the «cold» limit (own values); day: the trip's start day for «keep». */
export function answerFields(item, kind, { coldC = 10, day = '' } = {}) {
  const sets = (item?.sets ?? []).filter((k) => k !== STANDARD);
  const always = item?.always ? { always: false } : {};
  const keep = item?.keepAlong ? { keepAlong: null } : {};
  if (kind === 'home') return { ...leaveHomeFields(item), ...keep };
  if (kind === 'cold') return { role: '', sets, coldBelow: coldC, leaveHome: false, ...keep, ...always };
  if (kind === 'night') return { role: '', sets: [...new Set([...sets, ...NIGHT_HOME])], leaveHome: false, ...keep, ...always };
  if (kind === 'keep') return { keepAlong: day };
  return {};
}

/** The fields an answer changes, as they were before (for Undo; a field that was not there comes back as undefined). */
export function beforeFields(item, fields) {
  return Object.fromEntries(Object.keys(fields).map((k) => [k, item?.[k] === undefined ? undefined : structuredClone(item[k])]));
}

/** What stays at home now: { n, g, unweighed } over the items you own that are marked «Stays at home». */
export function homeTotal(items = []) {
  const home = items.filter((i) => isInventory(i) && leaveHome(i));
  return { n: home.length, g: home.reduce((s, i) => s + (itemWeight(i) ?? 0), 0), unweighed: home.filter((i) => itemWeight(i) == null).length };
}
