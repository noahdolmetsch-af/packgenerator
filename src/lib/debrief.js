/**
 * Debrief (stage 1 of the vision, 4.10.2026): two minutes after a trip.
 *
 * Step 1: three quick answers (weather, how much, bags and bike) and one optional sentence.
 * Step 2: every packed item counts as used; you only tap the exceptions (not used, broken)
 *         and add what you missed.
 * Step 3: the app suggests what to change; nothing changes without a tick.
 *
 * A debrief is stored in the table "debriefs", one per trip (key tripId):
 *   { tripId, status: 'draft' | 'done', weather, amount, bags, note,
 *     items: { [itemId]: 'unused' | 'broken' }, missing: [{ id, name, itemId }], applied: [suggestion ids], doneAt,
 *     km, kmApplied }   km of this trip (answer 7a); kmApplied: what was already added to the bike
 * Pure functions only, so the rules are easy to test.
 */
import { isTestTrip, isArchived } from './testname.js';
import { tripStateInfo } from './tripstate.js';
import { isInventory, CLOTHING_CATEGORIES } from './gear.js';
import { t, nameOf } from './i18n.svelte.js';
import { own } from './ownlive.svelte.js';
import { NEVER_USED_MIN, gearKnown } from './neverused.js';
import { domainOf, hasBike } from './domains.js';
import { nameOf as listName } from './applists.js';
import { localDay } from './localday.js';
import { isErrorReport } from './errorreport.js';
import { tripEnd } from './tripstate.js';
import { alwaysKeep, weatherCounts, tripSource } from './learn.js';
import { inStandard, isWorn } from './blocks2026.js';
import { leaveHomeFields } from './gear/comes.js';
import { bareLabel } from './barelabel.js';

export const WEATHER = [
  { key: 'colder', name: 'Colder' },
  { key: 'planned', name: 'As planned' },
  { key: 'warmer', name: 'Warmer' },
];
export const AMOUNT = [
  { key: 'little', name: 'Too little' },
  { key: 'right', name: 'Right' },
  { key: 'much', name: 'Too much' },
];
export const BAGS_OK = [
  { key: 'problems', name: 'Problems' },
  { key: 'fine', name: 'All fine' },
];
/**
 * The answers of «How was it?» as the person named them (Noah 05.11.2026, Rückblick-Auswahl änderbar): only the
 * words change, the keys carry the rules («warmer» leaves warm clothing at home). A typed name never goes
 * through tr. kind: 'weather' | 'amount' | 'bags' → [{ key, name }].
 */
const CHOICES = { weather: ['debrief.weather', WEATHER], amount: ['debrief.amount', AMOUNT], bags: ['debrief.bags', BAGS_OK] };
export const choices = (kind, tr = (s) => s) => {
  const [list, std] = CHOICES[kind];
  const asStd = std.map((o) => ({ id: o.key, name: o.name }));
  return std.map((o) => ({ key: o.key, name: listName(list, asStd, o.key, tr) }));
};
/** The name of one answer, '' when it is not one. */
export const choiceName = (kind, key, tr = (s) => s) => choices(kind, tr).find((o) => o.key === key)?.name ?? '';
/** Answers per item. Used is the default and is not stored. */
export const ITEM_STATE = { used: 'Used', unused: 'Not used', broken: 'Broken' };

/** Clothing that can wait at home on a warm trip ("only below 10 °C"). */
// The clothing the cold question asks about: as before without shoes.
const CLOTHING = CLOTHING_CATEGORIES.filter((c) => c !== 'shoes');
export const WARM_LIMIT = 10;
/** Answer 8b (4.10.2026): "leave at home" after an item was not used on 3 trips (v0.144.0 RE: the shared number). */
export const LEAVE_AFTER = NEVER_USED_MIN;

/** How often each item was "not used" in finished debriefs (other trips than tripId). */
export function unusedTimes(debriefs, tripId = null) {
  const out = {};
  for (const d of debriefs)
    if (d.status === 'done' && d.tripId !== tripId)
      for (const [id, state] of Object.entries(d.items ?? {})) if (state === 'unused') out[id] = (out[id] ?? 0) + 1;
  return out;
}

