<script>
  /**
   * «Vergleichen» (Noah «2a» 01.01.2027, Paket 2): two setups side by side (rules in `vergleich.js`): the total weight, the weight by area
   * and which parts only one of them has. Nothing is changed here. setups: the setups with parts; onclose.
   */
  import { backClose } from '../ui/backclose.js';
  import { X } from '@lucide/svelte';
  import '../bikes/velo-dlg.css';
  import { vergleich } from './vergleich.js';
  import { BEREICH } from '../bestes/bereiche.js';
  import { t, tn } from '../i18n.svelte.js';

  let { setups = [], onclose } = $props();
  // svelte-ignore state_referenced_locally
  let aId = $state(setups[0]?.id ?? '');
  // svelte-ignore state_referenced_locally
  let bId = $state(setups[1]?.id ?? '');
  let dialog;
  $effect(() => {
    dialog.showModal();
  });
  const a = $derived(setups.find((s) => s.id === aId));
  const b = $derived(setups.find((s) => s.id === bId));
  const v = $derived(a && b ? vergleich(a, b) : null);
  const kg = (g) => `${(g / 1000).toFixed(2).replace('.', ',')} kg`;
  const grams = (g) => (g ? `${g} g` : '–');
  const diffG = $derived(v ? v.a.g - v.b.g : 0);
  const name = (s) => s?.title ?? '';
</script>

<dialog class="sheet vdlg" bind:this={dialog} use:backClose {onclose} aria-labelledby="rv-h" data-rs-vergleich-dialog>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="rv-h">{t('Compare setups')}</h2>
      <p class="vd-sub meta">{t('Weight by area and what only one of them has.')}</p>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>
  <div class="two">
    <label><span class="lbl">{t('First setup')}</span>
      <select class="sel" bind:value={aId} data-rs-vergleich-a>{#each setups as s (s.id)}<option value={s.id}>{s.title}</option>{/each}</select>
    </label>
    <label><span class="lbl">{t('Second setup')}</span>
      <select class="sel" bind:value={bId} data-rs-vergleich-b>{#each setups as s (s.id)}<option value={s.id}>{s.title}</option>{/each}</select>
    </label>
  </div>
  {#if v && a.id !== b.id}
    <div class="res" data-rs-vergleich>
      <p class="tot"><b>{kg(v.a.g)}</b> · {tn(v.a.n, '{n} part', '{n} parts')} <span class="vs">{t('against')}</span> <b>{kg(v.b.g)}</b> · {tn(v.b.n, '{n} part', '{n} parts')}</p>
      <p class="meta" data-rs-vergleich-diff>{diffG === 0 ? t('Both weigh the same.') : diffG > 0 ? t('«{name}» is {g} g heavier.', { name: name(a), g: diffG }) : t('«{name}» is {g} g heavier.', { name: name(b), g: -diffG })}{v.a.missing || v.b.missing ? ` ${t('Parts without weight are not counted.')}` : ''}</p>
      <table>
        <thead><tr><th scope="col">{t('Area|part')}</th><th scope="col" class="r">{name(a)}</th><th scope="col" class="r">{name(b)}</th></tr></thead>
        <tbody>
          {#each v.areas as r (r.area)}
            <tr data-rs-vergleich-area={r.area || 'none'}><th scope="row">{r.area ? t(BEREICH[r.area].name) : t('No area')}</th><td class="r">{grams(r.ga)}</td><td class="r">{grams(r.gb)}</td></tr>
          {/each}
        </tbody>
      </table>
      <div class="only">
        <section data-rs-vergleich-only-a>
          <h3>{t('Only in «{name}»', { name: name(a) })}</h3>
          <p>{v.onlyA.length ? v.onlyA.map((x) => x.name).join(', ') : t('Nothing, the other one has all of it.')}</p>
        </section>
        <section data-rs-vergleich-only-b>
          <h3>{t('Only in «{name}»', { name: name(b) })}</h3>
          <p>{v.onlyB.length ? v.onlyB.map((x) => x.name).join(', ') : t('Nothing, the other one has all of it.')}</p>
        </section>
        <p class="meta">{tn(v.both, '{n} part is in both.', '{n} parts are in both.')}</p>
      </div>
    </div>
  {:else}
    <p class="meta" data-rs-vergleich-pick>{t('Pick two different setups.')}</p>
  {/if}
  <div class="vd-foot">
    <button type="button" class="btn hi" onclick={() => dialog.close()}>{t('Done')}</button>
  </div>
</dialog>

<style>
  .two {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 12px;
  }
  label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }
  .res {
    margin-top: var(--sp-3);
    min-width: 0;
  }
  .tot {
    margin: 0 0 2px;
    overflow-wrap: break-word;
  }
  .vs {
    color: var(--ink-3);
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin-top: var(--sp-2);
    table-layout: fixed;
  }
  th,
  td {
    text-align: left;
    padding: 4px 6px 4px 0;
    border-top: 1px solid var(--line);
    font-weight: 400;
    overflow-wrap: break-word;
  }
  thead th {
    font-weight: 600;
    color: var(--ink-2);
    border-top: 0;
  }
  .r {
    text-align: right;
  }
  .only {
    margin-top: var(--sp-3);
    display: grid;
    gap: var(--sp-2);
  }
  .only h3 {
    margin: 0;
    font: 600 var(--fs-small) / 1.3 var(--font-body);
    color: var(--ink-2);
  }
  .only p {
    margin: 0;
    overflow-wrap: break-word;
  }
  @media (max-width: 520px) {
    .two {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
