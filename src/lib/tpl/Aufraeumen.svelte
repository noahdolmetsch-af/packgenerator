<script>
  /**
   * «Aufräumen» (Noah «1-5a» 19.12.2026, Packvorlagen auffindbar): what the app found to tidy in templates and
   * building blocks, one row per step, each done with one tap and undone with «Undo». Items are never deleted.
   * The rules are in aufraeumen.js; this card only shows them. It stands at the end of the page (content first)
   * and only when there is something to tidy.
   * Impeccable Vorlagen 01.01.2027 (Noah «1a» + «2a»): on the page it is ONE closed line «27 suggestions ›» (the page stays short);
   * the steps are in a window, and with two or more English descriptions the window offers «Take over all n descriptions» with one Undo.
   */
  import { tick } from 'svelte';
  import { Sparkles, ChevronRight, X } from '@lucide/svelte';
  import Btn from '../ui/Btn.svelte';
  import { backClose } from '../ui/backclose.js';
  import { db } from '../db.js';
  import { cleanupFindings, applyFinding, applyDescriptions } from './aufraeumen.js';
  import { offer, toast, undo } from './toast.svelte.js';
  import { t, tn } from '../i18n.svelte.js';

  let { items = [], setsValue = [], templates = [], trips = [] } = $props();

  const found = $derived(cleanupFindings({ items, setsValue, templates, trips }));
  // what the person typed per row (a name or a description); empty → the suggestion
  let typed = $state({});
  let error = $state({});
  const valueOf = (f) => typed[f.id] ?? (f.kind === 'tplname' || f.kind === 'tpldesc' ? f.suggested : f.name);

  // the window (nothing is drawn while it is closed and nothing is left to tidy)
  let open = $state(false);
  let dialog = $state();
  $effect(() => {
    if (open && dialog && !dialog.open) dialog.showModal();
  });
  const descs = $derived(found.filter((f) => f.kind === 'tpldesc'));
  // the toast of the page sits behind a modal window: the window shows the last step with its Undo itself
  let last = $state('');
  async function closeWindow() {
    dialog?.close();
    await tick();
  }

  const DONE = {
    name: 'Building block named «{name}».',
    drop: 'Building block «{name}» left out. Its items stay.',
    split: '«{name}» split into its building blocks.',
    merge: 'Templates put together as «{name}».',
    tpldel: 'Template «{name}» deleted.',
    tplname: 'Template renamed to «{name}».',
    tpldesc: 'Description of «{name}» changed.',
  };

  async function go(f) {
    const text = valueOf(f);
    const out = await applyFinding(db, $state.snapshot(f), { name: text });
    if (out.error) {
      error = { ...error, [f.id]: out.error === 'taken' ? t('This name is taken. Choose another one.') : out.error === 'empty' ? t('Give it a name.') : t('This has changed meanwhile.') };
      return;
    }
    error = { ...error, [f.id]: '' };
    const shown = f.kind === 'name' || f.kind === 'merge' || f.kind === 'tplname' ? text : f.name;
    last = t(DONE[f.kind], { name: shown });
    offer(last, out.snap);
  }

  /** «Take over all n descriptions» (Noah «2a»): one step, one Undo. */
  async function goDescriptions() {
    const out = await applyDescriptions(db, descs.map((f) => ({ tplId: f.tplId, text: valueOf(f) })));
    if (out.error) return;
    last = t('{n} descriptions changed.', { n: out.n });
    offer(last, out.snap);
  }

  const why = (f) =>
    f.kind === 'name' ? tn(f.n, 'Only lives on {n} item and shows its technical name. Give it a name:', 'Only lives on {n} items and shows its technical name. Give it a name:')
    : f.kind === 'drop' && f.why === 'temp' ? tn(f.n, 'A temperature kit with {n} item: the weather already brings warm or cool clothes by itself.', 'A temperature kit with {n} items: the weather already brings warm or cool clothes by itself.')
    : f.kind === 'drop' ? t('Looks like a test. Its items stay.')
    : f.kind === 'split' ? t('Holds exactly the blocks {parts}. Templates then take these blocks, with the same items.', { parts: f.parts.map((p) => `«${p.name}»`).join(', ') })
    : f.kind === 'merge' ? t('«{a}» and «{b}» have almost the same items. One stays; trips made from either stay.', { a: f.keepName, b: f.dropName })
    : f.kind === 'tpldel' ? t('Looks like a test. Trips made from it stay.')
    : f.kind === 'tplname' ? t('A technical name. A readable one:')
    : t('The description is in English. Made from the frame, change it as you like:');
  const title = (f) =>
    f.kind === 'name' ? t('Building block without a name') : f.kind === 'drop' || f.kind === 'split' ? `«${f.name}»` : f.kind === 'merge' ? t('Two templates, almost the same') : `«${f.name}»`;
  const label = (f) =>
    ({ name: t('Name|tidy'), drop: t('Leave out|tidy'), split: t('Split|tidy'), merge: t('Put together|tidy'), tpldel: t('Delete|tidy'), tplname: t('Rename|tidy'), tpldesc: t('Take over|tidy') })[f.kind];
  const typing = (f) => ['name', 'merge', 'tplname', 'tpldesc'].includes(f.kind);
