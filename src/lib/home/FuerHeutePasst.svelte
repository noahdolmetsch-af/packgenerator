<script>
  /**
   * «Wrong for me» of the card «For today» (Noah 29.11.2026 «3a»): one tap on a reason. The card goes away for today. The notes stay on
   * this device only; two «too much» (or two «too little») within a week make the card one step calmer (or more), and «Why?» says so.
   */
  import { X } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { t } from '../i18n.svelte.js';
  import '../bikes/velo-dlg.css';

  let { onpasst, onclose } = $props();
  let dialog;
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  const REASONS = [
    { key: 'hard', label: 'Too much for me' },
    { key: 'easy', label: 'Too little for me' },
    { key: 'time', label: 'No time today' },
    { key: 'weather', label: 'The weather does not fit' },
    { key: 'other', label: 'Just not today' },
  ];
  function pick(key) {
    onpasst?.(key);
    dialog.close();
  }
</script>

<dialog class="sheet vdlg fhw" bind:this={dialog} use:backClose onclose={() => onclose?.()} aria-labelledby="fhp-h" data-fuerheute-no>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="fhp-h">{t('What is wrong about it?')}</h2>
      <p class="vd-sub">{t('The card goes away for today. Your answer stays on this device and only teaches the card.')}</p>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <ul class="rs">
    {#each REASONS as r (r.key)}
      <li><button type="button" class="btn rb" onclick={() => pick(r.key)} data-fh-reason={r.key}>{t(r.label)}</button></li>
    {/each}
  </ul>
  <div class="vd-foot">
    <button type="button" class="btn" onclick={() => dialog.close()}>{t('Cancel')}</button>
  </div>
</dialog>

<style>
  .rs {
    list-style: none;
    margin: 4px 0 0;
    padding: 0;
    display: grid;
    gap: 8px;
  }
  .rb {
    width: 100%;
    justify-content: flex-start;
  }
</style>
