/**
 * «Favoriten verlässlich» (Noah «3a» 06.12.2026): the one list of favourites for the phone and the computer. Every place that shows or
 * changes favourites (the star on a page, the page «Favoriten», Heute, the search, the window «All») reads and writes it here, so they
 * can never disagree. The list lives in one settings record (`QUICK_ALL`); while it does not exist, the two records of the earlier
 * versions are read as one (quicklinks.js `quickFrom`), and `shareQuick` writes the shared record once. The old records stay untouched.
 */
import { liveQuery } from 'dexie';
import { db } from '../db.js';
import { QUICK_ALL, QUICK_KEYS, quickFrom } from './quicklinks.js';

const rows = () => db.settings.bulkGet([QUICK_ALL, QUICK_KEYS.computer, QUICK_KEYS.phone]);
const valuesOf = ([all, computer, phone]) => ({ all: all?.value, computer: computer?.value, phone: phone?.value });

/** The list as a plain record { groups, pins }. */
export const readQuick = async () => quickFrom(valuesOf(await rows()));

/** Save the list (the one record). */
export const saveQuick = (v) => db.settings.put({ key: QUICK_ALL, value: JSON.parse(JSON.stringify(v)) });

/** A live query of the list, for `liveQuery(...)` blocks that read other settings too. */
export const quickQuery = () => readQuick();

/** Watch the list: `set(record)` with every change; returns the stop function. */
export function watchQuick(set) {
  const sub = liveQuery(readQuick).subscribe({ next: set, error: () => {} });
  return () => sub.unsubscribe();
}

/** Once per start: only the old records exist → write them as the one list (nothing is deleted). */
export async function shareQuick() {
  try {
    const r = await rows();
    if (r[0] || (!r[1] && !r[2])) return;
    await saveQuick(quickFrom(valuesOf(r)));
  } catch {
    /* the next read merges them again; nothing is lost */
  }
}
