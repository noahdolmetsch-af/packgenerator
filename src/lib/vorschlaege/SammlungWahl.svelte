<script>
  /**
   * «Collections» of the kept tours (Noah «1a und b» 17.12.2026): the window that puts ONE tour in a collection of its own choice: none, one of
   * the collections that exist, or a new one (name typed here). The tour is put on the kept list when it is not yet on it. Same window parts as
   * the other choice windows (header, middle scrolls, «Save» in the footer).
   * title: already translated; names: the collections that exist; current: the collection of the tour now ('' = none); onsave(name): '' = none.
   */
  import { backClose } from '../ui/backclose.js';
  import { t } from '../i18n.svelte.js';
  import { X } from '@lucide/svelte';
  import '../bikes/velo-dlg.css';
  import { NAME_MAX } from './merkliste.js';

  let { title, names = [], current = '', onsave, onclose } = $props();

  let dialog;
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  // svelte-ignore state_referenced_locally
  let pick = $state(current); // '' none · a name · '__new'
  let fresh = $state('');
  const name = $derived(pick === '__new' ? fresh.trim() : pick);
  const can = $derived(pick !== '__new' || fresh.trim().length > 0);

  function save() {
    if (!can) return;
    onsave?.(name);
    dialog.close();
  }
</script>

<dialog class="sheet vdlg" bind:this={dialog} use:backClose {onclose} aria-labelledby="sw-h" data-vs-coll-sheet>
  <div class="vd-head">
    <div class="vd-t"><h2 id="sw-h">{title}</h2></div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <fieldset class="where">
    <legend class="lbl">{t('Which collection?')}</legend>
    <label class="opt"><input type="radio" name="sw-to" value="" bind:group={pick} data-vs-coll-opt="" /><span><b>{t('No collection')}</b></span></label>
    {#each names as n (n)}
      <label class="opt"><input type="radio" name="sw-to" value={n} bind:group={pick} data-vs-coll-opt={n} /><span><b>{n}</b></span></label>
    {/each}
    <label class="opt"><input type="radio" name="sw-to" value="__new" bind:group={pick} data-vs-coll-opt="__new" /><span><b>{t('New collection …')}</b></span></label>
    {#if pick === '__new'}
      <input class="inp" bind:value={fresh} maxlength={NAME_MAX} placeholder={t('Name of the collection')} aria-label={t('Name of the collection')} data-vs-coll-new onkeydown={(e) => e.key === 'Enter' && (e.preventDefault(), save())} />
    {/if}
  </fieldset>
  <div class="vd-foot">
    <button type="button" class="btn" onclick={() => dialog.close()}>{t('Cancel')}</button>
    <button type="button" class="btn btn-primary" disabled={!can} onclick={save} data-vs-coll-save>{t('Save')}</button>
  </div>
</dialog>

<style>
  .where {
    margin: 0;
    padding: 0;
    border: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-height: 50vh;
    overflow-y: auto;
  }
  .where legend {
    margin: 0 0 6px;
    padding: 0;
  }
  .opt {
    flex: none;
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: var(--tap);
    padding: 6px 12px;
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: var(--paper);
    cursor: pointer;
  }
  .opt:has(input:checked) {
    border: 2px solid var(--ink);
    background: var(--paper-2);
  }
  .opt input {
    width: 20px;
    height: 20px;
    margin: 0;
    accent-color: var(--ink);
  }
  .opt b {
    font-weight: 600;
    overflow-wrap: break-word;
  }
</style>
