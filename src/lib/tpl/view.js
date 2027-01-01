/**
 * v0.39.0 (AP28, "Vorlagen neu"): what the template pages show, as pure functions (list, detail and
 * the 3 steps of a new template use the same rows). Data rules live in templates.js.
 */
import { allSets, blocksLine, blockLabel, qtyOf } from '../sets.js';
import { itemWeight, sumKnown, isInventory, CATEGORIES } from '../gear.js';
import { inDomain, itemDomains, domainOf, BIKEPACKING, VELO } from '../domains.js';
import { STANDARD, blockOrder } from '../blocks2026.js';
import { SLOTS, FIXED_ZONES } from '../bikes.js';
import { templateItems, templateParts, templateWeight, blockMembers, tplDomain } from '../templates.js';
import { t, tn, nameOf, bagName } from '../i18n.svelte.js';
import { FROM_MITNEHMEN } from '../nav.js';

/** The name of a block: Standard by its word, a built-in night block without "Night: ". */
export function blockName(key, setsValue = []) {
  if (key === STANDARD) return t('Standard|block');
  const s = allSets(setsValue).find((x) => x.key === key);
  return s ? blockLabel(s) : key;
}

const weigh = (rows, byId) =>
  sumKnown(rows.map((r) => {
    const w = itemWeight(byId.get(r.itemId) ?? {});
    return w == null ? null : w * (r.qty || 1);
  }));

/**
 * The blocks to choose from in an area (step 1, "+ Building block"): Standard first, then every
 * block with at least one item of the area, in the usual order.
 * → [{ key, name, members (items), n, g, missing }]
 */
export function blockChoices(items, setsValue = [], domain) {
  const sets = allSets(setsValue);
  const byId = new Map(items.map((i) => [i.id, i]));
  return blockOrder(items, setsValue)
    .map((key) => {
      const members = blockMembers(key, items, domain);
      const set = sets.find((s) => s.key === key);
      const { g, missing } = weigh(members.map((i) => ({ itemId: i.id, qty: qtyOf(set, i.id) })), byId);
      return { key, name: blockName(key, setsValue), members, n: members.length, g, missing };
    })
    .filter((b) => b.key === STANDARD || b.n > 0);
}

/**
 * «Nur passende Bausteine je Sportart» (Packvorlagen auffindbar, Schritt 6; Noah «Ja, so umsetzen» 19.12.2026):
 * which blocks to add fit the template's sport. A block fits when it already sits in another template of
 * this area, or when this area holds about as many of its items as the area it is most at home in
 * (FIT_SHARE). A block for ski tours with 30 ski items and 8 that also go by bike is no bike block; a
 * block that holds items of every area fits everywhere. Standard always fits. Nothing is hidden for
 * good: the editor shows the others behind «Für andere Sportarten».
 * → { fit: [...choices], other: [...choices] }, both in the order they came.
 */
export const FIT_SHARE = 0.8;
export function sportFit(choices, items, domain, templates = []) {
  const area = (d) => (d === VELO ? BIKEPACKING : d);
  const usedHere = new Set(templates.filter((x) => (x.domain || BIKEPACKING) === domain).flatMap((x) => x.blocks ?? []));
  const counts = new Map();
  for (const i of items) {
    if (!isInventory(i) || !i.sets?.length) continue;
    const doms = new Set(itemDomains(i).map(area));
    for (const k of i.sets) {
      const c = counts.get(k) ?? new Map();
      doms.forEach((d) => c.set(d, (c.get(d) ?? 0) + 1));
      counts.set(k, c);
    }
  }
  const fits = (b) => {
    if (b.key === STANDARD || usedHere.has(b.key)) return true;
    const c = counts.get(b.key);
    if (!c) return true;
    const top = Math.max(...c.values());
    return (c.get(area(domain)) ?? 0) >= FIT_SHARE * top;
  };
  const fit = [];
  const other = [];
  for (const b of choices) (fits(b) ? fit : other).push(b);
  return { fit, other };
}

/**
 * The block rows of a template: what each block brings into it now ("Regen · without 1").
 * → [{ key, name, n, g, missing, without, members: [{ item, on }] }]
 */
export function blockRows(tpl, items, setsValue = []) {
  const byId = new Map(items.map((i) => [i.id, i]));
  const list = templateItems(tpl, items, setsValue);
  const domain = tplDomain(tpl);
  return (tpl.blocks ?? []).map((key) => {
    const mine = list.filter((r) => r.block === key);
    const out = new Set(tpl.without?.[key] ?? []);
    const members = blockMembers(key, items, domain).map((item) => ({ item, on: !out.has(item.id) }));
    const { g, missing } = weigh(mine, byId);
    return { key, name: blockName(key, setsValue), n: mine.length, g, missing, without: members.filter((m) => !m.on).length, members };
  });
}

