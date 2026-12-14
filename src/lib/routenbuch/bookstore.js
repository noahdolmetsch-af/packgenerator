/**
 * The book data of a race (Noah 13.12.2026 «3a»): loaded once from a file, kept on this device in the same place as the other
 * places of a race (the table «meta», like `race-poi:<id>`): not in the backup, not synced, a second load replaces it.
 * Nothing is kept in the code: the file comes from Noah's own folder.
 */
import { liveQuery } from 'dexie';
import { db } from '../db.js';
import { bookOf } from './book.js';

export const BOOK_KEY = 'routenbuch-daten:';

/** Live: { at, data: book } of this race, or null. */
export const bookQuery = (id) => liveQuery(async () => (await db.meta.get(BOOK_KEY + id)) ?? null);

export async function saveBook(id, book) {
  await db.meta.put({ key: BOOK_KEY + id, at: new Date().toISOString(), data: book });
}
export const removeBook = (id) => db.meta.delete(BOOK_KEY + id);

/** Reads the text of a chosen file: { book } kept on this device, or { error: 'json' | 'shape' }. */
export async function importBookText(id, text) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    return { error: 'json' };
  }
  const book = bookOf(raw);
  if (!book) return { error: 'shape' };
  await saveBook(id, book);
  return { book };
}

/** The ticks of «Calls» (which places you have called): kept on this device next to the book data, not in the backup, not synced. */
export const TICK_KEY = 'routenbuch-haken:';
export const tickQuery = (id) => liveQuery(async () => (await db.meta.get(TICK_KEY + id)) ?? null);
export async function setTick(id, row, on) {
  const cur = (await db.meta.get(TICK_KEY + id))?.data ?? {};
  const next = { ...cur };
  if (on) next[row] = true;
  else delete next[row];
  await db.meta.put({ key: TICK_KEY + id, at: new Date().toISOString(), data: next });
}

/** The settings of the time plan (start, pace, breaks, sleep window): kept on this device next to the book data, not in the backup, not synced. */
export const PLAN_KEY = 'routenbuch-plan:';
export const planQuery = (id) => liveQuery(async () => (await db.meta.get(PLAN_KEY + id)) ?? null);
/** Sets some fields of the plan settings: read fresh from the device inside one transaction, so two quick changes both stay. */
export const setPlan = (id, patch) =>
  db.transaction('rw', db.meta, async () => {
    const cur = (await db.meta.get(PLAN_KEY + id))?.data ?? {};
    await db.meta.put({ key: PLAN_KEY + id, at: new Date().toISOString(), data: { ...cur, ...patch } });
  });
export const resetPlan = (id) => db.meta.delete(PLAN_KEY + id);

/** The book data of this race once (not live): { at, data: book } or null. */
export const readBook = async (id) => (await db.meta.get(BOOK_KEY + id)) ?? null;
