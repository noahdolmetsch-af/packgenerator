// Aufräumhilfe: writes the chosen topics and offers «Undo» (the part of NoteCleanup.svelte that touches the database).
import { db } from '../db.js';
import { tn } from '../i18n.svelte.js';
import { offerDone } from '../ui/rename.svelte.js';
import { applyCleanup } from './cleanup.js';

/** Writes what changes, offers Undo; returns how many notes changed. Nothing is deleted. */
export async function writeCleanup(notes, choice, names) {
  const { after, before } = applyCleanup(notes, choice, names);
  if (!after.length) return 0;
  await db.notes.bulkPut(after);
  offerDone(tn(after.length, '{n} note sorted into a topic.', '{n} notes sorted into topics.'), () => db.notes.bulkPut(before));
  return after.length;
}
