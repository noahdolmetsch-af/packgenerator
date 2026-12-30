/**
 * «Träume und Wünsche» arbeiten (Noah «alle Funde» 29.12.2026, Funde F1 und F2 des Impeccable-Tests): the rows of the overview
 * (lib/ideen/uebersicht.js) can be added, changed and deleted right on the page, each in the place it really lives in
 * (the dreams of Touren, the boxes of Mein Kompass, the travel wishes of Freie Zeit, the wishes of Material, the list «My ideas»).
 * The overview itself stays a pure reader; only this file writes. Every change returns what Undo needs.
 *
 *   addTo('dreams' | 'wishes' | 'ideas', text, { t }) → { undo } (a wish is a piece in Material with the ownership «wishlist»; price and weight come there)
 *   renameRow(row, text)                            → { undo } (a wish opens its item in Material, there is no rename here)
 *   removeRow(row)                                  → { undo } (puts it back exactly as it was)
 */
import { db as appDb } from '../db.js';
import { DREAMS_KEY, newDream, storeOf } from '../dreams.js';
import { COMPASS_KEY, compassOf, editEntry, removeEntry } from '../compass.js';
import { LISTS_KEY, IDEAS_ID, ideasList, addPoint, editPoint, removePoint } from '../ownlists.js';
import { loadLists } from '../listsdb.js';
import { deleteItems, undoBulk } from '../gear/bulk.js';
import { newItem } from '../gearimport.js';

const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const plain = (v) => JSON.parse(JSON.stringify(v ?? null));

/** Change one record of the settings table through fn(value) → new value; returns Undo (the record as it was, or gone if there was none). */
async function changeSetting(db, key, fn) {
  return db.transaction('rw', db.settings, async () => {
    const before = await db.settings.get(key);
    await db.settings.put({ key, value: plain(fn(before?.value)) });
    return before ? () => db.settings.put(before) : () => db.settings.delete(key);
  });
}

/** What kinds of rows can be renamed here (a wish has its own window in Material). */
export const canRename = (row) => !!row && row.kind !== 'wish';

/** A new dream (the title, kind guessed) or a new idea (the point of the list «My ideas»; the list is made the first time). */
export async function addTo(word, text, { t = (s) => s, db = appDb } = {}) {
  const tx = String(text ?? '').trim();
  if (!tx) return { undo: null };
  if (word === 'dreams') {
    const undo = await changeSetting(db, DREAMS_KEY, (v) => {
      const store = storeOf(v);
      return { ...(v && typeof v === 'object' && !Array.isArray(v) ? v : {}), dreams: [...store.dreams, newDream({ title: tx }, { id: uid('dream'), kinds: store.kinds })], kinds: store.kinds };
    });
    return { undo };
  }
  if (word === 'wishes') {
    const item = newItem({ name: tx, owned: false }, await db.items.toArray());
    await db.items.add(item);
    return { undo: () => db.items.delete(item.id) };
  }
  if (word === 'ideas') {
    const before = await loadLists(db);
    const all = before.some((l) => l.id === IDEAS_ID) ? before : [...before, ideasList(t('My ideas'))];
    await db.settings.put({ key: LISTS_KEY, value: plain(all.map((l) => (l.id === IDEAS_ID ? addPoint(l, tx, { id: uid('id') }) : l))) });
    return { undo: () => db.settings.put({ key: LISTS_KEY, value: before }) };
  }
  return { undo: null };
}

/** A row gets another name where it lives. Returns { undo } or { undo: null } when nothing changed. */
export async function renameRow(row, text, { db = appDb } = {}) {
  const tx = String(text ?? '').trim();
  if (!canRename(row) || !tx || tx === row.text) return { undo: null };
  if (row.kind === 'dream') return { undo: await changeSetting(db, DREAMS_KEY, (v) => { const s = storeOf(v); return { ...(v && !Array.isArray(v) ? v : {}), dreams: s.dreams.map((d) => (d.id === row.rid ? { ...d, title: tx } : d)), kinds: s.kinds }; }) };
  if (row.kind === 'compass') return { undo: await changeSetting(db, COMPASS_KEY, (v) => editEntry(compassOf(v), row.rid, { text: tx })) };
  if (row.kind === 'idea') return { undo: await changeSetting(db, LISTS_KEY, (v) => (Array.isArray(v) ? v : []).map((l) => (l.id === IDEAS_ID ? editPoint(l, row.rid, { text: tx }) : l))) };
  if (row.kind === 'longing') {
    const before = await db.frei.get(row.rid);
    if (!before) return { undo: null };
    // the page shows the place of a thought, else its text: change the one that is shown
    await db.frei.put(before.data?.dest ? { ...before, data: { ...before.data, dest: tx } } : { ...before, text: tx });
    return { undo: () => db.frei.put(before) };
  }
  return { undo: null };
}

/** Takes a row away where it lives. Returns what Undo needs: { undo }. (A wish also leaves the trips it is on, like in Material.) */
export async function removeRow(row, { db = appDb } = {}) {
  if (!row) return { undo: null };
  if (row.kind === 'dream') return { undo: await changeSetting(db, DREAMS_KEY, (v) => { const s = storeOf(v); return { ...(v && !Array.isArray(v) ? v : {}), dreams: s.dreams.filter((d) => d.id !== row.rid), kinds: s.kinds }; }) };
  if (row.kind === 'compass') return { undo: await changeSetting(db, COMPASS_KEY, (v) => removeEntry(compassOf(v), row.rid)) };
  if (row.kind === 'idea') return { undo: await changeSetting(db, LISTS_KEY, (v) => (Array.isArray(v) ? v : []).map((l) => (l.id === IDEAS_ID ? removePoint(l, row.rid) : l))) };
  if (row.kind === 'longing') {
    const before = await db.frei.get(row.rid);
    if (!before) return { undo: null };
    await db.frei.delete(row.rid);
    return { undo: () => db.frei.put(before) };
  }
  if (row.kind === 'wish') {
    const snap = await deleteItems(db, [row.rid]);
    return { undo: () => undoBulk(db, snap) };
  }
  return { undo: null };
}
