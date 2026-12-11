/** After the workshop visit was saved from the countdown: the toast with Undo (kept out of the page file, which only draws the steps). */
import { offerDone } from '../ui/rename.svelte.js';
import { removeVisit } from '../visitdb.js';

export function offerVisitUndo(message, id) {
  offerDone(message, id ? () => removeVisit(id) : null);
}
