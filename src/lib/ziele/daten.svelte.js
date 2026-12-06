/**
 * «Ziele im Blick»: the live reading for the page and the card on Heute. One query, computed again when the data changes. Nothing is read
 * at the start of Heute: the card asks for it a moment after the first paint (Tempo rule).
 */
import { liveQuery } from 'dexie';
import { db } from '../db.js';
import { ladeZiele } from './laden.js';

/** today: YYYY-MM-DD. → a store with the data bundle of quellen.js (undefined while reading). */
export const zieleQuery = (today) => liveQuery(() => ladeZiele(db, today, new Date()));
