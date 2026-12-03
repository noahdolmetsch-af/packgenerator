<script>
  /**
   * «Rennatlas» view Jahr (Noah 29.11.2026 «1a 3a 4a»): the whole year at a glance with every race of the file (the
   * ones the filter of the list lets through). A wide screen: January to December, one thin bar per race on lanes,
   * yours strong, overlaps of yours red, a tap opens the race, a tap on a month name shows its races in the list.
   * A phone: twelve month rows with the number of races and the names of yours, a tap shows the month in the list.
   * Races without a day stand in one line at the end.
   */
  import { ChevronRight } from '@lucide/svelte';
  import Seg from '../ui/Seg.svelte';
  import { keyOf, yearPos } from './atlas.js';
  import { yearBars, monthsOf } from './atlas-view.js';
  import { t, tn, locale } from '../i18n.svelte.js';

  let { rows, total, years, year: start, own, clashKeys, wide = true, onopen, onmonth, onlist } = $props();
  let pick = $state('');
  const year = $derived(years.includes(pick) ? pick : start);
  const bars = $derived(yearBars(rows, year, own, clashKeys));
  const months = $derived(monthsOf(rows, year, own));
  const monthName = (m) => new Date(Date.UTC(2027, m, 15, 12)).toLocaleDateString(locale(), { month: 'short', timeZone: 'UTC' }).replace('.', '');
  const monthLong = (m) => new Date(Date.UTC(2027, m, 15, 12)).toLocaleDateString(locale(), { month: 'long', timeZone: 'UTC' });
  const starts = $derived(months.map((g) => yearPos(`${g.key}-01`, year) ?? 0));
  const maxN = $derived(Math.max(1, ...months.map((g) => g.rows.length)));
  const inYear = $derived(bars.items.length);
  const LANE = 14;
  const dayLabel = (r) => `${r.name} · ${Number(r.date.slice(8, 10))}.${Number(r.date.slice(5, 7))}.`;
</script>

