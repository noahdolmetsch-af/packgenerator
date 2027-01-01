<script>
  /**
   * «Vorlage lernt aus der Fahrt» (Noah «alles verbessern» 01.01.2027): the window of the line «From your template …» in the Rückblick.
   * Two lists, everything ticked at first, «Adapt the template» changes only the template (never the items, never this trip).
   * The rules are in vorlagelernt.js; the parent writes and offers the Undo.
   */
  import { tick } from 'svelte';
  import { X } from '@lucide/svelte';
  import Btn from '../ui/Btn.svelte';
  import { backClose } from '../ui/backclose.js';
  import { t, tn, nameOf } from '../i18n.svelte.js';

  let { tplName = '', out = [], inn = [], byId = {}, onclose, onapply } = $props();
  // svelte-ignore state_referenced_locally
  let offOut = $state(new Set());
  // svelte-ignore state_referenced_locally
  let offIn = $state(new Set());
  let dialog = $state();
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  // a tick toggles: the ids that are OFF live in a set; a new set each time (no mutation of reactive state)
  const flip = (set, id) => new Set(set.has(id) ? [...set].filter((x) => x !== id) : [...set, id]);
  const pickedOut = $derived(out.filter((id) => !offOut.has(id)));
  const pickedIn = $derived(inn.filter((id) => !offIn.has(id)));
  async function close() {
    dialog?.close();
    await tick();
  }
  async function apply() {
    await onapply?.({ out: pickedOut, inn: pickedIn });
    await close();
  }
</script>

<dialog class="sheet from-below" bind:this={dialog} use:backClose={() => dialog.close()} {onclose} aria-labelledby="vl-h" data-tpl-learn-sheet>
  <div class="vd-head">
    <h2 id="vl-h">{t('Adapt «{name}»', { name: tplName })}</h2>
    <button type="button" class="ib" aria-label={t('Close')} onclick={close}><X size={20} aria-hidden="true" /></button>
  </div>
  <p class="sub">{t('Only the template changes. Your items and this trip stay as they are. One Undo for all.')}</p>
  {#if out.length}
    <h3 class="h3">{t('Not used this time: take out')}</h3>
    <ul class="card slist lst" data-vl-out>
      {#each out as id (id)}
        <li><label class="r"><input type="checkbox" checked={!offOut.has(id)} onchange={() => (offOut = flip(offOut, id))} /><span>{nameOf(byId[id])}</span></label></li>
      {/each}
    </ul>
  {/if}
  {#if inn.length}
    <h3 class="h3">{t('Used this time, not in the template: put in')}</h3>
    <ul class="card slist lst" data-vl-in>
      {#each inn as id (id)}
        <li><label class="r"><input type="checkbox" checked={!offIn.has(id)} onchange={() => (offIn = flip(offIn, id))} /><span>{nameOf(byId[id])}</span></label></li>
      {/each}
    </ul>
  {/if}
  <div class="vd-foot">
    <Btn kind="quiet" label={t('Not now')} onclick={close} />
    <Btn kind="hi" label={pickedOut.length + pickedIn.length ? t('Adapt the template') : t('Nothing ticked')} onclick={apply} data-vl-apply />
  </div>
</dialog>

<style>
  .vd-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .vd-head h2 {
    margin: 0;
    font-size: var(--fs-sub);
    overflow-wrap: break-word;
    min-width: 0;
  }
  .ib {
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
  .sub {
    margin: 0 0 var(--sp-3);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .h3 {
    margin: var(--sp-3) 0 var(--sp-2);
    font-size: var(--fs-body);
  }
  .lst {
    list-style: none;
    margin: 0;
    padding: 0;
    border: 1px solid var(--line);
    border-radius: var(--r-3);
  }
  .lst li + li {
    border-top: 1px solid var(--line);
  }
  .r {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    min-height: var(--row);
    padding: var(--sp-2) var(--sp-4);
    overflow-wrap: break-word;
    cursor: pointer;
  }
  .vd-foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--sp-2);
  }
</style>