/** Last day of a trip (YYYY-MM-DD), or null without a start date. Since v0.125.0 in tripstate.js. */
export { tripEnd };

/** Is the trip over (its last day is before today, or it was ended on the ride day)? Answer 4a: the debrief shows up the day after. */
export const isOver = (trip, today = localDay()) => {
  if (trip?.finished) return true; // v0.20.1: "End trip and debrief" on the ride day
  const end = tripEnd(trip);
  return !!end && end < today;
};

/**
 * Trips that still want a debrief (answer 1a: only trips packed in the app), newest first.
 * rides: the uploaded rides (rides table). Given, a trip whose date passed without «Yes» does not want a debrief yet: it is asked «Did you ride?»
 * first and does not count as ridden until then (tripstate.js, Noah 21.12.2026); without them the list stays as it was.
 */
export function toDebrief(trips, debriefs, today = localDay(), rides = null) {
  const done = new Set(debriefs.filter((d) => d.status === 'done').map((d) => d.tripId));
  const draft = Object.fromEntries(debriefs.map((d) => [d.tripId, d]));
  const unanswered = (t) => {
    if (!Array.isArray(rides)) return false;
    const i = tripStateInfo(t, { debrief: draft[t.id] ?? null, rides, today });
    return i.state === 'plan' && (i.ask || i.unconfirmed);
  };
  return trips.filter((t) => !t.skipped && !t.noDebrief && isOver(t, today) && !done.has(t.id) && t.entries?.length && !unanswered(t)).sort((a, b) => b.startDate.localeCompare(a.startDate));
}

/** The next trip: the first one that has not ended yet. A trip marked "Not riding" (skipped) does not count. */
export function nextTrip(trips, today = localDay()) {
  // 0.161.0 (Bugfixes 0.132.2, Noah 1b): a test or archived trip is never «the next trip», on any page
  return [...trips].filter((t) => !t.skipped && !isArchived(t) && !isTestTrip(t) && !t.finished && t.startDate && tripEnd(t) >= today).sort((a, b) => a.startDate.localeCompare(b.startDate))[0] ?? null;
}

/** An empty debrief for a trip. */
export const newDebrief = (trip, now = new Date().toISOString()) => ({
  tripId: trip.id,
  status: 'draft',
  weather: null,
  amount: null,
  bags: null,
  note: '',
  items: {},
  missing: [],
  applied: [],
  km: null,
  kmApplied: 0,
  createdAt: now,
  updatedAt: now,
});

/**
 * v0.24.1 (Noah 3a): "All good" on Today. The finished debrief Debrief.svelte's finish() would
 * write after "All as planned" with nothing ticked: weather as planned, amount right, bags fine,
 * every item used, nothing missing, NO suggestion applied (items, templates and learnings stay as
 * they are). A draft keeps what it already has (its answers, km, note, ride notes); only the empty
 * answers are filled. The km are not added to the bike here (kmApplied stays as it is).
 */
export function quickDebrief(trip, draft = null, now = new Date().toISOString()) {
  const d = draft ? structuredClone(draft) : newDebrief(trip, now);
  return {
    ...d,
    tripId: trip.id,
    weather: d.weather ?? 'planned',
    amount: d.amount ?? 'right',
    bags: d.bags ?? 'fine',
    items: d.items ?? {},
    missing: d.missing ?? [],
    note: d.note ?? '',
    applied: d.applied ?? [],
    status: 'done',
    doneAt: now,
    updatedAt: now,
  };
}

/** Days of a trip, at least 1. */
const tripDays = (trip) => Math.max(1, Number(trip?.days) || 1);

/**
 * v0.24.1 (Noah 4a): offer "Save as template" after the debrief of a day trip? Only when the trip
 * had 1 day, goes by bike (templates are bike trips), was not started from (or saved as) a template,
 * the offer was not turned down for it (trip.tplOffer === 'no'), and no template was saved yet
 * from a day trip of the same area and bike.
 */
