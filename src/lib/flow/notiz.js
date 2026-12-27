/**
 * «Notiz zu jedem Haken»: the writing of the note (rules and places: notiztext.js). Kept apart from the rules so that flow.js (newEntry) can read
 * them without reaching the database.
 */
import { changeEntry } from '../flowdb.js';
import { cleanNote, noteOf, withNote } from './notiztext.js';

export { MAX_NOTE, cleanNote, noteOf, withNote, tickNote, stravaNotesOf } from './notiztext.js';

/**
 * Save the note of a tick where it lives (see above) and say what was there before, for «Rückgängig».
 * → { before: text } or null when the tick is gone.
 */
export async function saveTickNote(db, e, text) {
  if (!e?.id) return null;
  const n = cleanNote(text);
  if (e.stravaId != null) {
    const a = await db.activities.get(String(e.stravaId));
    if (a) {
      const before = cleanNote(a.note) || noteOf(e);
      await db.activities.update(a.id, { note: n });
      if (noteOf(e)) await changeEntry(db, e.id, (x) => withNote(x, '')); // one note: the one of the activity
      return { before };
    }
  }
  let before = '';
  const saved = await changeEntry(db, e.id, (x) => {
    before = noteOf(x);
    return withNote(x, n);
  });
  return saved ? { before } : null;
}
