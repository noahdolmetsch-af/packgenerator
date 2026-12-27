/**
 * «Ohne Datum planen» for a tour that counts as ridden or rated (Noah 27.12.2026 «a», Thread «Karte «Datum vorbei» am Handy reparieren»,
 * docs/decisions/gefahrene-touren-link.md): the menu point of a list row. The tour is planned again without a start day (it stands in
 * «Geplant» as «Kein Datum»), its packing list and its debrief stay saved, and it counts as ridden no more. One message with «Rückgängig».
 */
import { planWithoutDate } from './reopen.svelte.js';
import { offerDone } from '../ui/rename.svelte.js';
import { t } from '../i18n.svelte.js';

/** trip: the trip or { id }; name: the title for the message. → true when it was changed. */
export async function planUndated(trip, name = '') {
  const undo = await planWithoutDate({ id: trip?.id });
  if (!undo) return false;
  offerDone(name ? t('«{name}» · planned without a date', { name }) : t('Planned without a date'), undo);
  return true;
}
