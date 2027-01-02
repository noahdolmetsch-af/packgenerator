/**
 * «Rennsetups» und «Bestes Material»: the writes. Every change goes through `changeSetting` (one transaction on the settings record) and
 * gives back what Undo needs, so each step can be taken back. Pieces for Material are made with `newItem` (the same as «Träume und Wünsche»).
 * Not pure (database), the rules are in teile.js and bestes/karten.js.
 */
import { db as appDb } from '../db.js';
import { loadTemplates, saveTemplates } from '../templates.js';
import { newItem } from '../gearimport.js';
import { categoryOfBereich } from '../bestes/bereiche.js';
import { withOwnership, itemFromCard } from '../bestes/karten.js';
import { matchGear, templateFromSetup, teileOf, newTeil, withTeil } from './teile.js';
import { withRace } from './rennen.js';

export const RIG_KEY = 'rigLinks';
const plain = (v) => JSON.parse(JSON.stringify(v ?? null));
export const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

/** Change one record of the settings table through fn(value) → new value; returns Undo (the record as it was, or gone if there was none). */
export async function changeSetting(key, fn, db = appDb) {
  return db.transaction('rw', db.settings, async () => {
    const before = await db.settings.get(key);
    await db.settings.put({ ...(before ?? {}), key, value: plain(fn(before?.value)) });
    return before ? () => db.settings.put(before) : () => db.settings.delete(key);
  });
}
const list = (v) => (Array.isArray(v) ? v : []);

/** Change the rig links (the setups); fn gets the whole list. */
export const changeRigs = (fn, db = appDb) => changeSetting(RIG_KEY, (v) => fn(list(v)), db);

/** A setup is saved: a new one is added, an existing one keeps what Inspiration and Mein Setup added (note, facts, teile). */
export const saveSetup = (link, db = appDb) => changeRigs((l) => (l.some((x) => x.id === link.id) ? l.map((x) => (x.id === link.id ? { ...x, ...link } : x)) : [...l, link]), db);
export const removeSetup = (id, db = appDb) => changeRigs((l) => l.filter((x) => x.id !== id).map((x) => (x.raceId === id ? { ...x, raceId: null } : x)), db);
/** Change the parts of one setup: fn(link) → link. */
export const changeSetupParts = (id, fn, db = appDb) => changeRigs((l) => l.map((x) => (x.id === id ? fn(x) : x)), db);

/** «Liste einfügen»: all parsed rows go into the setup in one step (one Undo). Rows: { name, bag, g, area }. */
export const addTeile = (id, rows, db = appDb) => changeSetupParts(id, (l) => rows.reduce((x, r, i) => withTeil(x, newTeil(r, { id: `${uid('teil')}${i}` })), l), db);

/** The race (a trip) a setup is for, or none. */
export const setRace = (id, tripId, db = appDb) => changeSetupParts(id, (l) => withRace(l, tripId), db);

/**
 * «Als Vorlage übernehmen»: a template of the parts you have in Material. → { tpl, n, undo } (n = how many parts went in; 0 = nothing was made).
 */
export async function makeTemplate(link, db = appDb) {
  const items = await db.items.toArray();
  const existing = await loadTemplates(db);
  const sets = (await db.settings.get('sets'))?.value ?? [];
  const { tpl, n } = templateFromSetup(link, items, existing, { id: uid('tpl'), setsValue: sets });
  if (!n) return { tpl: null, n: 0, undo: null };
  await saveTemplates(db, [...existing, tpl]);
  return { tpl, n, undo: () => saveTemplates(db, existing) };
}

/** The parts still missing go to the wishlist (weight and area from the part; the setup in the note). → { n, undo } */
export async function wishMissing(link, db = appDb) {
  const all = await db.items.toArray();
  const { missing } = matchGear(teileOf(link), all);
  const made = [];
  for (const teil of missing) {
    const item = newItem({ name: teil.name, owned: false, weightG: teil.g, notes: `${link.title}${teil.bag ? ` · ${teil.bag}` : ''}` }, [...all, ...made], new Date().toISOString(), teil.area ? { category: categoryOfBereich(teil.area) } : null);
    made.push(item);
  }
  if (made.length) await db.items.bulkAdd(made);
  return { n: made.length, undo: () => db.items.bulkDelete(made.map((i) => i.id)) };
}

/** «Hab ich» / «Will ich» on a card: the piece in Material is made (or its ownership changes), the card remembers its id. → { undo } */
export async function ownCard(card, own, itemNow, db = appDb) {
  const now = new Date().toISOString();
  if (itemNow) {
    const before = itemNow;
    await db.items.put(withOwnership(itemNow, own, now));
    const undoCard = await changeSetting('bestesMaterial', (v) => list(v).map((c) => (c.id === card.id ? { ...c, itemId: before.id } : c)), db);
    return { undo: async () => (await db.items.put(before), undoCard()) };
  }
  const all = await db.items.toArray();
  const item = itemFromCard(card, own, all, now);
  await db.items.add(item);
  const undoCard = await changeSetting('bestesMaterial', (v) => list(v).map((c) => (c.id === card.id ? { ...c, itemId: item.id } : c)), db);
  return { item, undo: async () => (await db.items.delete(item.id), undoCard()) };
}
