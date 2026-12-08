/**
 * «Ziele im Blick»: the live reading for the page and the card on Heute. One query, computed again when the data changes. Nothing is read
 * at the start of Heute: the card asks for it a moment after the first paint (Tempo rule).
 *
 * The last answer is kept for a few minutes (Gesamtklicktest B5, 07.12.2026: «Ich lese deine Ziele …» stood for seconds on a slow device):
 * whoever asks next (the page, after the card on Heute had read) gets it at once and the fresh reading replaces it a moment later.
 */
import { liveQuery } from 'dexie';
import { db } from '../db.js';
import { ladeZiele } from './laden.js';

/** How long the last answer may be shown while the new one is being read. */
export const KEEP_MS = 10 * 60_000;
let last = null; // { today, bundle, at }

/** The answer kept for `today`, or null. */
export const kept = (today, now = Date.now()) => (last && last.today === today && now - last.at < KEEP_MS ? last.bundle : null);

/** today: YYYY-MM-DD. → a store with the data bundle of quellen.js (the kept answer, or undefined while reading). */
export const zieleQuery = (today) => {
  const live = liveQuery(() => ladeZiele(db, today, new Date()));
  return {
    subscribe(next) {
      const old = kept(today);
      if (old) next(old);
      const sub = live.subscribe((bundle) => {
        last = { today, bundle, at: Date.now() };
        next(bundle);
      });
      return () => sub.unsubscribe();
    },
  };
};
