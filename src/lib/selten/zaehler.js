/**
 * «Vereinfachen» 9: the writing side of the counter (nutzung.js): at every address change it notes the day for the
 * functions of that page. Only the day, only in the table «meta» of this device. It stops when you switch it off.
 * Reading and writing happen in one transaction, so a slow visit never overwrites what you just switched off or emptied.
 */
import { db } from '../db.js';
import { localDay } from '../localday.js';
import { NUTZUNG_KEY, nutzungOf, noteVisit } from './nutzung.js';

export function startCounting() {
  let features = null;
  const visit = async () => {
    try {
      features ??= (await import('../features.js')).FEATURES;
      const hash = location.hash;
      const today = localDay();
      await db.transaction('rw', db.table('meta'), async () => {
        const row = await db.table('meta').get(NUTZUNG_KEY);
        const rec = nutzungOf(row, today);
        if (!row) await db.table('meta').put({ key: NUTZUNG_KEY, ...rec });
        if (!rec.on) return;
        const next = noteVisit(rec, hash, today, features);
        if (next !== rec) await db.table('meta').put({ key: NUTZUNG_KEY, ...next });
      });
    } catch {
      /* counting is a convenience: never stop the app */
    }
  };
  window.addEventListener('hashchange', visit);
  visit();
  return () => window.removeEventListener('hashchange', visit);
}
