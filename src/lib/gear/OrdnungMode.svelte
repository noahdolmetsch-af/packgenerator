<script>
  /**
   * «Material in Ordnung bringen» (Noah «1-5a» 20.12.2026, Material einfacher Schritt 4 = V5): one thing after the other, only
   * what is missing or unclear (logic and order: ordnung.js). Every answer comes with Undo; «Later» puts a thing at the end.
   * It takes the place of «Record weights», «Check items» and «Long not used» in the «…» of Material.
   * items: all items (live); onclose: «Done».
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { CATEGORIES, CATEGORY, BAG, formatWeight, itemWeight } from '../gear.js';
  import { TEMPLATES_KEY } from '../templates.js';
  import { readGrams, maxGrams, saveWeight } from '../weigh.js';
  import { undoBulk } from './bulk.js';
  import { leaveHomeFields } from './comes.js';
  import { tidyQueue, orderTasks } from './ordnung.js';
  import { localDay } from '../localday.js';
  import { UNDO_MS } from '../ui/undo.js';
  import { t, tn, nameOf } from '../i18n.svelte.js';
  import { Undo2, Check } from '@lucide/svelte';

  let { items, onclose = null } = $props();

  const bikesQ = liveQuery(() => db.bikes.toArray());
  const bagsQ = liveQuery(() => db.containers.toArray());
  const tripsQ = liveQuery(() => db.trips.toArray());
  const tplQ = liveQuery(() => db.settings.get(TEMPLATES_KEY));
  const ready = $derived(!!($bikesQ && $bagsQ && $tripsQ));
  const all = $derived(tidyQueue({ items, bikes: $bikesQ ?? [], containers: $bagsQ ?? [], trips: $tripsQ ?? [], templates: $tplQ?.value ?? [], today: localDay() }));

  let skipped = $state([]);
  let front = $state(null);
  let done = $state(0);
  const tasks = $derived(orderTasks(all.tasks, skipped, front));
  const current = $derived(tasks[0] ?? null);

  const ASK_NAME = { weight: 'No weight yet', category: 'No category yet', unused: 'On no trip for a year', check: 'Never checked' };
  const COUNT_TEXT = { weight: '{n} without weight', category: '{n} without category', unused: '{n} long not along', check: '{n} never checked' };

  let grams = $state('');
  let cat = $state('');
  let error = $state('');
  let busy = $state(false);
  let input = $state(null);
  let last = $state.raw(null); // { text, undo, key }
  let timer;
  $effect(() => () => clearTimeout(timer));

  // a new thing: empty fields, the cursor in the grams field
  let lastKey = null;
  $effect(() => {
    const k = current?.key ?? null;
    if (k === lastKey) return;
    lastKey = k;
    grams = '';
    cat = '';
    error = '';
    if (current?.ask === 'weight') queueMicrotask(() => input?.focus());
  });

  const label = (x) => (x.ask === 'weight' && x.target.kind !== 'item' ? x.name : nameOf(x.ask === 'weight' ? x.target.rec : x.target));
  const rec = (x) => (x.ask === 'weight' ? x.target.rec : x.target);
  const now = () => new Date().toISOString();

  function offer(text, undo, key) {
    clearTimeout(timer);
    last = { text, undo, key };
    timer = setTimeout(() => (last = null), UNDO_MS);
  }
  async function undo() {
    const l = last;
    clearTimeout(timer);
    last = null;
    if (!l) return;
    await l.undo();
    done = Math.max(0, done - 1);
    front = l.key;
  }
  function next(key) {
    skipped = skipped.filter((k) => k !== key);
    if (front === key) front = null;
    done++;
  }
  /** Change one item and keep its old record for Undo. */
  async function change(x, patch, text) {
    busy = true;
    try {
      const before = await db.items.get(x.id);
      if (!before) return;
      await db.items.put({ ...before, ...patch, updatedAt: now() });
      next(x.key);
      offer(t(text, { name: nameOf(before) }), () => db.items.put(before), x.key);
    } finally {
      busy = false;
    }
  }

  async function saveGrams(event) {
    event.preventDefault();
    const x = current;
    if (!x || busy) return;
    const g = readGrams(grams, maxGrams(x.target));
    if (g == null) {
      error = t('Type the weight in whole grams, from 1 to {max}.', { max: maxGrams(x.target).toLocaleString('de-CH') });
      return;
    }
    busy = true;
    try {
      const snap = await saveWeight(db, x.target, g);
      next(x.key);
      offer(t('{name}: {w} saved', { name: label(x), w: formatWeight(g) }), () => snap && undoBulk(db, snap), x.key);
    } finally {
      busy = false;
    }
  }
  function saveCat(event) {
    event.preventDefault();
    const x = current;
    if (!x || busy || !cat) return;
    change(x, { category: cat }, '{name}: category saved');
  }
  const keep = (x) => change(x, { reviewedAt: now() }, '{name}: still there');
  const home = (x) => change(x, { ...leaveHomeFields(x.target), reviewedAt: now() }, '{name}: stays at home');
  const gone = (x) => change(x, { ownership: 'gone', reviewedAt: now() }, '{name}: gone');
  function later() {
    const x = current;
    if (!x) return;
    skipped = [...skipped.filter((k) => k !== x.key), x.key];
    if (front === x.key) front = null;
  }
</script>

