<script>
  /**
   * «Mehr …» der Packliste (Impeccable Packen, Noah 02.01.2027 «alles a», Frage 3a): the ⋯ menu of the packing list keeps the five things
   * used most; everything else (about a dozen rows) stands in this window, which always fits the screen: header and close button stay,
   * only the middle scrolls (docs/decisions/nie-abgeschnitten.md). rows: [{ key, label, href?, onclick?, data? }]; a row runs its action after the window closed.
   */
  import { tick } from 'svelte';
  import { X, ChevronRight } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { t } from '../i18n.svelte.js';

  let { rows = [], onclose = () => {} } = $props();
  let dialog = $state();

  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  async function pick(row) {
    dialog?.close();
    await tick();
    await new Promise((done) => setTimeout(done, 90)); // the window gives its history entry back first (backClose)
    row.onclick?.();
  }
</script>

<dialog class="sheet from-below lm-sheet" bind:this={dialog} use:backClose={() => dialog.close()} onclose={onclose} aria-labelledby="lm-h" data-list-more-sheet>
  <div class="lm-head vd-head">
    <h2 id="lm-h">{t('More about this list')}</h2>
    <button type="button" class="lm-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <ul class="lm-list">
    {#each rows as r (r.key)}
      <li>
        {#if r.href}<a href={r.href} data-more={r.key} {...r.data ?? {}} onclick={() => dialog?.close()}>{r.label}<ChevronRight size={16} aria-hidden="true" /></a>
        {:else}<button type="button" data-more={r.key} {...r.data ?? {}} onclick={() => pick(r)}>{r.label}<ChevronRight size={16} aria-hidden="true" /></button>{/if}
      </li>
    {/each}
  </ul>
  <div class="vd-foot">
    <button type="button" class="lm-close" data-more="close" onclick={() => dialog.close()}>{t('Close')}</button>
  </div>
</dialog>

<style>
  .lm-sheet {
    max-width: 420px;
  }
  .lm-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .lm-head h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .lm-x {
    display: inline-grid;
    place-items: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    border: 0;
    border-radius: 999px;
    background: transparent;
    color: var(--ink);
    cursor: pointer;
  }
  .lm-close {
    width: 100%;
    min-height: var(--tap);
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: transparent;
    color: var(--ink);
    font: 600 var(--fs-body) var(--font-body);
    cursor: pointer;
  }
  .lm-list {
    display: grid;
    gap: 2px;
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
  }
  .lm-list li + li {
    border-top: 1px solid var(--line);
  }
  .lm-list :is(button, a) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    min-height: var(--row);
    padding: 0 12px;
    border: 0;
    border-radius: var(--r-ctl);
    background: transparent;
    color: var(--ink);
    font: 500 var(--fs-body) var(--font-body);
    text-align: left;
    text-decoration: none;
    cursor: pointer;
  }
  .lm-list :is(button, a):hover,
  .lm-list :is(button, a):focus-visible {
    background: var(--paper-2, var(--ground));
  }
</style>
