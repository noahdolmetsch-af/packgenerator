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

// One reading for everybody (07.12.2026, «App reagiert auf jeden Haken» S2): the card on Heute, the card «Letzte Aktivität» and the page ask for the same
// bundle; each one used to start its own liveQuery (a full read of many stores at every change). Now the first asker starts it, the others share it,
// and the last one to leave stops it.
let hub = null; // { today, subs: Set<fn>, stop, bundle }

function open(today) {
  const h = { today, subs: new Set(), stop: null, bundle: undefined };
  const sub = liveQuery(() => ladeZiele(db, today, new Date())).subscribe((bundle) => {
    h.bundle = bundle;
    last = { today, bundle, at: Date.now() };
    for (const fn of h.subs) fn(bundle);
  });
  h.stop = () => sub.unsubscribe();
  return h;
}

/** today: YYYY-MM-DD. → a store with the data bundle of quellen.js (the kept answer, or undefined while reading). */
export const zieleQuery = (today) => ({
  subscribe(next) {
    const old = h0(today)?.bundle ?? kept(today);
    if (old) next(old);
    if (!hub || hub.today !== today) {
      hub?.stop();
      hub = open(today);
    }
    const mine = hub;
    mine.subs.add(next);
    return () => {
      mine.subs.delete(next);
      if (!mine.subs.size) {
        mine.stop();
        if (hub === mine) hub = null;
      }
    };
  },
});
const h0 = (today) => (hub && hub.today === today ? hub : null);