/** The extras of a template with their items: [{ itemId, item, qty, g }]. */
export function extraRows(tpl, items, setsValue = []) {
  const byId = new Map(items.map((i) => [i.id, i]));
  return templateItems(tpl, items, setsValue)
    .filter((r) => r.block === null)
    .map((r) => {
      const item = byId.get(r.itemId) ?? null;
      const w = item ? itemWeight(item) : null;
      return { ...r, item, g: w == null ? null : w * r.qty };
    });
}

/**
 * C9 (Noah 21.10.2026 «1a»): a template with more than FOLD_FROM items shows its single items by
 * category, each category folded; a shorter one stays one flat list as before.
 */
export const FOLD_FROM = 100;

/**
 * The single items (extraRows) by category in the gear order, then «Other / unknown category».
 * → [{ key, name, rows, n, g, missing }]  (name is the English source word, shown through t())
 */
export function extraGroups(rows) {
  const known = new Set(CATEGORIES.map((c) => c.key));
  const groups = CATEGORIES.map((c) => ({ key: c.key, name: c.name, rows: rows.filter((r) => r.item?.category === c.key) }));
  groups.push({ key: 'other', name: 'Other / unknown category', rows: rows.filter((r) => !known.has(r.item?.category)) });
  return groups
    .filter((x) => x.rows.length)
    .map((x) => ({ ...x, n: x.rows.length, ...sumKnown(x.rows.map((r) => r.g)) }));
}

/** "Standard + Rain + 2 single items" (an older template: its item count). */
export function lineOf(tpl, setsValue = []) {
  const parts = templateParts(tpl, setsValue);
  return parts ? blocksLine(parts, blockLabel) : tn((tpl?.entries ?? []).length, '{n} item', '{n} items');
}

/**
 * Impeccable Vorlagen 01.01.2027 (Noah «4a»): the quiet second line of a template row. Only the blocks, at most SHOW_BLOCKS names and
 * «+ 2» for the rest («Standard + Regen + 2»); the count of items and the weight stand in the first line, so nothing is said twice.
 * Single items are in the count already. An older template (no blocks) or one without blocks gives ''.
 */
export const SHOW_BLOCKS = 2;
export function blocksShort(tpl, setsValue = []) {
  const parts = templateParts(tpl, setsValue);
  if (!parts) return '';
  const names = [...(parts.standard ? [t('Standard|block')] : []), ...parts.blocks.map(blockLabel)];
  if (!names.length) return '';
  const more = names.length - SHOW_BLOCKS;
  return more > 0 ? `${names.slice(0, SHOW_BLOCKS).join(' + ')} + ${more}` : names.join(' + ');
}

/** What the sticky line of a new template says: { line, n, g, missing }. */
export function summary(tpl, items, setsValue = []) {
  const w = templateWeight(tpl, items, setsValue);
  return { line: lineOf(tpl, setsValue), ...w };
}

/**
 * Items to add as extras (step 2, "+ Item"): inventory of the area, no bags, not in the template yet;
 * by category in the gear order, filtered by a search text.
 * → [{ key, name, items }]
 */
export function addable(tpl, items, setsValue = [], q = '', skip = new Set()) {
  const domain = tplDomain(tpl);
  const have = new Set(templateItems(tpl, items, setsValue).map((r) => r.itemId));
  const low = q.trim().toLowerCase();
  const hit = (i) => !low || `${i.name} ${i.nameDe ?? ''} ${i.brand ?? ''} ${i.model ?? ''}`.toLowerCase().includes(low);
  const list = items.filter((i) => isInventory(i) && i.category !== 'bags' && inDomain(i, domain) && !have.has(i.id) && !skip.has(i.id) && hit(i));
  const known = new Set(CATEGORIES.map((c) => c.key));
  const groups = CATEGORIES.map((c) => ({ key: c.key, name: t(c.name), items: list.filter((i) => i.category === c.key) }));
  groups.push({ key: 'other', name: t('Other / unknown category'), items: list.filter((i) => !known.has(i.category)) });
  return groups
    .filter((g) => g.items.length)
    .map((g) => ({ ...g, items: [...g.items].sort((a, b) => nameOf(a).localeCompare(nameOf(b))) }));
}

/**
 * The places of a template with a bike (Noah 5a: bags only with a bike): every place with a bag, then
 * Mounted and On me, with their items, count and weight. bags: the containers.
 * → [{ key, name, place, volumeL, rows: [{ itemId, item, qty, g }], n, g, missing }]
 */
