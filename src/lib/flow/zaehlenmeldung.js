/**
 * The older clear workouts count once by themselves (Noah 06.12.2026, fitbitauto.js countOlder), and the person is told what was counted, by sport,
 * with Undo (the usual 8 seconds). Run by the card «Zählen?» and the quiet line on Heute, whichever opens first; the mark makes it once.
 */
import { countOlder, undoOlder } from './fitbitauto.js';
import { offerDone } from '../ui/rename.svelte.js';
import { actName } from './ui.svelte.js';
import { tn, num } from '../i18n.svelte.js';

const SHOWN = 5;

/** data: what readZaehlen() read. → how many were counted (0 when nothing was to do). */
export async function countOlderWithMessage(db, today, data) {
  const r = await countOlder(db, today, data);
  if (!r) return 0;
  const name = (id) => actName(data.acts.find((a) => a.id === id));
  const list = r.groups.slice(0, SHOWN).map((g) => `${num(g.n)}× ${name(g.actId)}`).join(', ') + (r.groups.length > SHOWN ? ' …' : '');
  offerDone(tn(r.n, '{n} older workout counted: {list}.', '{n} older workouts counted: {list}.', { list }), () => undoOlder(db, r.entries.map((e) => e.id), r.before));
  return r.n;
}