<div class="ay" data-atlas-year>
  <div class="ay-head">
    <div>
      <h2 class="ay-h">{t('The year {year}', { year })}</h2>
      <small data-atlas-year-sum>{tn(inYear, '{n} race in {year}', '{n} races in {year}', { year })}{rows.length < total ? ` · ${t('Filter of the list on')}` : ''}</small>
    </div>
    {#if years.length > 1}<Seg chips label={t('Year|race')} value={year} options={years.map((y) => ({ key: y, name: y }))} onchange={(k) => (pick = k)} />{/if}
  </div>

  {#if wide}
    <div class="ay-chart" data-atlas-year-chart role="group" aria-label={t('The year {year}', { year })}>
      <div class="ay-axis" aria-hidden={false}>
        {#each months as g, i (g.key)}
          <button type="button" class="ay-mn" style:left={`${starts[i]}%`} onclick={() => onmonth(g.key)} data-atlas-year-month={g.key} aria-label={t('{month}: show the races in the list', { month: monthLong(g.m) })}>{monthName(g.m)}</button>
        {/each}
      </div>
      <div class="ay-grid" style:height={`${bars.lanes * LANE + 8}px`}>
        {#each starts as x, i (i)}<span class="ay-line" style:left={`${x}%`} aria-hidden="true"></span>{/each}
        {#each bars.items as b (b.key)}
          <button type="button" class="ay-bar {b.kind}" class:clash={b.clash} style:left={`${b.a}%`} style:width={`${b.b - b.a}%`} style:top={`${b.lane * LANE + 4}px`} title={dayLabel(b.row)} aria-label={dayLabel(b.row)} onclick={() => onopen(b.row)} data-atlas-year-bar={b.key}></button>
        {/each}
      </div>
    </div>
  {:else}
    <ul class="ay-months" data-atlas-year-months>
      {#each months as g (g.key)}
        <li>
          <button type="button" class="ay-m" onclick={() => onmonth(g.key)} data-atlas-year-month={g.key} aria-label={t('{month}: show the races in the list', { month: monthLong(g.m) })}>
            <span class="ay-mh"><b>{monthLong(g.m)}</b><i>{tn(g.rows.length, '{n} race|year', '{n} races|year')}</i></span>
            <span class="ay-mbar" aria-hidden="true"><i style:width={`${g.rows.length ? Math.max(4, Math.round((g.rows.length / maxN) * 100)) : 0}%`}></i></span>
            {#if g.own.length}<span class="ay-own">{g.own.slice(0, 3).map((r) => r.name).join(' · ')}{g.own.length > 3 ? ` · +${g.own.length - 3}` : ''}</span>{/if}
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </li>
      {/each}
    </ul>
  {/if}

  {#if bars.undated.length}
    <button type="button" class="ay-un" onclick={() => onmonth('-')} data-atlas-year-undated>{tn(bars.undated.length, '{n} race without a day', '{n} races without a day')}<ChevronRight size={16} aria-hidden="true" /></button>
  {/if}

  <ul class="ay-leg" aria-label={t('Legend')}>
    <li><i class="ay-sw reg"></i>{t('Registered|race')}</li>
    <li><i class="ay-sw fav"></i>{t('Favourite')}</li>
    <li><i class="ay-sw other"></i>{t('Other races')}</li>
    <li><i class="ay-sw clash"></i>{t('Overlap|race')}</li>
  </ul>
  <p class="ay-note">{wide ? t('A tap on a bar opens the race, a tap on a month shows it in the list.') : t('A tap on a month shows its races in the list.')} <button type="button" class="ay-link" onclick={onlist} data-atlas-year-tolist>{t('Change filters')}</button></p>
</div>

<style>
  .ay {
    display: grid;
    gap: 12px;
    min-width: 0;
  }
  .ay-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    flex-wrap: wrap;
    gap: 8px 14px;
  }
  .ay-h {
    margin: 0;
    font: 700 var(--fs-section) / 1.2 var(--font-body);
  }
  .ay small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ay-chart {
    padding: 10px 12px 12px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    overflow: hidden;
  }
  .ay-axis {
    position: relative;
    height: 28px;
  }
  .ay-mn {
    all: unset;
    position: absolute;
    top: 0;
    box-sizing: border-box;
    min-height: 28px;
    padding: 4px 6px;
    color: var(--ink-3);
    font-size: var(--fs-small);
    font-weight: 700;
    letter-spacing: 0.04em;
    cursor: pointer;
  }
  .ay-mn:hover,
  .ay-mn:focus-visible {
    color: var(--ink);
    outline: none;
    text-decoration: underline;
  }
  .ay-grid {
    position: relative;
    border-top: 1px solid var(--line);
  }
  .ay-line {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 1px;
    background: var(--line);
  }
  .ay-bar {
    all: unset;
    position: absolute;
    box-sizing: border-box;
    height: 9px;
    min-width: 5px;
    border-radius: var(--r-ctl);
    cursor: pointer;
  }
  .ay-bar::after {
    content: '';
    position: absolute;
    inset: -8px -2px;
  }
  .ay-bar.other,
  .ay-sw.other {
    background: color-mix(in srgb, var(--ink-3) 45%, var(--paper));
  }
  .ay-bar.fav,
  .ay-sw.fav {
    background: color-mix(in srgb, var(--accent) 60%, var(--paper));
  }
  .ay-bar.reg,
  .ay-sw.reg {
    background: var(--accent);
  }
  .ay-bar.clash,
  .ay-sw.clash {
    background: repeating-linear-gradient(135deg, var(--bad) 0 3px, color-mix(in srgb, var(--bad) 45%, var(--paper)) 3px 6px);
  }
  .ay-bar:hover,
  .ay-bar:focus-visible {
    outline: 2px solid var(--ink);
    outline-offset: 1px;
    z-index: 2;
  }
  .ay-months {
    display: grid;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .ay-m {
    all: unset;
    box-sizing: border-box;
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 4px 8px;
    align-items: center;
    width: 100%;
    min-height: var(--row);
    padding: 10px 12px;
    border: 1px solid var(--card-line);
    border-radius: var(--radius-card);
    background: var(--paper);
    cursor: pointer;
  }
  .ay-m:focus-visible,
  .ay-un:focus-visible,
  .ay-link:focus-visible {
    outline: var(--focus-ring);
    outline-offset: 2px;
  }
  .ay-mh {
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  .ay-mh i {
    color: var(--ink-3);
    font-size: var(--fs-small);
    font-style: normal;
  }
  .ay-mbar {
    grid-column: 1;
    height: 6px;
    border-radius: var(--r-ctl);
    background: var(--line);
  }
  .ay-mbar i {
    display: block;
    height: 100%;
    border-radius: var(--r-ctl);
    background: var(--accent);
  }
  .ay-own {
    grid-column: 1;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .ay-m :global(svg) {
    grid-column: 2;
    grid-row: 1 / span 3;
    color: var(--ink-3);
  }
  .ay-un {
    all: unset;
    box-sizing: border-box;
    display: flex;
    justify-content: space-between;
    align-items: center;
    min-height: var(--tap);
    padding: 0 12px;
    border: 1px dashed var(--line-strong);
    border-radius: var(--radius-card);
    color: var(--ink-2);
    cursor: pointer;
  }
  .ay-leg {
    display: flex;
    flex-wrap: wrap;
    gap: 6px 16px;
    margin: 0;
    padding: 0;
    list-style: none;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .ay-leg li {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .ay-sw {
    display: inline-block;
    width: 22px;
    height: 9px;
    border-radius: var(--r-ctl);
  }
  .ay-note {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ay-link {
    all: unset;
    color: var(--accent);
    font-weight: 600;
    text-decoration: underline;
    cursor: pointer;
  }
</style>