export function zonesOf(tpl, items, setsValue = [], bags = []) {
  const byId = new Map(items.map((i) => [i.id, i]));
  const bagById = new Map(bags.map((b) => [b.id, b]));
  const list = templateItems(tpl, items, setsValue).filter((r) => byId.has(r.itemId));
  const keys = [...SLOTS.filter((s) => tpl.setup?.[s.key]).map((s) => s.key), 'mounted', 'body'];
  for (const r of list) if (!keys.includes(r.slot)) keys.push(r.slot);
  return keys
    .map((key) => {
      const bag = bagById.get(tpl.setup?.[key]) ?? null;
      const zone = [...SLOTS, ...FIXED_ZONES].find((z) => z.key === key);
      const rows = list.filter((r) => r.slot === key).map((r) => ({ ...r, item: byId.get(r.itemId), g: itemWeight(byId.get(r.itemId)) == null ? null : itemWeight(byId.get(r.itemId)) * r.qty }));
      const { g, missing } = sumKnown(rows.map((r) => r.g));
      return { key, name: bag ? bagName(bag.name) : t(zone?.name ?? key), place: zone ? t(zone.name) : key, volumeL: bag?.volumeL ?? null, rows, n: rows.length, g, missing, bag: !!bag };
    })
    .filter((z) => z.bag || z.n);
}

/**
 * SN3 «Seiten neu»: the trips to make a template from («Aus deinen Touren»): the next planned ones
 * (up to 2) and the last ridden ones (up to 3; listed first), only trips with a packing list and not already the
 * source of a template. A completed trip (not rated) shows too: it can be saved after its debrief.
 * infos: tripstate.js tripStates(); templates: the template list; area: only trips of this kind ('' = all). → [{ trip, state }]
 */
export function tripSources(trips, infos, templates = [], today = '', area = '') {
  const made = new Set((templates ?? []).filter((x) => !x.archivedAt && x.fromTrip).map((x) => x.fromTrip));
  // Impeccable Vorlagen 01.01.2027 (Noah «5a»): the list follows the chosen kind of trip («Area» chips); '' or 'all' = every trip
  const live = (trips ?? []).filter((x) => x.entries?.length && !made.has(x.id) && infos?.[x.id]?.state && (!area || area === 'all' || domainOf(x) === area));
  const plan = live.filter((x) => infos[x.id].state === 'plan').sort((a, b) => (a.startDate ?? '9999').localeCompare(b.startDate ?? '9999'));
  const past = live
    .filter((x) => infos[x.id].state !== 'plan' && (x.startDate ?? '') <= (today || '9999'))
    .sort((a, b) => (b.startDate ?? '').localeCompare(a.startDate ?? ''));
  // Impeccable 18.10.2026 (Vorlagen 3): the ridden ones first (they know what was really needed), rated
  // before completed; the planned ones after them, under «Noch geplant»
  const rank = { rated: 0, done: 1 };
  const ridden = past.slice(0, 3).sort((a, b) => rank[infos[a.id].state] - rank[infos[b.id].state]);
  return [...ridden, ...plan.slice(0, 2)].map((trip) => ({ trip, state: infos[trip.id].state }));
}

/**
 * SN3: a block that is not in the template but was on most trips made from it gets a suggestion
 * («auf 2 von 2 Touren dabei»): from 2 trips on and at least half of them. used: templateUse().trips;
 * active(trip): the blocks of a trip (context.js activeBlocks). → { [key]: { n, of } }
 */
export function blockHints(tpl, used = [], active = () => []) {
  const of = used.length;
  if (!tpl || of < 2) return {};
  const n = {};
  for (const trip of used) for (const key of new Set(active(trip))) if (!tpl.blocks?.includes(key)) n[key] = (n[key] ?? 0) + 1;
  return Object.fromEntries(Object.entries(n).filter(([, c]) => c >= 2 && c * 2 >= of).map(([key, c]) => [key, { n: c, of }]));
}

/**
 * Impeccable Vorlagen 01.01.2027: the template pages keep the place they were opened from. Opened from «Mitnehmen»
 * (`?von=mitnehmen`, Velos und Material), one template, «New template» and the way back stay there; opened from Touren they stay in Touren.
 */
const ctx = (hash) => (FROM_MITNEHMEN.test(hash ?? '') ? 'von=mitnehmen' : '');
/** The list of templates, in the same place as `hash`. */
export const tplListHref = (hash = location.hash) => `#/pack/templates${ctx(hash) ? `?${ctx(hash)}` : ''}`;
/** One template, in the same place as `hash`. */
export const tplOneHref = (id, hash = location.hash) => `#/pack/templates/${encodeURIComponent(id)}${ctx(hash) ? `?${ctx(hash)}` : ''}`;
/** «New template» (optionally with its area), in the same place as `hash`. */
export const tplNewHref = (area = '', hash = location.hash) => {
  const q = [area ? `area=${encodeURIComponent(area)}` : '', ctx(hash)].filter(Boolean).join('&');
  return `#/pack/templates/new${q ? `?${q}` : ''}`;
};

/** A name in pieces where a line may break: after «/» and between words written together («WinterRideWithRain/Snow»); the text stays the same (<wbr> adds no text). */
export const softParts = (name) => String(name ?? '').split(/(?<=\/)|(?<=[a-zäöü])(?=[A-ZÄÖÜ])/);
