<script>
  /**
   * «Seen» on Heute (Noah «2b» 23.12.2026): one quiet line «Seen: 84 von 396», a tap opens the lakes in Neuland (the goal itself is the card there).
   * Like the line of the municipalities (GemeindenZeile.svelte): it reads only the small count kept by Neuland (seen.js, db.meta) and never works
   * through your rides itself. Without a kept count (the lakes not opened yet) there is no line. «Ausblenden» switches it off; the card on Neuland
   * brings it back.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { SEEN_SNAP_KEY, SEEN_ROW_KEY, seenSnapRead, seenRowOn } from './seen.js';
  import { t, tn } from '../i18n.svelte.js';
  import { Waves } from '@lucide/svelte';

  const snapQ = liveQuery(async () => seenSnapRead((await db.meta.get(SEEN_SNAP_KEY))?.value));
  const rowQ = liveQuery(async () => (await db.settings.get(SEEN_ROW_KEY))?.value ?? null);
  const show = $derived($snapQ && $rowQ !== undefined && seenRowOn($rowQ));
  const hide = () => db.settings.put({ key: SEEN_ROW_KEY, value: { on: false } });
</script>

{#if show}
  <div class="gr" data-section="seen" data-seen-zeile>
    <a class="row" href="#/neuland?c=lakes">
      <Waves size={20} aria-hidden="true" />
      <span class="tx"><b>{t('Lakes: {n} of {total}', { n: $snapQ.been, total: $snapQ.total })}</b><small>{tn($snapQ.left, '{n} still missing. A tap shows which.', '{n} still missing. A tap shows which.')}</small></span>
    </a>
    <button type="button" class="btn sm no" onclick={hide} data-seen-zeile-hide>{t('Hide')}</button>
  </div>
{/if}

<style>
  .gr { display: flex; flex-wrap: wrap; align-items: center; gap: 0 var(--sp-2); margin: 0 0 14px; padding-right: 10px; border: 1px solid var(--line); border-radius: var(--radius-card); background: var(--card); }
  .row { display: flex; flex: 1 1 14em; min-width: 0; align-items: center; gap: 12px; min-height: var(--row); padding: 8px 4px 8px 14px; color: var(--ink); text-decoration: none; }
  .row :global(svg) { flex: none; color: var(--ink-3); }
  .tx { display: grid; flex: 1; min-width: 0; gap: 2px; overflow-wrap: break-word; }
  b { font-size: var(--fs-body); font-weight: 600; }
  small { font-size: var(--fs-small); color: var(--ink-2); }
  .no { flex: none; margin: 0 0 8px 14px; }
  @media (min-width: 560px) { .no { margin: 0; } }
</style>
