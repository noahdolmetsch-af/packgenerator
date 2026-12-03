<script>
  import { UNDO_MS } from '../ui/undo.js';
  /**
   * v0.65.0 «Velo-Masse» (Noah: «zwingend die Sitzhöhe, der gewünschte Reifendruck, die Lenkerbreite
   * … sowie weitere angezeigt»): the bike's fit and setup numbers at the top of its page, always open.
   * A grid of label + value (two columns on a phone, four on a wide screen), Noah's three first
   * (bikespecs.js FIT). An empty value is a calm «–»; a tap edits it in place (number keyboard, the
   * unit beside it), Enter or leaving the field saves, Escape cancels, and a toast offers Undo.
   */
  import { db } from '../db.js';
  import { fitRows, setFit, readValue, FIT_FIRST as FIRST } from '../bikespecs.js';
  import { bikesHash } from '../bikes.js';
  import { t, num } from '../i18n.svelte.js';
  import { Ruler, Columns3 } from '@lucide/svelte';
  import { tick } from 'svelte';

  // v0.83.0 «Ausstattung» (A1a): compact shows Noah's four as big tiles, the rest behind «+ n more».
  let { bike, compact = false } = $props();

  const rows = $derived(fitRows(bike));
  let more = $state(false);
  const shown = $derived(compact && !more ? rows.filter((r) => FIRST.includes(r.key)) : rows);
  const filled = $derived(rows.filter((r) => r.value != null).length);
  // Impeccable Runde 2 (18.10.2026, Ausstattung 1): without any measure, one sentence and one button
  // instead of four empty «–» tiles; the button opens the first measure to type in.
  let started = $state(false);
  const blank = $derived(compact && !filled && !started);
  async function begin() {
    started = true;
    await tick();
    const first = rows.find((r) => FIRST.includes(r.key));
    if (first) open(first);
  }
  const show = (r) => (r.value == null ? '–' : r.num && typeof r.value === 'number' ? `${num(r.value)}${r.unit ? ` ${r.unit}` : ''}` : String(r.value));

  let editing = $state(null); // key
  let text = $state('');
  let error = $state('');
  let input = $state();
  async function open(r) {
    editing = r.key;
    error = '';
    text = r.value == null ? '' : String(r.value);
    await tick();
    input?.focus();
    input?.select();
  }

  /* Undo: the bike's fields as they were before the last save. */
  let toast = $state(null); // { text, prev, bikeId }
  let timer;
  $effect(() => () => clearTimeout(timer));
  async function save(r) {
    if (editing !== r.key) return;
    const v = text.trim() === '' ? null : readValue(text, r.num);
    if (r.num && v != null && typeof v !== 'number') {
      error = t('Type a number, e.g. {n}', { n: r.unit === 'bar' ? '1.6' : '740' });
      return;
    }
    editing = null;
    error = '';
    const stored = await db.bikes.get(bike.id);
    if (!stored) return;
    const before = fitRows(stored).find((x) => x.key === r.key)?.value ?? null;
    if (String(before ?? '') === String(v ?? '')) return;
    const changes = setFit(stored, r.key, v);
    const prev = Object.fromEntries(Object.keys(changes).map((k) => [k, stored[k] ?? (k === 'fit' ? {} : null)]));
    await db.bikes.update(bike.id, changes);
    clearTimeout(timer);
    toast = { text: v == null ? t('{what} cleared.', { what: t(r.name) }) : t('{what}: {value}.', { what: t(r.name), value: show({ ...r, value: v }) }), prev, bikeId: bike.id };
    timer = setTimeout(() => (toast = null), UNDO_MS);
  }
  function key(e, r) {
    if (e.key === 'Enter') {
      e.preventDefault();
      save(r);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      editing = null;
      error = '';
    }
  }
  async function undo() {
    const x = $state.snapshot(toast);
    clearTimeout(timer);
    toast = null;
    if (x) await db.bikes.update(x.bikeId, x.prev);
  }
</script>