export function templateOffer(trip, templates = [], trips = []) {
  if (!trip || tripDays(trip) !== 1 || !hasBike(trip) || trip.templateId || trip.tplOffer === 'no') return false;
  const byId = Object.fromEntries(trips.map((x) => [x.id, x]));
  return !templates.some((tp) => {
    const src = byId[tp.fromTrip];
    return !!src && tripDays(src) === 1 && domainOf(src) === domainOf(trip) && (src.bikeId ?? null) === (trip.bikeId ?? null);
  });
}

/** The kind of a bike from its type ("Full suspension", "Hardtail" → MTB; "Road / gravel" → Gravel), or null. */
export function bikeKind(bike) {
  const type = `${bike?.type ?? ''}`.toLowerCase();
  if (/full|hardtail|mtb|mountain|enduro/.test(type)) return 'MTB';
  if (/gravel/.test(type)) return 'Gravel';
  if (/road/.test(type)) return 'Road';
  return null;
}

/**
 * The name the offer starts with: "MTB day ride" when the bike's kind is known, else
 * "Day ride <bike>", else "Day ride". A name that is already taken gets a number ("… 2").
 */
export function templateName(trip, bike = null, templates = []) {
  const kind = bikeKind(bike);
  const bikeName = bike?.name ?? trip?.bike ?? '';
  const base = kind ? t('{kind} day ride', { kind }) : bikeName ? t('Day ride {bike}', { bike: bikeName }) : t('Day ride');
  const taken = new Set(templates.map((x) => `${x.name}`.toLowerCase()));
  let name = base;
  for (let n = 2; taken.has(name.toLowerCase()); n++) name = `${base} ${n}`;
  return name;
}

/** Counts for the summary: items not used, their weight, broken and missing. */
export function debriefCounts(debrief, trip, items) {
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const unused = trip.entries.filter((e) => debrief.items[e.itemId] === 'unused');
  const grams = unused.reduce((t, e) => t + (byId[e.itemId]?.weightG ?? 0) * (e.qty || 1), 0);
  return {
    unused: unused.length,
    unusedG: grams,
    // v0.22.0 (AP04): not-used items without a weight; unusedG is then only the known part.
    unusedUnweighed: unused.filter((e) => byId[e.itemId]?.weightG == null).length,
    broken: trip.entries.filter((e) => debrief.items[e.itemId] === 'broken').length,
    missing: debrief.missing.length,
    looked: Object.keys(debrief.items).length,
  };
}

/**
 * What the app suggests after a debrief. Each suggestion: { id, group, label, detail }.
 * groups: 'home' (leave at home next time), 'wish' (wishlist), 'learn' (learnings), 'template'.
 * Nothing is applied here; applyDebrief does that for the ticked ones.
 */
