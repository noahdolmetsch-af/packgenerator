<script>
  /**
   * Lernkreislauf (Auswerten P2): what a finished try of this finding showed, in «Gut tut» instead of «Test it» again.
   * Reads the try and the same value as its look back in «Experiment mit Ende» (Versuche.svelte); stores nothing.
   * Data loads only while the finding is open (this part sits in its detail).
   */
  import { FlaskConical } from '@lucide/svelte';
  import { t, num } from '../i18n.svelte.js';
  import { analyseData } from '../analyse/data.svelte.js';
  import { analyseGroups, itemsByKey } from '../analyse/catalog.js';
  import { valueText, unitText } from '../analyse/format.js';
  import { localDay } from '../localday.js';
  import { dmy, addDays } from './base.js';
  import { KEEP } from './versuche.js';
  import { RIDE_METRICS, expResult } from './versuch-wert.js';
  import { triedEnd, recheckOf } from './nachpruefung.js';

  let { e } = $props();
  const today = localDay();
  const ride = $derived(RIDE_METRICS.includes(e.metric));
  const data = analyseData({ from: () => addDays(e.from, -e.days) });
  const mi = $derived(e.metric && !ride ? itemsByKey(analyseGroups({ table: data.table, weights: data.weights, ctx: data.ctx, acts: data.acts, log: data.log, ownKeys: data.ownKeys })).get(e.metric) : null);
  const res = $derived(mi?.get ? expResult(e, mi.get, triedEnd(e)) : null);
  const rc = $derived(mi?.get ? recheckOf(e, mi.get, today) : null);
  const keep = $derived(KEEP.find((k) => k.key === e.review?.keep));
  const vt = (v) => `${valueText(mi, v, num)} ${unitText(mi)}`.trim();
  const SHORT = { up: 'clearly higher|tried', down: 'clearly lower|tried', unclear: 'no clear difference|tried' };
  const LATER = { holds: 'still holds|recheck', faded: 'faded since|recheck', turned: 'turned since|recheck' };
</script>

<div class="vo" data-try-done={e.id}>
  <p class="vo-h"><FlaskConical size={16} aria-hidden="true" /><span><b>{t('Tried {from} – {to}:|tried', { from: dmy(e.from), to: dmy(triedEnd(e)) })}</b> {keep ? t(keep.label) : t('finished|tried')}</span></p>
  {#if res && res.verdict !== 'few'}
    <p class="vo-s" data-try-done-value={res.verdict}>
      {t('{name} during the try {a}, before {b}|tried', { name: mi.name, a: vt(res.during.mean), b: vt(res.before.mean) })} · {t(SHORT[res.verdict])}{#if rc?.due && LATER[rc.verdict]}{' '}· <span data-try-done-later={rc.verdict}>{t(LATER[rc.verdict])}</span>{/if}
    </p>
  {/if}
  <a href="#/me/ruhig/versuche">{t('Open the try')}</a>
</div>

<style>
  .vo {
    display: grid;
    gap: 2px;
  }
  .vo p {
    margin: 0;
  }
  .vo-h {
    display: flex;
    gap: 6px;
    align-items: center;
  }
  .vo-s {
    color: var(--ink-2);
    font-size: var(--fs-label);
  }
</style>
