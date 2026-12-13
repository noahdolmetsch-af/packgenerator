/**
 * «Eine Liste für Träume, Wunschliste, Ideen» (Noah «2b» 13.12.2026, Navigationstest Vorschlag 3, nur Anzeige): the ONE place that reads the
 * overview of lib/ideen/uebersicht.js from the database. The page Ich › Träume, Wunschliste, Ideen and the line «an einem Ort» on the Kompass,
 * the dreams and the wishlist read the same numbers from here (rule «Neue Zahl nur an der gemeinsamen Stelle»). Nothing is stored.
 */
import { liveQuery } from 'dexie';
import { db } from '../db.js';
import { DREAMS_KEY } from '../dreams.js';
import { COMPASS_KEY } from '../compass.js';
import { LISTS_KEY } from '../ownlists.js';
import { overview } from './uebersicht.js';

/** subscribe(next) → unsubscribe. next gets { dreams, wishes, ideas } (see overview); an error gives the empty overview. */
export function watchIdeen(next) {
  const sub = liveQuery(async () => {
    const [dr, co, li, items, longings] = await Promise.all([
      db.settings.get(DREAMS_KEY),
      db.settings.get(COMPASS_KEY),
      db.settings.get(LISTS_KEY),
      db.items.toArray(),
      db.frei.where('kind').equals('longing').toArray(),
    ]);
    return overview({ dreams: dr?.value, compass: co?.value, lists: li?.value, longings, items });
  }).subscribe({ next, error: () => next(overview()) });
  return () => sub.unsubscribe();
}