export function suggestions(debrief, trip, items, learnings = [], templates = [], history = []) {
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const out = [];
  const unusedIds = trip.entries.filter((e) => debrief.items[e.itemId] === 'unused').map((e) => e.itemId);
  const brokenIds = trip.entries.filter((e) => debrief.items[e.itemId] === 'broken').map((e) => e.itemId);
  const unused = unusedIds.map((id) => byId[id]).filter(Boolean);

  // Leave at home: warm-weather clothing gets a cold limit, standard items become optional.
  if (debrief.weather === 'warmer') {
    for (const i of unused.filter((x) => CLOTHING.includes(x.category) && typeof x.coldBelow !== 'number' && !isWorn(x)))
      out.push({ id: `cold:${i.id}`, group: 'home', label: t('{name}: only below {n} °C', { name: nameOf(i), n: own.v.coldC }), detail: t('Added by the layers when it gets cold, otherwise it stays at home.') });
  }
  // Answer 8b: only after the third trip without using it (this one counts).
  const before = unusedTimes(history, trip.id);
  // v0.33.0 (11a): every item in Standard (also the old "On every trip"); never tools (Noah: tools
  // always come along) and never On me (worn keeps its own logic).
  for (const i of unused.filter((x) => inStandard(x) && x.category !== 'tools' && !isWorn(x) && !out.some((s) => s.id === `cold:${x.id}`) && (before[x.id] ?? 0) + 1 >= LEAVE_AFTER))
    out.push({ id: `optional:${i.id}`, group: 'home', label: t('{name}: leave at home', { name: nameOf(i) }), detail: t('Not used on {n} trips. Takes it out of Standard and marks it "Stays at home".', { n: (before[i.id] ?? 0) + 1 }) });

  // Wishlist: what was missing and is not in the gear yet, and what broke.
  for (const m of debrief.missing.filter((x) => !x.itemId))
    out.push({ id: `wish:${m.id}`, group: 'wish', label: t('{name} (missing)', { name: m.name }), detail: t('New wishlist item.') });
  for (const i of brokenIds.map((id) => byId[id]).filter(Boolean))
    out.push({ id: `broken:${i.id}`, group: 'wish', label: t('{name} (broken, replace)', { name: nameOf(i) }), detail: t('New wishlist item; the old one stays in your gear until you mark it gone.') });

  // Learnings: old ones that this trip confirms, and the sentence from step 1 as a new one.
  const touched = new Set([...unusedIds, ...debrief.missing.map((m) => m.itemId).filter(Boolean)]);
  for (const l of learnings.filter((x) => !x.archivedAt && x.itemIds?.some((id) => touched.has(id))))
    out.push({ id: `confirm:${l.id}`, group: 'learn', label: t('Confirmed again: "{rule}"', { rule: short(l.rule) }), detail: l.confirmed ? t('Confirmed {n} times now.', { n: l.confirmed + 1 }) : t('First confirmation.') });
  if (debrief.note.trim()) out.push({ id: 'learn:note', group: 'learn', label: t('New: "{rule}"', { rule: short(debrief.note.trim()) }), detail: t('Saved as a learning from {trip}.', { trip: trip.title }) });
  // v0.26.1 (AP20, Noah 20a): what was missing becomes "Take … next time" (only when ticked).
  for (const m of debrief.missing)
    if (m.name?.trim()) out.push({ id: `next:${m.id}`, group: 'learn', label: t('Take {name} next time', { name: missName(m, byId) }), detail: t('Saved as a learning from {trip}.', { trip: trip.title }) });
  // Touren c 65: used, but hard to reach → «pack it within reach» (a learning at the item, shown in Pack)
  for (const id of debrief.reach ?? [])
    if (byId[id] && !debrief.items[id]) out.push({ id: `reach:${id}`, group: 'learn', label: t('Pack {name} within reach', { name: nameOf(byId[id]) }), detail: t('It was hard to reach on {trip}. Shown at the item when you pack.', { trip: trip.title }) });
  // v0.19.2 (N10): the notes from the ride day can become learnings too.
  // v0.26.1 (Noah 19b): rideNotes may come from notes.js tripNotes (key per note; older ones ride:<index>).
  (debrief.rideNotes ?? []).forEach((n, i) => {
    if (isErrorReport(n.text)) return;
    if (n.text?.trim()) out.push({ id: n.key ?? `ride:${i}`, group: 'learn', label: t('From the ride: "{rule}"', { rule: short(n.text.trim()) }), detail: t('Saved as a learning from {trip}.', { trip: trip.title }) });
  });

  // Template: the trip was started from a template that still exists.
  const tpl = templates.find((t) => t.id === trip.templateId);
  const missingOwned = debrief.missing.filter((m) => m.itemId);
  if (tpl && (unusedIds.length || missingOwned.length))
    out.push({ id: `template:${tpl.id}`, group: 'template', label: t('Update "{name}"', { name: tpl.name }), detail: [unusedIds.length && t('{n} not used out', { n: unusedIds.length }), missingOwned.length && t('{n} missing in', { n: missingOwned.length })].filter(Boolean).join(', ') });
  return out;
}

const short = (s, n = 70) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
/** A missing thing's name: the item's name when it is in the gear, else what was typed. */
const missName = (m, byId) => (m.itemId && byId[m.itemId] ? nameOf(byId[m.itemId]) : m.name.trim());

