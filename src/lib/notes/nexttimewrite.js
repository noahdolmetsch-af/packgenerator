// «Fürs nächste Mal»: ticking a note off («Done for now») with Undo; the database part of NextTimeNotes.svelte.
import { db } from '../db.js';
import { t } from '../i18n.svelte.js';
import { offerDone } from '../ui/rename.svelte.js';
import { noteTitle } from '../notebook.js';

/** The note no longer comes back; «Undo» puts it back. Nothing is deleted. */
export async function tickOff(note) {
  await db.notes.update(note.id, { nextDone: true });
  offerDone(t('«{name}» will not come back.', { name: noteTitle(note) || t('Note') }), () => db.notes.update(note.id, { nextDone: false }));
}
