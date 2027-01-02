<script>
  /**
   * «Vorschau statt Editor» + «Zwei Vorlagen vergleichen» (Noah «alles verbessern» 01.01.2027, Impeccable Vorlagen):
   * a tap on a template shows first what is in it (blocks, the heaviest items), «Change» is the second step.
   * «Compare with …» lists what only one of two templates holds, so you see whether you need both.
   * The numbers come from vorschau.js; nothing is stored here.
   */
  import { tick } from 'svelte';
  import { X, Route, Pencil } from '@lucide/svelte';
  import Btn from '../ui/Btn.svelte';
  import { backClose } from '../ui/backclose.js';
  import { knownWeight, formatWeight } from '../gear.js';
  import { previewOf, compareOf } from './vorschau.js';
  import { tplOneHref } from './view.js';
  import { t, tn } from '../i18n.svelte.js';

  let { tpl, items = [], setsValue = [], others = [], compare = false, hash = '', onclose, onnew } = $props();

  // svelte-ignore state_referenced_locally
  let dialog = $state();
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  const view = $derived(previewOf(tpl, items, setsValue));
  // svelte-ignore state_referenced_locally
  let vsId = $state(compare ? (others[0]?.id ?? '') : '');
  const vs = $derived(others.find((x) => x.id === vsId) ?? null);
  const diff = $derived(vs ? compareOf(tpl, vs, items, setsValue) : null);
  const MAX_NAMES = 8;
  const shown = (names) => (names.length > MAX_NAMES ? `${names.slice(0, MAX_NAMES).join(', ')} + ${names.length - MAX_NAMES}` : names.join(', '));
  const w = (g, missing = 0) => (g ? knownWeight(g, missing) : '–');
  // the result sits below the list: bring it into view when it appears (the middle of the window scrolls)
  const reveal = (node) => {
    node.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  async function close() {
    dialog?.close();
    await tick();
  }
</script>

<dialog class="sheet from-below vorschau" bind:this={dialog} use:backClose={() => dialog.close()} {onclose} aria-labelledby="vs-h" data-tpl-preview={tpl.id}>
  <div class="vd-head">
    <h2 id="vs-h">{tpl.name}</h2>
    <button type="button" class="ib" aria-label={t('Close')} onclick={close}><X size={20} aria-hidden="true" /></button>
  </div>
  <p class="sub" data-vs-total>{[tn(view.n ?? 0, '{n} item', '{n} items'), w(view.g, view.missing)].join(' · ')}</p>

  {#if view.blocks.length}
    <h3 class="h3">{t('Building blocks')}</h3>
    <ul class="card slist lst" data-vs-blocks>
      {#each view.blocks as b (b.key)}
        <li class="r"><span class="nm">{b.name}{#if b.without}<small>{' '}{tn(b.without, 'without {n}', 'without {n}|plural')}</small>{/if}</span><span class="val">{tn(b.n, '{n} item', '{n} items')} · {w(b.g, b.missing)}</span></li>
      {/each}
    </ul>
  {/if}
  {#if view.heavy.length}
    <h3 class="h3">{t('The heaviest items')}</h3>
    <ul class="card slist lst" data-vs-heavy>
      {#each view.heavy as x (x.id)}
        <li class="r"><span class="nm">{x.name}{#if x.qty > 1}<small>{' '}× {x.qty}</small>{/if}</span><span class="val">{formatWeight(x.g)}</span></li>
      {/each}
    </ul>
  {/if}
  {#if !view.blocks.length && !view.heavy.length}<p class="sub">{t('Nothing weighed in it yet. «Change» adds building blocks and items.')}</p>{/if}

  {#if others.length}
    <label class="cmp"><span class="cmplbl">{t('Compare with …')}</span>
      <select class="inp" bind:value={vsId} data-vs-pick>
        <option value="">–</option>
        {#each others as o (o.id)}<option value={o.id}>{o.name}</option>{/each}
      </select>
    </label>
    {#if diff}
      <div class="card diff" data-vs-diff role="status" use:reveal>
        {#if diff.exact}
          <p><b>{t('The same items and building blocks.')}</b> {t('You probably need only one of the two.')}</p>
        {:else}
          <p class="same">{tn(diff.both, '{n} item in both', '{n} items in both')}{#if diff.gA || diff.gB}{' · '}{t('Weight {a} against {b}', { a: w(diff.gA), b: w(diff.gB) })}{/if}</p>
          {#if diff.blocksA.length || diff.onlyA.length}
            <p><b>{t('Only in «{name}»', { name: tpl.name })}</b>{#if diff.blocksA.length}<span class="bl">{t('Building blocks: {list}', { list: diff.blocksA.join(', ') })}</span>{/if}{#if diff.onlyA.length}<span>{shown(diff.onlyA)}</span>{/if}</p>
          {/if}
          {#if diff.blocksB.length || diff.onlyB.length}
            <p><b>{t('Only in «{name}»', { name: vs.name })}</b>{#if diff.blocksB.length}<span class="bl">{t('Building blocks: {list}', { list: diff.blocksB.join(', ') })}</span>{/if}{#if diff.onlyB.length}<span>{shown(diff.onlyB)}</span>{/if}</p>
          {/if}
        {/if}
      </div>
    {/if}
  {/if}

  <div class="vd-foot">
    <Btn kind="normal" icon={Pencil} label={t('Change|item')} href={tplOneHref(tpl.id, hash)} explain={t('Blocks, single items, bike and days')} />
    <Btn kind="hi" icon={Route} label={t('New trip')} explain={t('New trip from it')} onclick={() => (close(), onnew?.(tpl))} />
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
  .r {
    display: flex;
    justify-content: space-between;
    gap: var(--sp-3);
    padding: var(--sp-2) var(--sp-4);
    border-top: 1px solid var(--line);
  }
  .r:first-child {
    border-top: 0;
  }
  .nm {
    min-width: 0;
    overflow-wrap: break-word;
  }
  .nm small,
  .val {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .val {
    flex: none;
    text-align: right;
  }
  .cmp {
    display: grid;
    gap: var(--sp-1);
    margin: var(--sp-4) 0 var(--sp-2);
  }
  .cmplbl {
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-weight: 600;
  }
  .diff {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-3) var(--sp-4);
    border: 1px solid var(--line);
  }
  .diff p {
    display: grid;
    gap: 2px;
    margin: 0;
    overflow-wrap: break-word;
  }
  .diff .same {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .bl {
    color: var(--ink-2);
  }
  .vd-foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--sp-2);
  }
</style>