/**
 * Apply the ticked suggestions. Returns the records to write: { items, learnings, templates, notes }
 * (items and learnings: changed or new records; templates: the whole new list or null;
 * notes (v0.26.1): [{ id, learningId }] Inbox notes on the way that became a learning).
 */
export function applyDebrief(debrief, trip, items, learnings, templates, ticked, { now = new Date().toISOString(), newItemId = (n) => `WISH-${n}` } = {}) {
  const on = new Set(ticked);
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const changed = {};
  const edit = (id, fields) => (changed[id] = { ...(changed[id] ?? byId[id]), ...fields, updatedAt: now });
  const newItems = [];
  const wish = (name, note, from) =>
    newItems.push({
      id: newItemId(newItems.length + 1), name, brand: from?.brand ?? '', model: from?.model ?? '', category: from?.category ?? 'lux', weightG: from?.weightG ?? null, qty: 1,
      weightStatus: from?.weightG != null ? from.weightStatus : 'missing', carry: from?.carry ?? 'luggage', defaultBag: from?.defaultBag ?? null, ownership: 'wishlist',
      role: null, sets: [], domains: ['bikepacking'], note, updatedAt: now,
    });

  for (const id of on) {
    const [kind, key] = id.split(/:(.*)/s);
    if (kind === 'cold' && byId[key]) edit(key, { coldBelow: own.v.coldC });
    if (kind === 'optional' && byId[key]) edit(key, leaveHomeFields(byId[key]));
    if (kind === 'wish') {
      const m = debrief.missing.find((x) => x.id === key);
      if (m) wish(m.name, `Missing on ${trip.title} (debrief).`);
    }
    if (kind === 'broken' && byId[key]) wish(byId[key].name, `Broke on ${trip.title} (debrief): replace.`, byId[key]);
  }

  const learnOut = [];
  for (const l of learnings) if (on.has(`confirm:${l.id}`)) learnOut.push({ ...l, confirmed: (l.confirmed ?? 0) + 1, lastConfirmed: trip.title });
  let next = Math.max(0, ...learnings.map((l) => (typeof l.id === 'number' ? l.id : 0))) + 1;
  const learn = (rule, topic) => learnOut.push({ id: next++, topic, rule, action: '', itemIds: [], source: trip.title, tripId: trip.id, appliesTo: ['all'], priority: 'medium', confirmed: 0, createdAt: now });
  if (on.has('learn:note') && debrief.note.trim()) learn(debrief.note.trim(), 'Debrief');
  // v0.26.1 (Noah 20a): "Take … next time", linked to the item when it is in the gear.
  for (const m of debrief.missing)
    if (on.has(`next:${m.id}`) && m.name?.trim()) {
      learn(t('Take {name} next time', { name: missName(m, byId) }), 'Debrief');
      if (m.itemId && byId[m.itemId]) learnOut.at(-1).itemIds = [m.itemId];
    }
  for (const id of debrief.reach ?? [])
    if (on.has(`reach:${id}`) && byId[id]) {
      learn(t('Pack {name} within reach', { name: nameOf(byId[id]) }), 'Debrief');
      learnOut.at(-1).itemIds = [id];
    }
  const notesOut = [];
  (debrief.rideNotes ?? []).forEach((n, i) => {
    if (isErrorReport(n.text)) return;
    if (on.has(n.key ?? `ride:${i}`) && n.text?.trim()) {
      learn(n.text.trim(), 'Ride day');
      if (n.noteId) notesOut.push({ id: n.noteId, learningId: learnOut.at(-1).id });
    }
  });

  let tplOut = null;
  const tplId = [...on].find((x) => x.startsWith('template:'))?.slice(9);
  if (tplId && templates.some((t) => t.id === tplId)) {
    const drop = new Set(trip.entries.filter((e) => debrief.items[e.itemId] === 'unused').map((e) => e.itemId));
    tplOut = templates.map((t) => {
      if (t.id !== tplId) return t;
      const have = new Set(t.entries.map((e) => e.itemId));
      const add = debrief.missing.filter((m) => m.itemId && !have.has(m.itemId) && byId[m.itemId]).map((m) => ({ itemId: m.itemId, slot: byId[m.itemId].defaultBag ?? 'seat', qty: 1 }));
      return { ...t, entries: [...t.entries.filter((e) => !drop.has(e.itemId)), ...add], updatedAt: now };
    });
  }
  return { items: [...Object.values(changed), ...newItems], learnings: learnOut, templates: tplOut, notes: notesOut };
}

