/**
 * «Nicht gefahren» for a tour that counts as done (Noah 23.12.2026 «1d 2a», Thread «Erledigtes als «nicht gemacht» markieren»): the menu
 * point «Nicht gemacht» of a ridden or rated tour (list rows, tour page). It is the answer «No» of «Did you ride?» that planned tours had
 * since 21.12.2026 (trip/fixed.js rideAnswerChanges → `skipped`): the tour is no tour any more and counts nowhere (tripstate.js), its debrief
 * and its packing list stay saved. One message with «Rückgängig». Nothing new is stored.
 */
import { answerRide } from './reopen.svelte.js';
import { offerDone } from '../ui/rename.svelte.js';
import { t } from '../i18n.svelte.js';

/** trip: the trip or { id }; name: the title for the message. → true when it was marked. */
export async function notRidden(trip, name = '') {
  const undo = await answerRide({ id: trip?.id }, false);
  if (!undo) return false;
  offerDone(name ? t('«{name}» · marked «not ridden»', { name }) : t('Marked «not ridden»'), undo);
  return true;
}