<section class="tidy" aria-labelledby="tidy-h" data-tidy>
  <div class="head">
    <h2 id="tidy-h" class="title">{t('Put gear in order')}</h2>
    {#if onclose}<button type="button" class="btn" onclick={onclose}>{t('Done')}</button>{/if}
  </div>
  <p class="intro">{t('Only what is missing or unclear, one thing after the other. Every answer can be undone.')}</p>
  {#if ready}
    <p class="counts num" data-tidy-counts>
      <span data-tidy-left>{t('{a} done · {b} left', { a: done, b: tasks.length })}</span>{#if tasks.length}{': '}{/if}{#each ['weight', 'category', 'unused', 'check'].filter((a) => all.counts[a]) as a, i (a)}{#if i}{' · '}{/if}<span data-tidy-count={a}>{t(COUNT_TEXT[a], { n: all.counts[a] })}</span>{/each}
    </p>
  {/if}

  {#if !ready}
    <p class="card quiet">{t('Loading…')}</p>
  {:else if current}
    {@const r = rec(current)}
    <div class="card task" data-tidy-task={current.ask}>
      <p class="ask">{t(ASK_NAME[current.ask])}</p>
      <p class="name">{label(current)}{#if current.ask !== 'weight' && r.qty > 1}<small> × {r.qty}</small>{/if}</p>
      {#if current.ask !== 'weight' || current.target.kind === 'item'}
        <p class="sub">{[r.brand, CATEGORY[r.category] && r.category !== 'other' ? t(CATEGORY[r.category].name) : '', BAG[r.defaultBag] ? t(BAG[r.defaultBag]) : '', r.weightG != null ? formatWeight(itemWeight(r)) : ''].filter(Boolean).join(' · ')}</p>
      {:else}
        <p class="sub">{current.target.kind === 'bike' ? t('Bike|weigh') : t('Bag|weigh')}</p>
      {/if}

      {#if current.ask === 'weight'}
        <form class="row" onsubmit={saveGrams}>
          <label class="gfield"><span class="sr">{t('Weight in grams')}</span><input class="inp num" bind:this={input} bind:value={grams} inputmode="numeric" autocomplete="off" placeholder={t('grams')} aria-invalid={!!error} data-tidy-grams /><span class="unit">g</span></label>
          <button type="submit" class="btn hi" disabled={busy}>{t('Save and next')}</button>
        </form>
        {#if error}<p class="err" role="alert">{error}</p>{/if}
      {:else if current.ask === 'category'}
        <form class="row" onsubmit={saveCat}>
          <label class="cfield"><span class="sr">{t('Category')}</span>
            <select class="inp" bind:value={cat} data-tidy-cat>
              <option value="">{t('Choose a category')}</option>
              {#each CATEGORIES.filter((c) => c.key !== 'other') as c (c.key)}<option value={c.key}>{t(c.name)}</option>{/each}
            </select>
          </label>
          <button type="submit" class="btn hi" disabled={busy || !cat}>{t('Save and next')}</button>
        </form>
      {:else}
        <p class="q">{current.ask === 'unused' ? t('Not along for a year. Still there, and should it come along?') : t('Do you still have it?')}</p>
        <div class="row">
          <button type="button" class="btn hi" disabled={busy} onclick={() => keep(current)} data-tidy-keep>{t('Still have it')}</button>
          {#if current.ask === 'unused'}<button type="button" class="btn" disabled={busy} onclick={() => home(current)} data-tidy-home>{t('Stays at home')}</button>{/if}
          <button type="button" class="btn" disabled={busy} onclick={() => gone(current)} data-tidy-gone>{t('Gone')}</button>
        </div>
      {/if}
      <p class="row small"><button type="button" class="link" onclick={later} data-tidy-later>{t('Later|tidy')}</button></p>
    </div>
  {:else}
    <p class="card ok" data-tidy-done><Check size={20} aria-hidden="true" />{t('Everything is in order: every item has a weight and a category, and nothing waits for a check.')}</p>
  {/if}
  {#if last}
    <p class="undo" role="status"><span>{last.text}</span><button type="button" class="btn sm" onclick={undo}><Undo2 size={16} aria-hidden="true" />{t('Undo')}</button></p>
  {/if}
  <!-- Sackgassen-Wächter: the way on after tidying is packing: the building blocks, then a trip -->
  <p class="next" data-als-naechstes>{t('Next:')} <a href="#/blocks">{t('Blocks|tab')}</a> · <a href="#/trips">{t('Trips|place')}</a></p>
</section>

<style>
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .head .title {
    margin: 0;
    font-size: var(--fs-section);
  }
  .intro {
    color: var(--ink-2);
    margin: 4px 0 4px;
  }
  .counts {
    margin: 0 0 12px;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .tidy {
    max-width: var(--w-text);
  }
  .quiet {
    color: var(--ink-3);
  }
  .ask {
    margin: 0 0 6px;
    font: 700 var(--fs-small) var(--font-body);
    color: var(--hi);
  }
  .name {
    font-family: var(--font-title);
    font-weight: 800;
    font-size: var(--fs-section);
    line-height: var(--lh-title);
    margin: 0 0 4px;
  }
  .name small {
    font-weight: 500;
    color: var(--ink-3);
  }
  .sub {
    margin: 0 0 6px;
    color: var(--ink-2);
  }
  .q {
    margin: 8px 0 0;
  }
  .row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    align-items: center;
    margin: 12px 0 0;
  }
  .row.small {
    margin-top: 10px;
  }
  .gfield,
  .cfield {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .gfield .inp {
    width: 8em;
  }
  .cfield {
    flex: 1;
    min-width: 12em;
  }
  .cfield .inp {
    width: 100%;
  }
  .unit {
    color: var(--ink-3);
  }
  .err {
    margin: 6px 0 0;
    color: var(--bad);
    font-size: var(--fs-small);
  }
  .next {
    margin: 1rem 0 0;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .next a {
    color: var(--ink-2);
  }
  .link {
    border: 0;
    background: none;
    padding: 0;
    min-height: var(--tap-sq);
    font: inherit;
    color: var(--ink-2);
    text-decoration: underline;
    cursor: pointer;
  }
  .ok {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .undo {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 12px;
    margin: 10px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
