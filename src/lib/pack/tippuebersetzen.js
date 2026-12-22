/** Translates one tip into German on the device and keeps the German text next to the English one (`ruleDe` of every learning with that text). */
import { db } from '../db.js';
import { toGerman } from './uebersetzer.js';

export async function translateTip(rule) {
  const de = await toGerman(rule);
  if (!de) throw new Error('empty');
  const same = (await db.learnings.toArray()).filter((l) => l.rule === rule);
  for (const l of same) await db.learnings.update(l.id, { ruleDe: de });
  return same.length;
}
