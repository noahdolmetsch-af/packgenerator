/**
 * «Immer so?» (Probe 5, docs/decisions/immerso.md): the one row of «Jetzt dran» that asks. Loaded only when Heute is ready
 * (home/heute/jetzt/immerso.svelte.js imports it with import()), so Heute's first file stays small and no import goes in a circle.
 */
import { Repeat } from '@lucide/svelte';
import { db } from '../db.js';
import { t } from '../i18n.svelte.js';
import { ops } from '../bedienung.svelte.js';
import { BAG } from '../gear.js';
import { ROW_KINDS, ROWS_KEY, putOff, isHidden } from '../home/rows.js';
import { offerDone } from '../ui/rename.svelte.js';
import { bagAsks, careAsks, laterAsks, pickAsk } from './immerso.js';

/** Is the trial switched on (Me › Appearance › To try out)? */
export const on = () => !!ops.immerso;

const bagName = (key) => (BAG[key] ? t(BAG[key]) : key);
const kindName = (kind) => t(ROW_KINDS.find((k) => k.kind === kind)?.name ?? kind);

/** The words of one question: { text, hint }. */
export function askWords(a) {
  if (a.kind === 'bag')
    return {
      text: t('Always like this? {item}: {bag} from now on', { item: a.name, bag: bagName(a.slot) }),
      hint: t('On {n} of your last {of} trips you put it there.', { n: a.n, of: a.of }),
    };
  if (a.kind === 'care')
    return {
      text: t('Always like this? {care} on the {bike} every {km} km instead of {from} km', { care: t(a.careName), bike: a.bikeName, km: a.everyKm, from: a.from }),
      hint: t('Your last three times were {gaps} km apart.', { gaps: a.gaps.join(', ') }),
    };
  return {
    text: t('Always like this? Leave out «{row}» for good', { row: kindName(a.rowKind) }),
    hint: t('You put this row off on {n} days lately. «Choose rows» brings it back.', { n: a.n }),
  };
}

/** The row for today from what the app keeps (st: the settings and lists), or none: [] | [row]. */
export function questionRows(st, today) {
  const hidden = (key) => isHidden({ key: `immerso:${key}` }, st.rows, today);
  const asks = [...bagAsks({ items: st.items, trips: st.trips, debriefs: st.debriefs, off: st.off }), ...careAsks(st.bikes), ...laterAsks(st.cfg, st.rows, today)];
  const a = pickAsk(asks, st.cfg, today, hidden);
  if (!a) return [];
  const w = askWords(a);
  const key = `immerso:${a.key}`;
  const later = async () => {
    const before = st.rows;
    await db.settings.put({ key: ROWS_KEY, value: putOff(before, { key, text: w.text }, today) });
    offerDone(t('Asked again in a week.'), () => db.settings.put({ key: ROWS_KEY, value: before }));
  };
  const yes = async () => (await import('./apply.js')).sayYes(a, today);
  const no = async () => (await import('./apply.js')).sayNo(a, today);
  return [
    {
      key,
      tone: 'info',
      ask: true, // Home.svelte puts a question right after the urgent rows
      ic: Repeat,
      text: w.text,
      hint: w.hint,
      act: { label: t('Yes, always'), run: yes },
      act2: { label: t('No, thanks'), run: no, quiet: true },
      later,
    },
  ];
}