/**
 * Answer 7a: the km of the trip go onto the bike. Finishing again after a change only adds the
 * difference. Returns { km, kmApplied } for the bike and the debrief, or null when nothing changes.
 */
export function kmUpdate(bike, debrief) {
  const km = Math.max(0, Math.round(Number(debrief.km) || 0));
  const diff = km - (debrief.kmApplied ?? 0);
  if (!bike || !diff) return null;
  return { km: Math.max(0, (bike.km ?? 0) + diff), kmApplied: km };
}

/* ---------- learnings shown on Home and in Pack ---------- */

const PRIO = { high: 3, medium: 2, low: 1 };
const COLD = /autumn|cold|winter|night|glove|down|warm|buff|dark|light/i;
const HOT = /heat|hot|sun|summer|water|drink/i;

/** When a learning was made: an imported one by its original date (source 'import'), else createdAt. */
const recentAt = (l) => (l.source === 'import' ? (l.date ? `${l.date}T12:00:00.000Z` : null) : l.createdAt);

/** The learnings that matter most for a trip (answer 9a: the 3 most important for the season). */
export function learningsFor(trip, learnings, n = 3, today = new Date()) {
  const month = trip?.startDate ? Number(trip.startDate.slice(5, 7)) : today.getMonth() + 1;
  const cold = month >= 10 || month <= 4;
  const on = new Set(trip?.entries?.map((e) => e.itemId) ?? []);
  const score = (l) => {
    const text = `${l.topic} ${l.rule}`;
    return (
      (PRIO[l.priority] ?? 1) * 2 +
      ((cold ? COLD : HOT).test(text) ? 2 : 0) +
      (l.itemIds?.some((id) => on.has(id)) ? 1 : 0) +
      Math.min(2, l.confirmed ?? 0) +
      // v0.30.2 (test R6.6): a learning from the last 30 days comes first, so a new one shows up.
      // v0.36.0 (gear import): an imported learning counts by its ORIGINAL date (none: never new).
      (recentAt(l) && today - new Date(recentAt(l)) < 30 * 864e5 ? 100 : 0)
    );
  };
  // «Skitouren»: a learning of one area (l.area, e.g. ski) only shows for trips of that area
  const area = trip?.domain || 'bikepacking';
  // «Inspiration» UC2-2: a packing rule from your inspiration has its own hint (inspiration/PackHints)
  return learnings
    .filter((l) => l.topic !== 'Open question' && !l.inspo && !l.archivedAt && !bareLabel(l.rule) && (!l.area || l.area === area))
    .map((l) => ({ l, s: score(l) }))
    .sort((a, b) => b.s - a.s || String(a.l.id).localeCompare(String(b.l.id), undefined, { numeric: true }))
    .slice(0, n)
    .map((x) => x.l);
}

/**
 * Answer 3a: one learning per item as a small hint while packing. The most important one that
 * names the item (priority, then how often it was confirmed). Returns { [itemId]: learning }.
 */
export function tipsByItem(learnings) {
  const out = {};
  const rank = (l) => (PRIO[l.priority] ?? 1) * 10 + Math.min(9, l.confirmed ?? 0);
  for (const l of learnings) {
    if (l.topic === 'Open question' || l.archivedAt) continue;
    for (const id of l.itemIds ?? []) if (!out[id] || rank(l) > rank(out[id])) out[id] = l;
  }
  return out;
}

