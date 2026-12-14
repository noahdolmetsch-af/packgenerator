<script>
  /**
   * «Heute frei anordnen» (Noah 14.12.2026 «1-5a», way 1 «Liste im Fenster», docs/decisions/heute-anordnen.md): every part of Heute under the greeting
   * (the blocks and the tiles) in the order Heute shows them, one row each: ▲ ▼ move it one place, the eye takes it off the page, a tap on the name
   * adds «To the very top» and «To the very bottom». Hidden parts stand below and come back with «Show». «Order as at the start» goes back to the app's own order.
   * The window keeps head and foot, only the middle scrolls (Never cut off); it works the same on a phone and a computer.
   *
   * shown / hidden: [{ id, label, pitch }] in order; custom: is there an own order stored; onmove(id, dir), onedge(id, 'top'|'bottom'), onhide(id), onshow(id),
   * onreset(), onadd() (the catalog of tiles), onmore() (the old customising with sizes, chips and habits), onclose().
   */
  import { tick } from 'svelte';
  import { X, ChevronUp, ChevronDown, EyeOff, Eye, Plus, SlidersHorizontal, RotateCcw } from '@lucide/svelte';
  import { backClose } from '../ui/backclose.js';
  import { t } from '../i18n.svelte.js';
  import '../bikes/velo-dlg.css';

  let { shown = [], hidden = [], custom = false, onmove, onedge, onhide, onshow, onreset, onadd, onmore, onclose } = $props();
  let dialog;
  let open = $state(null); // the part whose «To the very top / bottom» show
  const rows = {};

  $effect(() => {
    dialog.showModal();
  });

  // after a move the row stays in view (a long list: the next tap on the same button must find it)
  async function keep(id) {
    await tick();
    rows[id]?.scrollIntoView({ block: 'nearest' });
  }
  const move = (id, dir) => (onmove?.(id, dir), keep(id));
  const edge = (id, to) => (onedge?.(id, to), keep(id));
</script>

<dialog class="sheet vdlg from-below hl" bind:this={dialog} use:backClose={() => dialog.close()} onclose={() => onclose?.()} aria-labelledby="hl-h" data-heute-liste>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="hl-h">{t('Arrange Today')}</h2>
      <p class="vd-sub">{t('Everything under the greeting, in the order it stands on Heute. ▲ ▼ move a part, the eye takes it off the page.')}</p>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  {#if !custom}<p class="note" data-hl-note>{t('Nothing of yours is stored yet: Heute looks as before. With your first change your own order counts, without headings; what stood under «More» is hidden then and waits below.')}</p>{/if}

  <ol class="list" aria-label={t('Parts of Heute')} data-hl-list>
    {#each shown as p, i (p.id)}
      <li class="row" class:open={open === p.id} data-hl-row={p.id} bind:this={rows[p.id]}>
        <button type="button" class="name" aria-expanded={open === p.id} onclick={() => (open = open === p.id ? null : p.id)}>
          <b>{t(p.label)}</b>
          {#if p.pitch}<small>{t(p.pitch)}</small>{/if}
        </button>
        <div class="ud">
          <button type="button" class="sq" disabled={i === 0} aria-label={t('Move {name} up', { name: t(p.label) })} onclick={() => move(p.id, -1)} data-hl-up><ChevronUp size={20} aria-hidden="true" /></button>
          <button type="button" class="sq" disabled={i === shown.length - 1} aria-label={t('Move {name} down', { name: t(p.label) })} onclick={() => move(p.id, 1)} data-hl-down><ChevronDown size={20} aria-hidden="true" /></button>
          <button type="button" class="sq" aria-label={t('Hide {name}', { name: t(p.label) })} onclick={() => onhide?.(p.id)} data-hl-hide><EyeOff size={20} aria-hidden="true" /></button>
        </div>
        {#if open === p.id}
          <div class="edges">
            <button type="button" class="btn sm" disabled={i === 0} onclick={() => edge(p.id, 'top')} data-hl-top>{t('To the very top')}</button>
            <button type="button" class="btn sm" disabled={i === shown.length - 1} onclick={() => edge(p.id, 'bottom')} data-hl-bottom>{t('To the very bottom')}</button>
          </div>
        {/if}
      </li>
    {/each}
  </ol>

  {#if hidden.length}
    <h3 class="gh">{t('Hidden ({n})', { n: hidden.length })}</h3>
    <ul class="list" aria-label={t('Hidden parts')} data-hl-hidden>
      {#each hidden as p (p.id)}
        <li class="row off" data-hl-row={p.id}>
          <div class="name static"><b>{t(p.label)}</b>{#if p.pitch}<small>{t(p.pitch)}</small>{/if}</div>
          <button type="button" class="btn sm" aria-label={t('Show {name}', { name: t(p.label) })} onclick={() => onshow?.(p.id)} data-hl-show><Eye size={16} aria-hidden="true" />{t('Show|part')}</button>
        </li>
      {/each}
    </ul>
  {/if}

  <div class="more">
    <button type="button" class="btn sm" onclick={onadd} data-hl-add><Plus size={16} aria-hidden="true" />{t('Add a tile')}</button>
    <button type="button" class="btn sm" onclick={onmore} data-hl-more><SlidersHorizontal size={16} aria-hidden="true" />{t('More settings: sizes, chips, habits')}</button>
  </div>

  <div class="vd-foot foot">
    <button type="button" class="btn" disabled={!custom} onclick={onreset} data-hl-reset><RotateCcw size={16} aria-hidden="true" />{t('Order as at the start')}</button>
    <button type="button" class="btn hi" onclick={() => dialog.close()}>{t('Done')}</button>
  </div>
</dialog>

<style>
  .hl {
    width: min(640px, calc(100vw - 24px));
  }
  .note {
    margin: 0 0 10px;
    padding: 8px 10px;
    border-radius: var(--radius);
    background: var(--paper-2);
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.4;
  }
  .list {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 4px 8px;
    min-height: var(--row);
    padding: 4px 0;
    border-bottom: 1px solid var(--line);
  }
  .name {
    display: grid;
    gap: 1px;
    min-width: 0;
    min-height: var(--tap);
    padding: 4px 2px;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .name.static {
    cursor: default;
  }
  .name b {
    font-weight: 600;
    overflow-wrap: break-word;
  }
  .name small {
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.35;
  }
  .ud {
    display: flex;
    gap: 6px;
  }
  .sq {
    display: grid;
    place-items: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    padding: 0;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius);
    background: var(--paper);
    color: var(--ink);
    cursor: pointer;
  }
  .sq:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .edges {
    grid-column: 1 / -1;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding: 0 2px 6px;
  }
  .row.open {
    background: var(--hi-soft);
    border-radius: var(--radius);
  }
  .row.off .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .gh {
    margin: 18px 0 2px;
    font: 600 var(--fs-card) / 1.25 var(--font-body);
  }
  .more {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 16px 0 0;
  }
  .more .btn,
  .foot .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .foot {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: space-between;
  }
</style>
