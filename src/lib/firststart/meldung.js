/**
 * The note after the examples came in (Noah «1a-5a» 07.12.2026, Idee 2): short, with one button that opens the
 * example trip, so the person does not have to scroll Heute to find what the note promised. No new card.
 * Used by the welcome window and by «Starte hier» (Mit Beispielen füllen).
 */
import { offerDone } from '../ui/rename.svelte.js';
import { switchTrip } from '../nav.js';
import { interestsOf } from '../firststart.js';
import { t } from '../i18n.svelte.js';

/** The example that is worth a look first: the planned trip, else the ridden day ride. null: no trip in the examples (only «Active»). */
export function exampleTarget(interests) {
  const want = interestsOf(interests);
  if (want.includes('nights')) return { id: 'ex-trip', label: 'See the example trip ›' };
  if (want.includes('days')) return { id: 'ex-past', label: 'See the example ride ›' };
  return null;
}

/** value: what chooseStart / fillExamples returned. */
export function sayExamples(value) {
  const target = exampleTarget(value?.interests);
  const text = target ? t('The examples are in: two trips, a bike and some gear. Remove them under Me › Data and backup.') : t('The examples are in: your starter activities. Remove them under Me › Data and backup.');
  return offerDone(text, null, 12000, target ? { label: t(target.label), run: () => switchTrip(target.id, '#/pack') } : null);
}