/** Items that are not owned yet but someone will want soon (for the Home gear card). */
export const wishCount = (items) => items.filter((i) => i.ownership === 'wishlist' || i.ownership === 'to-buy').length;
export const unweighedCount = (items) => items.filter((i) => isInventory(i) && i.weightG == null).length;

/**
 * Gear that may be what you missed (v0.18.1, from the 303 demo). Items not on the trip whose name
 * (English or German) holds the thing itself, the last word of 4 or more letters ("warm GLOVES");
 * the other words rank them. Returns at most n items, best match first.
 */
export function similarItems(name, items, n = 4) {
  const words = name.toLowerCase().split(/[^a-zäöüéè0-9]+/).filter((w) => w.length >= 4);
  if (!words.length) return [];
  const stem = (w) => w.replace(/(es|s|n)$/, '');
  return items
    .map((i) => {
      const hay = `${i.name} ${i.nameDe ?? ''} ${i.brand ?? ''} ${i.model ?? ''}`.toLowerCase();
      // The last word is the thing itself ("warm GLOVES"), so it counts double.
      return { i, score: words.reduce((t, w, n) => t + (hay.includes(stem(w)) ? (n === words.length - 1 ? 2 : 1) : 0), 0) };
    })
    // Only items that match the thing itself (the last word): "warm gloves" never offers a warm gilet.
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score || a.i.name.localeCompare(b.i.name))
    .slice(0, n)
    .map((x) => x.i);
}

/* ---------- templates learn from the debriefs (v0.19.0) ---------- */

/** From this many finished debriefs on, templates get suggestions. */
export const TEMPLATE_AFTER = 3;

/**
 * v0.28.0 (AP25, Noah 4a): "Not now" hides a hint until this many more debriefs are done than
 * when it was turned down.
 */
export const REJECT_FOR = 3;

/** Number of finished debriefs (what the hint log remembers as doneCount). */
export const doneCount = (debriefs) => debriefs.filter((d) => d.status === 'done').length;

/** Is a hint turned down and still resting? The newest decision for that hint counts. */
export function hintResting(tpl, hintId, done) {
  const last = [...(tpl?.hintLog ?? [])].reverse().find((x) => x.hintId === hintId);
  return !!last && last.decision === 'rejected' && done < (Number(last.doneCount) || 0) + REJECT_FOR;
}

/**
 * What your debriefs say about a template, once there are TEMPLATE_AFTER finished debriefs
 * (all trips count, 3b). The newest trip wins (5b):
 * - out: an item of the template that was not used on its newest LEAVE_AFTER or more trips in a row
 *   (counting back from the newest trip; a use, or a newer trip where it was missing, ends it).
 *   Never for tools and worn items (learn.js alwaysKeep). An item for some weather only
 *   counts on trips with that weather (learn.js weatherCounts, 2a).
 * - in: an item you own that was missing on 2 trips or more and is not in the template, unless a
 *   trip newer than the last "missing" had it on and it was not used.
 * Each hint is traceable (AP25): { id, kind: 'out' | 'in', itemId, name, why, count, of, trips }
 * count of of: "3 of 3 trips not used" / "missing on 2 of 4 trips"; trips: [{ id, title, startDate, ctx }]
 * (learn.js tripSource), the trips the hint comes from, newest first.
 * Hints turned down with "Not now" (tpl.hintLog) stay hidden until REJECT_FOR more debriefs are
 * done; all: true lists them too. 'out' first. Nothing changes here.
 */
