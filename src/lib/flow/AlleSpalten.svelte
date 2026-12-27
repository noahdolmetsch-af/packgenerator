<script>
  /**
   * «Spalten wählen» of the page «Alle Aktivitäten» (Noah 23.12.2026 «2a»): one switch per column; the choice is kept on this device and in the backup
   * (setting `aktivitaeten.spalten`). «Standard» goes back to the usual columns. Every change is saved at once; closing offers Undo for the whole change.
   */
  import { X } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { offerColsUndo } from './spalten-undo.js';
  import { COLS, STD_COLS } from './alle-aktivitaeten.js';
  import { t } from '../i18n.svelte.js';
  import '../bikes/velo-dlg.css';

  // `cols` and `std`: the columns to choose from and the standard ones; the meditation log («Protokoll») brings its own and its own words (`title`, `text`)
  let { keys = [], onchange, onclose, cols = COLS, std = STD_COLS, title = '', text = '' } = $props();
  // svelte-ignore state_referenced_locally
  const before = [...keys];
  let changed = false;
  let dialog;
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  const flip = (k, on) => {
    const next = cols.filter((c) => (c.key === k ? on : keys.includes(c.key))).map((c) => c.key);
    if (!next.length) return;
    changed = true;
    onchange(next);
  };
  const standard = () => {
    changed = true;
    onchange([...std]);
  };
  const closed = () => {
    if (changed) offerColsUndo(() => onchange(before));
    onclose?.();
  };
</script>

<dialog class="sheet vdlg" bind:this={dialog} use:backClose onclose={closed} aria-labelledby="asp-h" data-spalten-sheet>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="asp-h">{title || t('Choose columns')}</h2>
      <p class="vd-sub">{text || t('Switch on what you want to see for every activity. Nothing is deleted, the details stay on the page of the activity.')}</p>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  <ul class="cols" data-spalten>
    {#each cols as c (c.key)}
      <li>
        <label>
          <input type="checkbox" role="switch" checked={keys.includes(c.key)} onchange={(e) => flip(c.key, e.currentTarget.checked)} data-spalte={c.key} />
          <span>{t(c.label)}</span>
        </label>
      </li>
    {/each}
  </ul>
  <div class="vd-foot">
    <button type="button" class="btn" onclick={standard} data-spalten-standard>{t('Standard columns')}</button>
    <button type="button" class="btn btn-primary" onclick={() => dialog.close()}>{t('Done')}</button>
  </div>
</dialog>

<style>
  .cols {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 2px 16px;
  }
  .cols label {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: var(--row);
  }
  .vd-foot {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    margin-top: 12px;
  }
</style>
