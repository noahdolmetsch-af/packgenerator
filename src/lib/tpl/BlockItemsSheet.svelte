<script>
  /**
   * «Bausteine in der Vorlage» (Noah 19.12.2026): the items of one building block, changed where the
   * template is built: ✕ takes an item out of the block, the search adds one. It is the same block as on
   * the page «Bausteine», so the change counts everywhere the block is used (a note says so). Every change
   * has Undo (the toast of the template pages).
   */
  import { backClose } from '../ui/backclose.js';
  import { X, Plus } from '@lucide/svelte';
  import { db } from '../db.js';
  import { assignSet } from '../gear/assign.js';
  import { undoBulk } from '../gear/bulk.js';
  import { blockMembers, tplDomain } from '../templates.js';
  import { formatWeight, itemWeight } from '../gear.js';
  import ItemPicker from './ItemPicker.svelte';
  import { t, nameOf } from '../i18n.svelte.js';
  import '../bikes/velo-dlg.css';

  let { block, tpl, items, setsValue = [], onclose } = $props();

  let dialog;
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  const members = $derived(blockMembers(block.key, items, tplDomain(tpl)));
  // The picker offers what is not in the block yet: a template that holds only this block.
  const probe = $derived({ id: `blk-${block.key}`, domain: tplDomain(tpl), blocks: [block.key], without: {}, extras: [], slots: {}, qty: {}, setup: {} });

  // The window is modal, so its Undo stands inside it (the toast of the page would lie behind it).
  let last = $state.raw(null); // { text, snap }
  async function put(item) {
    const res = await assignSet(db, [item.id], block.key);
    if (res.n) last = { text: t('{name} put into {block}.', { name: nameOf(item), block: block.name }), snap: res.snap };
  }
  async function takeOut(item) {
    const res = await assignSet(db, [item.id], block.key, { out: true });
    if (res.n) last = { text: t('{name} taken out of {block}.', { name: nameOf(item), block: block.name }), snap: res.snap };
  }
  async function undoLast() {
    const snap = last?.snap;
    last = null;
    if (snap) await undoBulk(db, snap);
  }
  const addById = (id) => {
    const item = items.find((i) => i.id === id);
    if (item) put(item);
  };
</script>

<dialog class="sheet vdlg bis" bind:this={dialog} use:backClose {onclose} aria-labelledby="bis-h" data-block-items>
  <div class="vd-head">
    <div class="vd-t"><h2 id="bis-h">{t('Items of {name}', { name: block.name })}</h2></div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <p class="hint">{t('The same building block is used by every template and trip that holds it, so a change counts there too.')}</p>
  {#if last}
    <p class="undo" role="status"><span>{last.text}</span><button type="button" class="btn sm" onclick={undoLast}>{t('Undo')}</button></p>
  {/if}
  <ul class="mem">
    {#each members as i (i.id)}
      <li>
        <span class="t">{nameOf(i)}</span>
        <span class="w num">{itemWeight(i) == null ? '–' : formatWeight(itemWeight(i))}</span>
        <button type="button" class="out" aria-label={t('Take {name} out of {block}', { name: nameOf(i), block: block.name })} onclick={() => takeOut(i)}><X size={16} aria-hidden="true" /></button>
      </li>
    {:else}
      <li class="none">{t('No items in this building block yet.')}</li>
    {/each}
  </ul>
  <p class="addlbl"><Plus size={16} aria-hidden="true" /> {t('Add an item')}</p>
  <ItemPicker tpl={probe} {items} {setsValue} onadd={addById} />
  <div class="vd-foot">
    <button type="button" class="btn hi" onclick={() => dialog.close()}>{t('Done')}</button>
  </div>
</dialog>

<style>
  .hint {
    margin: 0;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .undo {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
    padding: 6px 10px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    font-size: var(--fs-small);
  }
  .undo span {
    flex: 1;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .addlbl {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 8px 0 0;
    font-weight: 600;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .mem {
    list-style: none;
    margin: 0;
    padding: 0;
    max-height: 30vh;
    overflow-y: auto;
  }
  .mem li {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: var(--row);
    border-bottom: 1px solid var(--line);
  }
  .mem .t {
    flex: 1;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .mem .w {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .mem .none {
    color: var(--ink-3);
  }
  .out {
    display: inline-grid;
    place-items: center;
    min-width: var(--tap-sq);
    min-height: var(--tap-sq);
    border: 0;
    background: transparent;
    color: var(--ink-2);
    border-radius: var(--r-ctl);
  }
</style>
