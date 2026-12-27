<script>
  /**
   * «Ziel» for the passes, huts, lookout towers, suspension bridges and waterfalls of Neuland (Noah «5a und c» 23.12.2026, Seen step 4): the same
   * card as «Goal: all lakes» (SeenZiel.svelte), shorter: how many you have reached, the two stages («been there» ticked by you, «passed by»
   * found on a ride), what is new this year and, where the places know their canton, where most is still open. It reads the result of
   * computeFrom, so it costs nothing extra; the counting is seenGoal (seen.js), the one place for it.
   */
  import { loadBase } from './load.js';
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { seenGoal, SAMMEL_ROW_KEY, sammelRowOn } from './seen.js';
  import { localDay } from '../localday.js';
  import { addDays } from '../flow.js';
  import ZielErreicht from '../ui/ZielErreicht.svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { t, tn } from '../i18n.svelte.js';
  import { Target } from '@lucide/svelte';

  let { result, year, cid } = $props();
  /** The collections that get the card, with their words (English keys, German in de/seen.js). */
  const WORDS = {
    passes: { head: 'Goal: all passes', all: 'You have reached all {total} passes.' },
    huts: { head: 'Goal: all huts', all: 'You have reached all {total} huts.' },
    towers: { head: 'Goal: all lookout towers', all: 'You have reached all {total} lookout towers.' },
    bridges: { head: 'Goal: all suspension bridges', all: 'You have reached all {total} suspension bridges.' },
    waterfalls: { head: 'Goal: all waterfalls', all: 'You have reached all {total} waterfalls.' },
  };
  const col = $derived(result?.collections?.find((c) => c.id === cid) ?? null);
  let names = $state.raw({});
  loadBase('cantons')
    .then((list) => (names = Object.fromEntries(list.map((c) => [c.id, c.name]))))
    .catch(() => {});
  const today = localDay();
  const goal = $derived(col ? seenGoal(col.items, col.visited, year, names, addDays(today, -365)) : null);
  const open = $derived(goal ? goal.cantons.filter((c) => c.open > 0) : []);
  const bar = (c) => Math.round((100 * c.been) / c.all);
  const w = $derived(WORDS[cid] ?? null);
  const rowQ = liveQuery(async () => (await db.settings.get(SAMMEL_ROW_KEY))?.value ?? null);
  const setRow = (e) => db.settings.put({ key: SAMMEL_ROW_KEY, value: { on: e.currentTarget.checked } });
</script>

{#if w && goal && goal.total}
  <section class="sz rv-box pad" aria-labelledby="sz-h-{cid}" data-sammel-ziel={cid}>
    <h2 id="sz-h-{cid}" class="sz-h"><Target size={20} aria-hidden="true" />{t(w.head)}</h2>
    <p class="sz-big" data-sz-count><b>{goal.been}</b> <span>{t('of {total}', { total: goal.total })}</span><span class="sz-pct">{goal.pct} %</span></p>
    <div class="sz-bar" role="img" aria-label={t('{pct} % reached', { pct: goal.pct })}><i style:width="{(100 * goal.been) / goal.total}%"></i></div>
    <p class="sz-sub">
      {#if goal.newYear}{tn(goal.newYear, '{n} new in {year}', '{n} new in {year}', { year })}{' · '}{/if}{t('Still missing: {n}', { n: goal.left })}
    </p>
    {#if goal.been}
      <p class="sz-sub" data-sz-stages>{t('Ticked by you: {n} · Found on a ride: {m}', { n: goal.there, m: goal.passed })}</p>
    {/if}
    {#if goal.left === 0}
      <ZielErreicht text={t(w.all, { total: goal.total })} data-sz-ziel />
    {/if}
    {#if open.length}
      <h3 class="sz-h3">{t('Where most is missing')}</h3>
      <ul class="sz-kt">
        {#each open.slice(0, 5) as c (c.kt)}
          <li data-sz-kt={c.kt}><span>{c.name}</span><span class="sz-b"><i style:width="{bar(c)}%"></i></span><small>{t('{n} of {total}', { n: c.been, total: c.all })}</small></li>
        {/each}
      </ul>
      {#if open.length > 5}
        <details class="sz-more">
          <KlappZeile>{t('All cantons')}</KlappZeile>
          <ul class="sz-kt">
            {#each open.slice(5) as c (c.kt)}
              <li data-sz-kt={c.kt}><span>{c.name}</span><span class="sz-b"><i style:width="{bar(c)}%"></i></span><small>{t('{n} of {total}', { n: c.been, total: c.all })}</small></li>
            {/each}
          </ul>
        </details>
      {/if}
    {/if}
    <label class="sz-row"><input type="checkbox" checked={sammelRowOn($rowQ)} onchange={setRow} data-sz-row />{t('Show the line on Today')}</label>
  </section>
{/if}

<style>
  .sz { display: grid; gap: 10px; margin: 0 0 16px; }
  .sz-h { display: flex; align-items: center; gap: 8px; margin: 0; font-size: var(--fs-section); font-weight: 700; }
  .sz-big { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px; margin: 0; }
  .sz-big b { font-size: var(--fs-page); line-height: 1.1; }
  .sz-big span { color: var(--ink-2); }
  .sz-pct { margin-left: auto; font-weight: 700; color: var(--accent-ink, var(--accent)) !important; }
  .sz-bar { height: 12px; border-radius: var(--r-pill); background: var(--paper-2); border: 1px solid var(--line); overflow: hidden; }
  .sz-bar i { display: block; height: 100%; background: var(--accent); border-radius: var(--r-pill); }
  .sz-sub { margin: 0; color: var(--ink-2); }
  .sz-h3 { margin: 4px 0 0; font-size: var(--fs-sub); }
  .sz-kt { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  .sz-kt li { display: grid; grid-template-columns: 7em 1fr auto; gap: 10px; align-items: center; min-height: 30px; }
  .sz-kt li > span:first-child { overflow-wrap: break-word; }
  .sz-b { height: 8px; border-radius: var(--r-pill); background: var(--paper-2); border: 1px solid var(--line); overflow: hidden; }
  .sz-b i { display: block; height: 100%; background: var(--accent); opacity: 0.7; }
  .sz-kt small { color: var(--ink-3); white-space: nowrap; }
  .sz-row { display: flex; align-items: center; gap: 8px; min-height: var(--tap); color: var(--ink-2); }
</style>