</script>

{#if found.length}
  <section class="tl" id="tpl-tidy-h" data-tidy-line>
    <button type="button" class="tl-btn card" aria-haspopup="dialog" onclick={() => (open = true)} data-tidy-open>
      <span class="sib" aria-hidden="true"><Sparkles size={20} /></span>
      <span class="tl-t"><b>{t('Tidy up')}</b><small>{tn(found.length, '{n} suggestion · items are never deleted', '{n} suggestions · items are never deleted')}</small></span>
      <ChevronRight size={16} aria-hidden="true" />
    </button>
  </section>
{/if}

{#if open}
  <dialog class="sheet from-below tidy-sheet" bind:this={dialog} use:backClose={() => dialog.close()} onclose={() => ((open = false), (last = ''))} aria-labelledby="tidy-h" data-tidy-sheet>
    <div class="vd-head">
      <h2 id="tidy-h">{t('Tidy up')}</h2>
      <button type="button" class="ib" aria-label={t('Close')} onclick={closeWindow}><X size={20} aria-hidden="true" /></button>
    </div>
    {#if found.length}
      <p class="sub">{tn(found.length, '{n} suggestion · items are never deleted', '{n} suggestions · items are never deleted')}</p>
      {#if descs.length > 1}
        <div class="all" data-tidy-all>
          <Btn kind="normal" label={t('Take over all {n} descriptions', { n: descs.length })} explain={t('The English descriptions become the suggested German ones. One Undo for all.')} onclick={goDescriptions} />
        </div>
      {/if}
      <ul class="card slist tidy" data-tidy>
        {#each found as f (f.id)}
          <li class="trow" data-tidy-row={f.id}>
            <span class="sib" aria-hidden="true"><Sparkles size={20} /></span>
            <div class="tm">
              <b>{title(f)}</b>
              {#if f.kind === 'name'}<small class="key">{f.key}</small>{/if}
              {#if f.kind === 'tpldesc'}<small class="old">«{f.note}»</small>{/if}
              <small>{why(f)}</small>
              <form class="tact" onsubmit={(e) => (e.preventDefault(), go(f))}>
                {#if typing(f)}
                  <input class="inp" aria-label={f.kind === 'tpldesc' ? t('Description|tidy') : t('Name')} value={valueOf(f)} oninput={(e) => (typed = { ...typed, [f.id]: e.currentTarget.value })} />
                {/if}
                <Btn kind="normal" type="submit" label={label(f)} />
              </form>
              {#if error[f.id]}<p class="err" role="alert">{error[f.id]}</p>{/if}
            </div>
          </li>
        {/each}
      </ul>
    {:else}
      <p class="sub" data-tidy-empty>{t('Everything is tidy.')}</p>
    {/if}
    {#if last && toast.v}
      <p class="last" role="status" data-tidy-last>{last}{#if toast.v.undo}<button type="button" class="lk" onclick={undo}>{t('Undo')}</button>{/if}</p>
    {/if}
    <div class="vd-foot">
      <button type="button" class="btn hi" onclick={closeWindow} data-tidy-done>{t('Done')}</button>
    </div>
  </dialog>
{/if}

<style>
  .sib {
    display: grid;
    flex: none;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: var(--r-2);
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .tl-btn {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    width: 100%;
    min-height: var(--row);
    padding: var(--sp-3) var(--sp-4);
    border: 1px solid var(--line);
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .tl-t {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .tl-t small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .vd-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .vd-head h2 {
    margin: 0;
    font-size: var(--fs-sub);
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
  .all {
    margin: 0 0 var(--sp-3);
  }
  .last {
    margin: var(--sp-3) 0 0;
    font-size: var(--fs-small);
  }
  .lk {
    margin-left: var(--sp-2);
    border: 0;
    background: none;
    color: var(--hi);
    font: inherit;
    font-weight: 600;
    text-decoration: underline;
    cursor: pointer;
  }
  .vd-foot {
    display: flex;
    justify-content: flex-end;
  }
  .tidy { list-style: none; margin: 0; padding: 0; border: 1px solid var(--line); border-radius: var(--r-3); }
  .trow { display: flex; gap: var(--sp-3); align-items: flex-start; padding: var(--sp-3) var(--sp-4); border-top: 1px solid var(--line); }
  .trow:first-child { border-top: 0; }
  .tm { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; overflow-wrap: break-word; }
  .tm small { color: var(--ink-2); font-size: var(--fs-small); }
  .tm .key, .tm .old { color: var(--ink-3); }
  .tact { display: flex; flex-wrap: wrap; gap: var(--sp-2); align-items: center; margin-top: var(--sp-2); }
  .tact .inp { flex: 1 1 12rem; min-width: 0; }
  .err { margin: 2px 0 0; color: var(--bad); font-size: var(--fs-small); }
</style>
