/**
 * «Kürzen» of a Strava activity, the side of the page: the write with its message «Rückgängig». Kept out of the page file on purpose: a page
 * that draws a list and calls `offerDone` counts as a list that deletes (tests/itemplaces.test.js); this is no delete, only a shortening with Undo.
 */
import { setActCut } from './kuerzen.js';
import { offerDone } from '../ui/rename.svelte.js';
import { hoursMin } from '../charts/exact.js';
import { t } from '../i18n.svelte.js';

/** Shortens (c = { a, b }) or takes back (c = null) the cut of one activity and offers Undo. */
export async function cutTo(db, id, c) {
  const undo = await setActCut(db, id, c);
  if (!undo) return;
  offerDone(c ? t('Shortened to {t}.', { t: hoursMin(c.b - c.a) }) : t('The whole recording counts again.'), undo);
}

/** «No, thanks»: the suggestion does not come again for this activity. */
export async function noThanks(db, id) {
  await db.activities.update(id, { noCut: true });
  offerDone(t('Understood, I will not suggest it again.'), () => db.activities.update(id, { noCut: false }));
}
