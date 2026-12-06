<script>
  /**
   * «Kursblick» Portfolio (Noah 24.11.2026 «kopieren … kopie ab einem Tag, was wäre gewesen, wenn»): one window to copy a portfolio,
   * whole or only up to a day. The copy is a practice portfolio: you can buy and sell in it without touching the original.
   * depot: the portfolio to copy; onsave({ name, bis }) saves and returns '' or the text of an error.
   */
  import { X } from '@lucide/svelte';
  import Seg from '../ui/Seg.svelte';
  import DateInput from '../ui/DateInput.svelte';
  import { backClose } from '../ui/backclose.js';
  import { t } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import '../bikes/velo-dlg.css';

  let { depot, onsave, onclose } = $props();

  // svelte-ignore state_referenced_locally
  let name = $state(t('{name} copy', { name: depot.name }));
  let was = $state('alles'); // 'alles' | 'tag'
  let bis = $state(localDay());
  let error = $state('');
  let dialog;
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  async function save(e) {
    e?.preventDefault();
    error = '';
    const problem = await onsave?.({ name, bis: was === 'tag' ? bis : '' });
    if (problem) return (error = problem);
    dialog.close();
  }
</script>

<dialog class="sheet vdlg" bind:this={dialog} use:backClose {onclose} aria-labelledby="ks-h" data-kopie-sheet>
  <div class="vd-head">
    <div class="vd-t"><h2 id="ks-h">{t('Copy portfolio')}</h2></div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <form onsubmit={save} novalidate>
    <div class="felder">
      <label>{t('Name of the copy')} <input class="inp" bind:value={name} maxlength="60" autocomplete="off" data-kopie-name /></label>
      <Seg label={t('What to copy')} value={was} options={[{ key: 'alles', name: t('Everything') }, { key: 'tag', name: t('Up to a day') }]} onchange={(k) => (was = k)} />
      {#if was === 'tag'}
        <label>{t('Up to and including this day')} <DateInput bind:value={bis} aria-label={t('Up to and including this day')} /></label>
      {/if}
    </div>
    <p class="hint">
      {#if was === 'tag'}{t('The copy has what was written down up to that day. Buy and sell from there on to see what would have happened.')}
      {:else}{t('The copy has all entries and the start capital. Change it as you like: the original stays as it is.')}{/if}
      {t('A copy is always a practice portfolio: it never counts for your whole picture, your goals or your rules.')}
    </p>
    {#if error}<p class="err" role="alert" data-kopie-fehler>{error}</p>{/if}
    <div class="vd-foot">
      <button type="button" class="btn" onclick={() => dialog.close()}>{t('Cancel')}</button>
      <button type="submit" class="btn hi" data-kopie-save>{t('Copy')}</button>
    </div>
  </form>
</dialog>

<style>
  .felder {
    display: grid;
    gap: var(--sp-3);
  }
  .felder label {
    display: grid;
    gap: var(--sp-1);
    font-size: var(--fs-small);
  }
  .hint {
    margin: var(--sp-3) 0 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .err {
    margin: var(--sp-2) 0 0;
    color: var(--bad);
  }
</style>
