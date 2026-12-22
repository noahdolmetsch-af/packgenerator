/**
 * What the debriefs say while packing (v0.19.5, "Packen und Fahren"):
 * - badges per item (answer 3a): short labels instead of the learning sentence, the sentence on tap;
 * - the ballast card (N3, answer 2a): what is on this trip but was not used the last times, in grams,
 *   with "Leave at home".
 * Pure functions, easy to test.
 */
import { debriefedTrips } from './insights.js';
import { isInventory } from './gear.js';
import { t } from './i18n.svelte.js';
import { alwaysKeep, weatherCounts } from './learn.js';
import { NEVER_USED_MIN, gearKnown } from './neverused.js';
import { sameKind } from './pack/kind.js';

/** Not used this many times in a row (the last times it came along) makes an item ballast (v0.144.0 RE: the shared «never used» number, 3; was 2). */
export const BALLAST_AFTER = NEVER_USED_MIN;
/** Only the last times count: an item used long ago and not since is ballast. */
const LOOK_BACK = Math.max(3, NEVER_USED_MIN);
const NOT_BALLAST = ['bags', 'bike', 'food'];

/** The other finished trips, newest first. */
export function history(trip, trips, debriefs) {
  return debriefedTrips(trips, debriefs)
    .filter(({ t }) => t.id !== trip?.id)
    .reverse();
}

/**
 * How often an item was not used in a row, counting back from its last trip: { n, titles }.
 * v0.28.0 (AP25, 2a): with the item, trips without its weather (rain, cold) are skipped (learn.js).
 * Noah «1a» 19.12.2026: a debrief without an answer about the gear is skipped too (gearKnown), never «used».
 * Noah «4a» 19.12.2026: after «Bleibt dabei» (item.keepAlong, a day) only the trips after that day count.
 */
export function unusedStreak(itemId, hist, item = null) {
  const on = hist.filter(({ d, t }) => (t.entries ?? []).some((e) => e.itemId === itemId) && weatherCounts(item, t) && gearKnown(d) && (!item?.keepAlong || (t.startDate ?? '') > item.keepAlong)).slice(0, LOOK_BACK);
  const titles = [];
  for (const { d, t } of on) {
    if (d.items?.[itemId] !== 'unused') break;
    titles.push(t.title);
  }
  return { n: titles.length, titles };
}

/**
 * Badges per item on this trip: { [itemId]: [{ key, label, text, tone }] }.
 * key: 'unused' | 'missed' | 'broke' | 'tip'; tone: 'warn' for the ones that ask for something.
 * tips: the learning per item (tipsByItem).
 */
export function packBadges(trip, trips, debriefs, tips = {}, items = []) {
  const hist = history(trip, trips, debriefs);
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const last = hist[0];
  const out = {};
  const add = (id, b) => (out[id] ??= []).push(b);
  for (const id of new Set((trip?.entries ?? []).map((e) => e.itemId))) {
    // v0.28.0 (AP25): tools and "On every trip" never get the "not used" badge.
    const s = alwaysKeep(byId[id]) ? { n: 0, titles: [] } : unusedStreak(id, hist, byId[id] ?? null);
    if (s.n >= BALLAST_AFTER) add(id, { key: 'unused', label: t('{n}× not used', { n: s.n }), text: t('Not used on {trips}.', { trips: s.titles.join(', ') }), tone: 'warn' });
    if (last && (last.d.missing ?? []).some((m) => m.itemId === id)) add(id, { key: 'missed', label: t('Missed last time'), text: t('You missed it on {trip}. Good that it is on.', { trip: last.t.title }), tone: '' });
    const lastOn = hist.find(({ t }) => (t.entries ?? []).some((e) => e.itemId === id));
    if (lastOn?.d.items?.[id] === 'broken') add(id, { key: 'broke', label: t('Broke last time'), text: t('It broke on {trip}. Repaired or replaced?', { trip: lastOn.t.title }), tone: 'warn' });
    if (tips[id]) add(id, { key: 'tip', label: t('Tip'), text: tips[id].ruleDe || tips[id].rule, rule: tips[id].rule, ruleDe: tips[id].ruleDe || '', source: tips[id].source ?? '', tone: '' });
  }
  return out;
}

/**
 * The ballast on this trip (N3): items not used the last BALLAST_AFTER or more times they came
 * along, heaviest first. Bags, bike parts and food stay out, and so do items kept on purpose
 * (trip.keep). v0.28.0 (AP25): tools and "On every trip" never; weather items only count on trips
 * with their weather. Returns { rows: [{ itemId, name, g, n, titles }], totalG, unweighed }.
 * «Packen lernt» (Noah 30.11.2026 «2a 4a»): { like: true } looks only at trips of the same kind (kind.js), { minG } leaves
 * out known weights below it (an unweighed item stays: it may be heavy).
 */
export function ballast(trip, items, trips, debriefs, { like = false, minG = 0 } = {}) {
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const hist = like ? history(trip, trips, debriefs).filter(({ t }) => sameKind(trip, t)) : history(trip, trips, debriefs);
  const keep = new Set(trip?.keep ?? []);
  const rows = [];
  for (const e of trip?.entries ?? []) {
    const item = byId[e.itemId];
    if (!item || !isInventory(item) || NOT_BALLAST.includes(item.category) || keep.has(e.itemId) || alwaysKeep(item)) continue;
    const s = unusedStreak(e.itemId, hist, item);
    if (s.n < BALLAST_AFTER) continue;
    const g = item.weightG == null ? null : item.weightG * (e.qty || 1);
    if (minG && g != null && g < minG) continue;
    rows.push({ itemId: e.itemId, name: item.name, g, n: s.n, titles: s.titles });
  }
  rows.sort((a, b) => (b.g ?? -1) - (a.g ?? -1) || a.name.localeCompare(b.name));
  return { rows, totalG: rows.reduce((s, r) => s + (r.g ?? 0), 0), unweighed: rows.filter((r) => r.g == null).length };
}

/** Take items off the trip (Leave at home). */
export const leaveAtHome = (trip, ids) => ({ entries: (trip.entries ?? []).filter((e) => !ids.includes(e.itemId)) });

/** Keep an item on the trip on purpose: the ballast card stops asking for it on this trip. */
export const keepOnTrip = (trip, id) => ({ keep: [...new Set([...(trip.keep ?? []), id])] });
