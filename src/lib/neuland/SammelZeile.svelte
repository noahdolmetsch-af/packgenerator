<script>
  /**
   * «Sammlungen» on Heute (Noah «Ja» 24.12.2026, after «5a und c» 23.12.2026): ONE quiet line for passes, huts, lookout towers, suspension bridges and
   * waterfalls («Alpine passes 12 of 130 · SAC huts 3 of 150 …»), like the line of the lakes (SeenZeile.svelte): it reads only the small count kept by
   * Neuland (seen.js, db.meta) and never works through your rides itself. Without a kept count there is no line. «Hide» switches it off; the goal card of
   * these collections on Neuland brings it back.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { SAMMEL_SNAP_KEY, SAMMEL_ROW_KEY, sammelSnapRead, sammelRowOn } from './seen.js';
  import { defOf } from './neuland.js';
  import { t } from '../i18n.svelte.js';
  import { Target } from '@lucide/svelte';

  const snapQ = liveQuery(async () => sammelSnapRead((await db.meta.get(SAMMEL_SNAP_KEY))?.value));
  const rowQ = liveQuery(async () => (await db.settings.get(SAMMEL_ROW_KEY))?.value ?? null);
  const show = $derived($snapQ && $rowQ !== undefined && sammelRowOn($rowQ));
  const hide = () => db.settings.put({ key: SAMMEL_ROW_KEY, value: { on: false } });
  const text = $derived(($snapQ?.parts ?? []).map((p) => t('{name} {n} of {total}', { name: t(defOf(p.id)?.title ?? p.id), n: p.been, total: p.total })).join(' · '));
  const first = $derived(($snapQ?.parts ?? []).find((p) => p.been < p.total)?.id ?? $snapQ?.parts?.[0]?.id ?? 'passes');
</script>

{#if show}
  <div class="gr" data-section="sammel" data-sammel-zeile>
    <a class="row" href="#/neuland?c={first}">
      <Target size={20} aria-hidden="true" />
      <span class="tx"><b>{text}</b><small>{t('A tap shows what is still missing.')}</small></span>
    </a>
    <button type="button" class="btn sm no" onclick={hide} data-sammel-zeile-hide>{t('Hide')}</button>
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
