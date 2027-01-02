<script>
  import KlappZeile from '../ui/KlappZeile.svelte';
  /**
   * «Ziel: alle Gemeinden» (Noah 27.11.2026 «1a»): the goal of Neuland in one card at the top of the page: how many of the municipalities you
   * have been to, the share, what is new this year, and per canton what is still open (the most open first, the rest folded). It reads
   * the result of computeFrom (collection 'municipalities'), so it costs nothing extra. The counting is in jagd.js.
   * A tap on «Weisse Flecken in der Nähe» goes to the municipalities around home (later also «Touren für neue Gemeinden»).
   */
  import { loadBase } from './load.js';
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { goalOf, ROW_KEY, rowOn } from './jagd.js';
  import { gemeindenTempo } from '../kurs.js';
  import { localDay } from '../localday.js';
  import { addDays } from '../flow.js';
  import KursZeile from '../ui/KursZeile.svelte';
  import ZielErreicht from '../ui/ZielErreicht.svelte'; // «Auf Kurs?»: «Ziel erreicht»
  import { t, tn } from '../i18n.svelte.js';
  import { Target } from '@lucide/svelte';

  let { result, year, onmap = null, folded = false, allYears = false } = $props();
  const col = $derived(result?.collections?.find((c) => c.id === 'municipalities') ?? null);
  let names = $state.raw({});
  loadBase('cantons')
    .then((list) => (names = Object.fromEntries(list.map((c) => [c.id, c.name]))))
    .catch(() => {});
  const today = localDay();
  const goal = $derived(col ? goalOf(col.items, col.visited, year, names, addDays(today, -365)) : null);
  // «Auf Kurs?» (Noah 29.11.2026 «2b»): the municipalities have no date, so no verdict: only the forecast from your own pace of the last 12 months
  const tempo = $derived(goal ? gemeindenTempo({ been: goal.been, total: goal.total, last12: goal.last12, today }) : null);
  const top = $derived(goal ? goal.cantons.filter((c) => c.open > 0).slice(0, 5) : []);
  const rest = $derived(goal ? goal.cantons.filter((c) => c.open > 0).slice(5) : []);
  const rowQ = liveQuery(async () => (await db.settings.get(ROW_KEY))?.value ?? null);
  const setRow = (e) => db.settings.put({ key: ROW_KEY, value: { on: e.currentTarget.checked } });
  const bar = (c) => Math.round((100 * c.been) / c.all);
</script>

