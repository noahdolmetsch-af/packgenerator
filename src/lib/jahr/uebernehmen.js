/**
 * «Übernehmen» (Mein Jahr, Noah «1-5a» 01.01.2027): one offer becomes one year goal, with the calm note «… Undo». Only this tap writes;
 * the record is the one of Aktiv › Goals (flow/yeargoals.js YEAR_GOALS_KEY). Undo puts the record back as it was.
 */
import { db } from '../db.js';
import { YEAR_GOALS_KEY } from '../flow/yeargoals.js';
import { offerDone } from '../ui/rename.svelte.js';
import { t } from '../i18n.svelte.js';

/** goals: the year goals as they are now (goalsOf), before: the stored value (or undefined), offer: { key, of }, name: the goal's name for the note. */
export async function takeOffer({ goals, before, offer, name }) {
  await db.settings.put({ key: YEAR_GOALS_KEY, value: { ...goals, [offer.key]: { on: true, of: offer.of } } });
  offerDone(t('Taken over as a year goal: {name}.|jahr', { name }), () => db.settings.put({ key: YEAR_GOALS_KEY, value: before ?? {} }));
}