export function templateHints(tpl, trips, debriefs, items, { all = false } = {}) {
  const done = debriefs.filter((d) => d.status === 'done');
  if (!tpl || done.length < TEMPLATE_AFTER) return [];
  const tripById = Object.fromEntries(trips.map((t) => [t.id, t]));
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const rows = done
    .map((d) => ({ d, t: tripById[d.tripId] }))
    .filter((x) => x.t)
    .sort((a, b) => (b.t.startDate ?? '').localeCompare(a.t.startDate ?? ''));
  const onTrip = (tr, itemId) => (tr.entries ?? []).some((e) => e.itemId === itemId);
  const missed = (d, itemId) => (d.missing ?? []).some((m) => m.itemId === itemId);
  const out = [];
  const have = new Set((tpl.entries ?? []).map((e) => e.itemId));
  for (const itemId of have) {
    const item = byId[itemId];
    if (!item || alwaysKeep(item)) continue;
    const counted = rows.filter(({ d, t: tr }) => onTrip(tr, itemId) && weatherCounts(item, tr) && gearKnown(d));
    const streak = [];
    for (const { d, t: tr } of rows) {
      if (missed(d, itemId)) break; // missing on a newer trip: it was needed
      if (!onTrip(tr, itemId) || !weatherCounts(item, tr) || !gearKnown(d)) continue; // skipped, not counted (Noah «1a» 19.12.2026: no answer about the gear)
      if (d.items?.[itemId] !== 'unused') break;
      streak.push(tr);
    }
    if (streak.length >= LEAVE_AFTER)
      out.push({
        id: `out:${itemId}`, kind: 'out', itemId, name: nameOf(item),
        why: t('Not used on {trips}.', { trips: streak.map((x) => x.title).join(', ') }),
        count: streak.length, of: counted.length, trips: streak.map(tripSource),
      });
  }
  const missing = {};
  for (const { d, t: tr } of rows) for (const m of d.missing ?? []) if (m.itemId && !have.has(m.itemId) && !(missing[m.itemId] ?? []).includes(tr)) (missing[m.itemId] ??= []).push(tr);
  for (const [itemId, list] of Object.entries(missing)) {
    const item = byId[itemId];
    if (list.length < 2 || !item || item.ownership === 'gone') continue;
    // 5b: a newer trip that had it on without using it wins over the older "missing".
    const newest = list[0].startDate ?? '';
    const newer = rows.some(({ d, t: tr }) => (tr.startDate ?? '') > newest && onTrip(tr, itemId) && weatherCounts(item, tr) && d.items?.[itemId] === 'unused');
    if (newer) continue;
    const of = rows.filter(({ d, t: tr }) => missed(d, itemId) || weatherCounts(item, tr)).length;
    out.push({ id: `in:${itemId}`, kind: 'in', itemId, name: nameOf(item), why: t('Missing on {trips}.', { trips: list.map((x) => x.title).join(', ') }), count: list.length, of, trips: list.map(tripSource) });
  }
  if (all) return out;
  const n = done.length;
  return out.filter((h) => !hintResting(tpl, h.id, n));
}

/** One decision for the template's history (AP25): applied or turned down, with the trips behind it. */
export function hintEntry(hint, decision, done, now = new Date().toISOString()) {
  return {
    hintId: hint.id,
    kind: hint.kind,
    itemId: hint.itemId,
    name: hint.name,
    decision,
    at: now,
    doneCount: done,
    trips: (hint.trips ?? []).map((x) => x.id),
    tripTitles: (hint.trips ?? []).map((x) => x.title),
  };
}

/** "Not now" (Noah 4a): the template only remembers the decision; its items stay as they are. */
export const rejectTemplateHint = (tpl, hint, done, now = new Date().toISOString()) => ({ ...tpl, hintLog: [...(tpl.hintLog ?? []), hintEntry(hint, 'rejected', done, now)] });

/**
 * Apply one hint to a template: take the item out, or put it in its usual bag.
 * v0.28.0 (AP25): with done (the number of finished debriefs) the decision goes into tpl.hintLog.
 */
export function applyTemplateHint(tpl, hint, items, now = new Date().toISOString(), done = null) {
  const log = done == null ? {} : { hintLog: [...(tpl.hintLog ?? []), hintEntry(hint, 'applied', done, now)] };
  if (hint.kind === 'out') return { ...tpl, entries: tpl.entries.filter((e) => e.itemId !== hint.itemId), ...log, updatedAt: now };
  const item = items.find((i) => i.id === hint.itemId);
  return { ...tpl, entries: [...tpl.entries, { itemId: hint.itemId, slot: item?.defaultBag ?? 'seat', qty: 1 }], ...log, updatedAt: now };
}