{#snippet card()}
    <div class="gz-top">
      <h2 id="gz-h"><Target size={20} aria-hidden="true" />{t('Goal: all municipalities')}</h2>
    </div>
    <p class="gz-big" data-gz-count><b>{goal.been}</b> <span>{t('of {total}', { total: goal.total })}</span><span class="gz-pct">{goal.pct} %</span></p>
    <div class="gz-bar" role="img" aria-label={t('{pct} % of all municipalities', { pct: goal.pct })}><i style:width="{(100 * goal.been) / goal.total}%"></i></div>
    <p class="gz-sub">
      {#if goal.newYear}{tn(goal.newYear, '{n} new in {year}', '{n} new in {year}', { year })}{' · '}{/if}{tn(goal.left, '{n} municipality still missing', '{n} municipalities still missing')}
    </p>
    {#if allYears}<p class="gz-sub gz-all" data-gz-alle>{t('Counts all years, not only {year}.', { year })}</p>{/if}
    {#if goal.left === 0}
      <ZielErreicht text={t('You have been in all {total} municipalities.', { total: goal.total })} data-gz-ziel />
    {:else if tempo && tempo.etaYear}
      <KursZeile state="plain" text={t('At your pace of {n} new in the last 12 months, you would have them all around {year}.', { n: goal.last12, year: tempo.etaYear })} small={t('Only a forecast from the last 12 months. There is no date and nothing to reach.')} data-gz-kurs />
    {:else if tempo && goal.been > 0 && !goal.last12}
      <KursZeile state="plain" text={t('No new municipality in the last 12 months, so there is no forecast yet.')} data-gz-kurs />
    {/if}
    {#if top.length}
      <h3 class="gz-h3">{t('Where most is missing')}</h3>
      <ul class="gz-kt">
        {#each top as c (c.kt)}
          <li data-gz-kt={c.kt}><span>{c.name}</span><span class="gz-b"><i style:width="{bar(c)}%"></i></span><small>{t('{n} of {total}', { n: c.been, total: c.all })}</small></li>
        {/each}
      </ul>
      {#if rest.length}
        <details class="gz-more">
          <KlappZeile>{t('All cantons')}</KlappZeile>
          <ul class="gz-kt">
            {#each rest as c (c.kt)}
              <li data-gz-kt={c.kt}><span>{c.name}</span><span class="gz-b"><i style:width="{bar(c)}%"></i></span><small>{t('{n} of {total}', { n: c.been, total: c.all })}</small></li>
            {/each}
          </ul>
        </details>
      {/if}
    {/if}
    <label class="gz-row"><input type="checkbox" checked={rowOn($rowQ)} onchange={setRow} data-gz-row />{t('Show the line on Today')}</label>
    <div class="gz-acts">
      <a class="btn hi" href="#/trips/gemeinden" data-gz-tours>{t('Tours for new municipalities')} ›</a>
      <a class="btn" href="#/trips/dreams?spots=1" data-gz-spots>{t('White spots nearby')}</a>
      {#if onmap}<button type="button" class="btn" onclick={onmap} data-gz-map>{t('Map of the municipalities')}</button>{/if}
    </div>
{/snippet}

{#if goal && goal.total}
  {#if folded}
    <!-- another collection is chosen (Noah «1a» 02.01.2027, Fund F1 «Neuland-Pässe»): the municipalities goal is one closed line, the chosen collection comes first -->
    <details class="gz rv-box pad gz-fold" data-gemeinden-ziel data-gz-folded>
      <KlappZeile data-gz-fold-row>{t('Goal: all municipalities')} · {t('{n} of {total}', { n: goal.been, total: goal.total })} · {goal.pct}&nbsp;%</KlappZeile>
      <div class="gz-in">{@render card()}</div>
    </details>
  {:else}
    <section class="gz rv-box pad" aria-labelledby="gz-h" data-gemeinden-ziel>
      {@render card()}
    </section>
  {/if}
{/if}

<style>
  .gz { display: grid; gap: 10px; margin: 0 0 16px; }
  .gz-top h2 { display: flex; align-items: center; gap: 8px; margin: 0; font-size: var(--fs-section); font-weight: 700; }
  .gz-big { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px; margin: 0; }
  .gz-big b { font-size: var(--fs-page); line-height: 1.1; }
  .gz-big span { color: var(--ink-2); }
  .gz-pct { margin-left: auto; font-weight: 700; color: var(--accent-ink, var(--accent)) !important; }
  .gz-bar { height: 12px; border-radius: var(--r-pill); background: var(--paper-2); border: 1px solid var(--line); overflow: hidden; }
  .gz-bar i { display: block; height: 100%; background: var(--accent); border-radius: var(--r-pill); }
  .gz-sub { margin: 0; color: var(--ink-2); }
  .gz-h3 { margin: 4px 0 0; font-size: var(--fs-sub); }
  .gz-kt { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  .gz-kt li { display: grid; grid-template-columns: 7em 1fr auto; gap: 10px; align-items: center; min-height: 30px; }
  .gz-kt li > span:first-child { overflow-wrap: break-word; }
  .gz-b { height: 8px; border-radius: var(--r-pill); background: var(--paper-2); border: 1px solid var(--line); overflow: hidden; }
  .gz-b i { display: block; height: 100%; background: var(--accent); opacity: 0.7; }
  .gz-kt small { color: var(--ink-3); white-space: nowrap; }
  .gz-row { display: flex; align-items: center; gap: 8px; min-height: var(--tap); color: var(--ink-2); }
  .gz-acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 4px; }
  .gz-fold { gap: 0; padding-block: 0; }
  .gz-in { display: grid; gap: 10px; padding-bottom: 12px; }
  @media (max-width: 700px) { .gz-kt li { grid-template-columns: 5.5em 1fr auto; } }
</style>
