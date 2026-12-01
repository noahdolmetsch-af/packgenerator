<script>
  /**
   * «Gemeinden» on Heute (Noah 27.11.2026 «1a»): one quiet line «Gemeinden: 849 von 2134», a tap opens the tours for new municipalities (the goal itself is the card on Neuland). No tile.
   * Tempo: the line reads only the small count kept by Neuland (jagd.js, db.meta); it never works through your rides itself.
   * Without a kept count (Neuland not opened yet) there is no line. «Ausblenden» switches it off; the goal card on Neuland brings it back.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { SNAP_KEY, ROW_KEY, snapRead, rowOn } from './jagd.js';
  import { t, tn } from '../i18n.svelte.js';
  import { Target } from '@lucide/svelte';

  const snapQ = liveQuery(async () => snapRead((await db.meta.get(SNAP_KEY))?.value));
  const rowQ = liveQuery(async () => (await db.settings.get(ROW_KEY))?.value ?? null);
  const show = $derived($snapQ && $rowQ !== undefined && rowOn($rowQ));
  const hide = () => db.settings.put({ key: ROW_KEY, value: { on: false } });
</script>

{#if show}
  <div class="gr" data-section="gemeinden" data-gemeinden-zeile>
    <a class="row" href="#/trips/gemeinden">
      <Target size={20} aria-hidden="true" />
      <span class="tx"><b>{t('Municipalities: {n} of {total}', { n: $snapQ.been, total: $snapQ.total })}</b><small>{tn($snapQ.left, '{n} still missing. A tap shows where.', '{n} still missing. A tap shows where.')}</small></span>
    </a>
    <button type="button" class="btn sm no" onclick={hide} data-gemeinden-zeile-hide>{t('Hide')}</button>
  </div>
{/if}

<style>
  /* the look of «Adventure of the month» */
  .gr { display: flex; flex-wrap: wrap; align-items: center; gap: 0 var(--sp-2); margin: 0 0 14px; padding-right: 10px; border: 1px solid var(--line); border-radius: var(--radius-card); background: var(--card); }
  .row { display: flex; flex: 1 1 14em; min-width: 0; align-items: center; gap: 12px; min-height: var(--row); padding: 8px 4px 8px 14px; color: var(--ink); text-decoration: none; }
  .row :global(svg) { flex: none; color: var(--ink-3); }
  .tx { display: grid; flex: 1; min-width: 0; gap: 2px; overflow-wrap: break-word; }
  b { font-size: var(--fs-body); font-weight: 600; }
  small { font-size: var(--fs-small); color: var(--ink-2); }
  .no { flex: none; margin: 0 0 8px 14px; }
  @media (min-width: 560px) { .no { margin: 0; } }
</style>