<section class="card fit" class:compact aria-labelledby="fit-h">
  <div class="fh">
    <h2 id="fit-h"><Ruler size={20} aria-hidden="true" />{t('Fit and setup')}</h2>
    {#if !blank}<span class="r num">{t('{n} of {all}', { n: filled, all: rows.length })}</span>{/if}
    {#if !compact}<a class="cmp" href={bikesHash({ tab: 'compare', view: 'all' })}><Columns3 size={16} aria-hidden="true" />{t('Compare bikes')}</a>{/if}
  </div>
  {#if blank}
    <p class="blank">{t('No measures yet. Saddle height and tyre pressure help you when you switch bikes or after the workshop.')}</p>
    <button type="button" class="btn blankgo" onclick={begin}>{t('Enter measures')}</button>
  {:else}
  <dl class="grid">
    {#each shown as r (r.key)}
      <div class="cell" class:first={FIRST.includes(r.key)}>
        <dt id="fit-{r.key}">{t(r.name)}</dt>
        <dd>
          {#if editing === r.key}
            <span class="edit">
              <input bind:this={input} class="inp" class:num={r.num} type="text" inputmode={r.num ? 'decimal' : 'text'} autocomplete="off" aria-labelledby="fit-{r.key}" bind:value={text} onkeydown={(e) => key(e, r)} onblur={() => save(r)} />
              {#if r.unit}<span class="unit">{r.unit}</span>{/if}
            </span>
            {#if error}<small class="err" role="alert">{error}</small>{/if}
          {:else}
            <button type="button" class="val num" class:none={r.value == null} aria-label="{t(r.name)}: {show(r)}" onclick={() => open(r)}>{show(r)}</button>
          {/if}
        </dd>
      </div>
    {/each}
  </dl>
  {/if}
  {#if !blank && compact && rows.length > FIRST.length}
    <button type="button" class="morefit" aria-expanded={more} onclick={() => (more = !more)}>{more ? t('Fewer measurements') : t('+ {n} more measurements', { n: rows.length - FIRST.length })}</button>
  {/if}
</section>

{#if toast}
  <div class="fittoast" role="status">
    <span>{toast.text}</span>
    <button type="button" class="btn sm" onclick={undo}>{t('Undo')}</button>
  </div>
{/if}

<style>
  .blank {
    margin: 4px 0 12px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    max-width: 60ch;
  }
  .blankgo {
    margin: 0 0 6px;
  }
  .fit {
    margin: 0 0 12px;
    padding: 14px 16px 10px;
  }
  .fh {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
    margin: 0 0 6px;
  }
  .fh h2 {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font: 600 var(--fs-sub) / 1.3 var(--font-body);
    color: var(--ink);
  }
  .fh h2 :global(svg) {
    color: var(--ink-3);
  }
  .fh .r {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .cmp {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    margin-left: auto;
    color: var(--ink-2);
    font-size: var(--fs-small);
    font-weight: 500;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0 16px;
    margin: 0;
  }
  @media (min-width: 900px) {
    .grid {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
  .cell {
    min-width: 0;
    padding: 6px 0 2px;
    border-top: 1px solid var(--line);
  }
  dt {
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.3;
    overflow-wrap: break-word;
  }
  .cell.first dt {
    color: var(--ink-2);
    font-weight: 600;
  }
  dd {
    margin: 0;
  }
  .val {
    display: block;
    width: 100%;
    min-height: var(--tap);
    margin: 0;
    padding: 4px 0;
    border: 0;
    background: none;
    font: 600 var(--fs-body) / 1.3 var(--font-body);
    color: var(--ink);
    text-align: left;
    cursor: pointer;
    overflow-wrap: break-word;
  }
  .val.none {
    font-weight: 400;
    color: var(--ink-3);
  }
  @media (hover: hover) {
    .val:hover {
      background: var(--paper-2);
    }
  }
  .edit {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 2px 0;
  }
  .edit .inp {
    flex: 1 1 auto;
    min-width: 0;
    min-height: var(--tap);
  }
  .unit {
    flex: none;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .err {
    display: block;
    color: var(--bad);
    font-size: var(--fs-small);
  }
  .compact .grid {
    gap: 8px;
  }
  .compact .cell {
    border: 1px solid var(--line);
    border-radius: 10px;
    padding: 8px 12px 2px;
  }
  .compact .cell.first .val {
    font-size: var(--fs-section);
  }
  .morefit {
    min-height: var(--tap);
    margin-top: 4px;
    padding: 0;
    border: 0;
    background: none;
    font: 600 var(--fs-small) var(--font-body);
    color: var(--hi);
    cursor: pointer;
  }
  .fittoast {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    bottom: 24px;
    z-index: 30;
    width: min(520px, calc(100vw - 32px));
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px 10px 16px;
    background: var(--brand);
    color: var(--brand-ink);
    border-radius: 10px;
    box-shadow: 0 8px 24px var(--shadow);
  }
  .fittoast span {
    flex: 1;
    min-width: 0;
    overflow-wrap: break-word;
    font-size: var(--fs-small);
  }
  .fittoast .btn {
    background: transparent;
    color: var(--brand-ink);
    border-color: var(--brand-ink-2);
    min-height: var(--tap);
  }
  @media (max-width: 719px) {
    .fittoast {
      bottom: calc(84px + env(safe-area-inset-bottom));
    }
  }
</style>
