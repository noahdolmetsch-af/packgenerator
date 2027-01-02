<script>
  import KlappZeile from '../ui/KlappZeile.svelte';
  /**
   * «Ziel: alle Seen» (Noah «1a 2b 3a» 23.12.2026, Thread «Seen-Challenge und Sammeln in der App»): the goal of the lakes in one card above the lake list
   * of Neuland: how many of the lakes you have reached, split in the two stages («been there» ticked by you, «passed by» found on a ride),
   * what is new this year, the mountain lakes from 1500 m and per canton what is still open. It reads the result of computeFrom (collection
   * 'lakes'), so it costs nothing extra; the counting is in seen.js. Two switches: the small ponds (off at first, so the goal is the known
   * lakes) and the quiet line on Heute.
   */
  import { loadBase } from './load.js';
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { seenGoal, SEEN_KEY, seenSmallOn, SEEN_ROW_KEY, seenRowOn, HIGH_M } from './seen.js';
  import { localDay } from '../localday.js';
  import { addDays } from '../flow.js';
  import ZielErreicht from '../ui/ZielErreicht.svelte';
  import { t, tn } from '../i18n.svelte.js';
  import { Target, Waves } from '@lucide/svelte';

  let { result, year, allYears = false } = $props();
  const col = $derived(result?.collections?.find((c) => c.id === 'lakes') ?? null);
  let names = $state.raw({});
  let minorCount = $state(0);
  loadBase('cantons')
    .then((list) => (names = Object.fromEntries(list.map((c) => [c.id, c.name]))))
    .catch(() => {});
  loadBase('lakes')
    .then((list) => (minorCount = list.filter((l) => l.minor).length))
    .catch(() => {});
  const today = localDay();
  const goal = $derived(col ? seenGoal(col.items, col.visited, year, names, addDays(today, -365)) : null);
  const top = $derived(goal ? goal.cantons.filter((c) => c.open > 0).slice(0, 5) : []);
  const rest = $derived(goal ? goal.cantons.filter((c) => c.open > 0).slice(5) : []);
  const smallQ = liveQuery(async () => (await db.settings.get(SEEN_KEY))?.value ?? null);
  const rowQ = liveQuery(async () => (await db.settings.get(SEEN_ROW_KEY))?.value ?? null);
  const setSmall = (e) => db.settings.put({ key: SEEN_KEY, value: { small: e.currentTarget.checked } });
  const setRow = (e) => db.settings.put({ key: SEEN_ROW_KEY, value: { on: e.currentTarget.checked } });
  const bar = (c) => Math.round((100 * c.been) / c.all);
</script>

{#if goal && goal.total}
  <section class="sz rv-box pad" aria-labelledby="sz-h" data-seen-ziel>
    <div class="sz-top">
      <h2 id="sz-h"><Target size={20} aria-hidden="true" />{t('Goal: all lakes')}</h2>
    </div>
    <p class="sz-big" data-sz-count><b>{goal.been}</b> <span>{t('of {total}', { total: goal.total })}</span><span class="sz-pct">{goal.pct} %</span></p>
    <div class="sz-bar" role="img" aria-label={t('{pct} % of all lakes', { pct: goal.pct })}><i style:width="{(100 * goal.been) / goal.total}%"></i></div>
    <p class="sz-sub">
      {#if goal.newYear}{tn(goal.newYear, '{n} new in {year}', '{n} new in {year}', { year })}{' · '}{/if}{tn(goal.left, '{n} lake still missing', '{n} lakes still missing')}
    </p>
    {#if allYears}<p class="sz-sub" data-sz-alle>{t('Counts all years, not only {year}.', { year })}</p>{/if}
    {#if goal.been}
      <p class="sz-st" data-sz-stages><Waves size={16} aria-hidden="true" />{t('Been there: {n} · Passed by: {m}', { n: goal.there, m: goal.passed })}</p>
    {/if}
    {#if goal.high}
      <p class="sz-st" data-sz-high><Waves size={16} aria-hidden="true" />{t('Mountain lakes from {m} m: {n} of {total}', { m: HIGH_M, n: goal.highBeen, total: goal.high })}</p>
    {/if}
    {#if goal.left === 0}
      <ZielErreicht text={t('You have reached all {total} lakes.', { total: goal.total })} data-sz-ziel />
    {/if}
    {#if top.length}
      <h3 class="sz-h3">{t('Where most is missing')}</h3>
      <ul class="sz-kt">
        {#each top as c (c.kt)}
          <li data-sz-kt={c.kt}><span>{c.name}</span><span class="sz-b"><i style:width="{bar(c)}%"></i></span><small>{t('{n} of {total}', { n: c.been, total: c.all })}</small></li>
        {/each}
      </ul>
      {#if rest.length}
        <details class="sz-more">
          <KlappZeile>{t('All cantons')}</KlappZeile>
          <ul class="sz-kt">
            {#each rest as c (c.kt)}
              <li data-sz-kt={c.kt}><span>{c.name}</span><span class="sz-b"><i style:width="{bar(c)}%"></i></span><small>{t('{n} of {total}', { n: c.been, total: c.all })}</small></li>
            {/each}
          </ul>
        </details>
      {/if}
    {/if}
    <label class="sz-row"><input type="checkbox" checked={seenSmallOn($smallQ)} onchange={setSmall} data-sz-small />{t('Also small ponds ({n} more)', { n: minorCount })}</label>
    <label class="sz-row"><input type="checkbox" checked={seenRowOn($rowQ)} onchange={setRow} data-sz-row />{t('Show the line on Today')}</label>
  </section>
{/if}

<style>
  .sz { display: grid; gap: 10px; margin: 0 0 16px; }
  .sz-top h2 { display: flex; align-items: center; gap: 8px; margin: 0; font-size: var(--fs-section); font-weight: 700; }
  .sz-big { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px; margin: 0; }
  .sz-big b { font-size: var(--fs-page); line-height: 1.1; }
  .sz-big span { color: var(--ink-2); }
  .sz-pct { margin-left: auto; font-weight: 700; color: var(--accent-ink, var(--accent)) !important; }
  .sz-bar { height: 12px; border-radius: var(--r-pill); background: var(--paper-2); border: 1px solid var(--line); overflow: hidden; }
  .sz-bar i { display: block; height: 100%; background: var(--accent); border-radius: var(--r-pill); }
  .sz-sub { margin: 0; color: var(--ink-2); }
  .sz-st { display: flex; align-items: center; gap: 8px; margin: 0; color: var(--ink-2); }
  .sz-st :global(svg) { flex: none; color: var(--ink-3); }
  .sz-h3 { margin: 4px 0 0; font-size: var(--fs-sub); }
  .sz-kt { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  .sz-kt li { display: grid; grid-template-columns: 7em 1fr auto; gap: 10px; align-items: center; min-height: 30px; }
  .sz-kt li > span:first-child { overflow-wrap: break-word; }
  .sz-b { height: 8px; border-radius: var(--r-pill); background: var(--paper-2); border: 1px solid var(--line); overflow: hidden; }
  .sz-b i { display: block; height: 100%; background: var(--accent); opacity: 0.7; }
  .sz-kt small { color: var(--ink-3); white-space: nowrap; }
  .sz-row { display: flex; align-items: center; gap: 8px; min-height: var(--tap); color: var(--ink-2); }
  @media (max-width: 700px) { .sz-kt li { grid-template-columns: 7em 1fr auto; } }
</style>
