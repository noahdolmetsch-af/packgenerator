<script>
  /**
   * «Velos: km und Verschleiss» (Noah 27.10.2026, idea «Velo-km plus Verschleiss»), in Analyse under
   * «Muster und Rekorde»: the km of every bike in the period and per week (12 weeks, only counted rides of
   * the km book), and per bike its three most worn parts with «X km left» and the month it is due (the
   * same rules as Velos › Pflege › Verschleiss). Only to look at. days: the period; today.
   */
  import { ChevronRight, Bike } from '@lucide/svelte';
  import Empty from '../../lib/ui/Empty.svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../../lib/db.js';
  import { withVisits } from '../../lib/workshop.js';
  import { wearRows, dueShown } from '../../lib/wear.js';
  import { bikesHash } from '../../lib/bikes.js';
  import { velosHref } from '../../lib/analyse/jump.js';
  import { bikeWeeks, bikeTotals } from '../../lib/analyse/bikes.js';
  import { SERIES_COLORS } from '../../lib/analyse/diagram.js';
  import { t, num, locale } from '../../lib/i18n.svelte.js';
  import { niceScale, tickText } from '../../lib/charts/axis.js';
  import GridLines from '../../lib/charts/GridLines.svelte';
  import YTicks from '../../lib/charts/YTicks.svelte';

  let { days = [], today, only = null, onlonger = null } = $props();

  const bikesQ = liveQuery(() => db.bikes.toArray());
  const visitsQ = liveQuery(() => db.visits.toArray());
  const entriesQ = liveQuery(() => db.kmBook.toArray());
  const allBikes = $derived(($bikesQ ?? []).filter((b) => b && !b.archived));
  // «only»: one bike (a link from its km on Velos); an unknown or archived one shows all bikes
  const one = $derived(only ? allBikes.find((b) => b.id === only) ?? null : null);
  const bikes = $derived(one ? [one] : allBikes);
  const entries = $derived($entriesQ ?? []);
  // «only» a bike with its own km but nothing counted in the km book: say where the number comes from, not just «nothing»
  const bookEmpty = $derived(one != null && !entries.some((e) => e.bikeId === one.id && e.state === 'counted' && e.kind === 'ride'));
  const WEEKS = 12;
  const totals = $derived(bikeTotals(entries, bikes, days));
  const top = $derived(Math.max(1, ...totals.map((x) => x.km)));
  const sum = $derived(totals.reduce((a, x) => a + x.km, 0));
  // bikes without a counted ride in the period: named, so they are not «missing» (they still have wear below)
  const idle = $derived(bikes.filter((b) => !totals.some((x) => x.bike.id === b.id)).map((b) => b.name));
  const shownIds = $derived(totals.slice(0, SERIES_COLORS.length).map((x) => x.bike.id));
  const weeks = $derived(bikeWeeks(entries, shownIds, today, WEEKS));
  const sc = $derived(niceScale(weeks.flatMap((w) => shownIds.map((id) => w.km[id] ?? 0)), { zero: true }));
  let pickedWeek = $state(null); // the index of a tapped week; the newest week when none is tapped
  const pw = $derived(pickedWeek ?? weeks.length - 1);
  const wear = $derived(
    bikes
      .map((b) => {
        const view = withVisits(b, $visitsQ ?? []);
        const rows = wearRows(view, { entries: entries.filter((e) => e.bikeId === b.id), today }).filter((r) => r.state !== 'unknown');
        return { bike: b, rows: rows.slice(0, 3) };
      })
      .filter((x) => x.rows.length),
  );
  const W = 600;
  const H = 180;
  const PAD = 8;
  const x = (i) => PAD + (i / (WEEKS - 1)) * (W - 2 * PAD);
  const y = (km) => H - PAD - ((km - sc.lo) / (sc.hi - sc.lo || 1)) * (H - 2 * PAD);
  function tap(e) {
    const r = e.currentTarget.getBoundingClientRect();
    const fx = ((e.clientX - r.left) / r.width) * W;
    pickedWeek = Math.max(0, Math.min(WEEKS - 1, Math.round(((fx - PAD) / (W - 2 * PAD)) * (WEEKS - 1))));
  }
  const dfmt = (d, o) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', ...o });
  const STATE = { due: 'due now|bikesan', soon: 'soon|bikesan', ok: 'fine|bikesan' };
</script>

{#if bikes.length}
  <section class="card vk" aria-labelledby="vk-h" data-bike-km>
    <div class="ch"><h2 id="vk-h">{t('Bikes: km and wear|bikesan')}</h2><small>{t('km book · counted rides|bikesan')}</small></div>
    {#if one}
      <p class="only" data-bike-only>{t('Only {bike}', { bike: one.name })} <a href={velosHref()} data-bike-all>{t('All bikes|analyse')}</a></p>
    {/if}
    {#if totals.length}
      <ul class="tot">
        {#each totals as r, i (r.bike.id)}
          <li data-bike-total={r.bike.id}>
            <span class="nm"><i class="dot" style="background:{SERIES_COLORS[i % SERIES_COLORS.length]}"></i>{r.bike.name}</span>
            <span class="bar"><i style="width:{(r.km / top) * 100}%; background:{SERIES_COLORS[i % SERIES_COLORS.length]}"></i></span>
            <b class="num">{num(r.km)} km</b>
          </li>
        {/each}
      </ul>
      <p class="hint" data-bike-sum>{t('Together {km} km in {n} days. Only rides given to a bike. Strava in the overview counts all.|bikesan', { km: num(sum), n: days.length })}{#if idle.length && !one}&nbsp;{t('No counted ride in this period: {names}.|bikesan', { names: idle.join(', ') })}{/if}</p>
      <p class="pv" data-bike-week aria-live="polite">
        <b>{t('Week of {day}|bikesan', { day: dfmt(weeks[pw].key, { day: 'numeric', month: 'short' }) })}</b>
        {#each shownIds as id, i (id)}<span><i class="dot" style="background:{SERIES_COLORS[i]}"></i>{totals[i].bike.name}&nbsp;<b class="num">{num(weeks[pw].km[id] ?? 0)} km</b></span>{/each}
      </p>
      <div class="plot">
        <YTicks ticks={sc.ticks} {y} h={H} text={(v) => tickText(v, sc.step, num)} unit="km" width={56} />
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
        <svg viewBox="0 0 {W} {H}" preserveAspectRatio="none" role="img" aria-label={t('km per week per bike|bikesan')} onclick={tap}>
          <GridLines ticks={sc.ticks} {y} x1={0} x2={W} />
          <line class="cur" x1={x(pw)} x2={x(pw)} y1={PAD} y2={H - PAD} vector-effect="non-scaling-stroke" />
          {#each shownIds as id, i (id)}
            <path class="ln" style="stroke:{SERIES_COLORS[i]}" d={weeks.map((w, j) => `${j ? 'L' : 'M'}${x(j).toFixed(1)} ${y(w.km[id] ?? 0).toFixed(1)}`).join('')} data-bike-line={id} vector-effect="non-scaling-stroke" />
          {/each}
        </svg>
        {#each shownIds as id, i (id)}{#each weeks as w, j (w.key)}<i class="pt" class:on={j === pw} style="left:calc(62px + (100% - 62px) * {x(j) / W}); top:{(y(w.km[id] ?? 0) / H) * 100}%; background:{SERIES_COLORS[i]}"></i>{/each}{/each}
      </div>
      <div class="xl" aria-hidden="true" style="margin-left:62px"><span>{dfmt(weeks[0].key, { day: 'numeric', month: 'short' })}</span><span>{dfmt(weeks.at(-1).key, { day: 'numeric', month: 'short' })}</span></div>
      <p class="hint">{t('km per week, the last {n} weeks, whatever period you chose|bikesan', { n: WEEKS })}. {t('Tap a week for its exact km.|bikesan')}</p>
      <div class="srw">{#each weeks as w, j (w.key)}<button type="button" onclick={() => (pickedWeek = j)}>{dfmt(w.key, { day: 'numeric', month: 'short' })}</button>{/each}</div>
    {:else}
      {#if bookEmpty && one?.km != null}
        <p class="hint" data-bike-empty="book">{t('The km book has no counted rides of {bike} yet. The {km} km come from the bike itself.', { bike: one.name, km: num(one.km) })}</p>
      {:else}
        <p class="hint" data-bike-empty="period">{t('No counted rides in this period.|bikesan')}</p>
        {#if onlonger}<button type="button" class="btn sm" onclick={onlonger} data-bike-longer>{t('Show the whole year')}</button>{/if}
      {/if}
    {/if}

    {#if wear.length}
      <h3>{t('Wear|page')}</h3>
      {#each wear as w (w.bike.id)}
        <div class="wb" data-bike-wear={w.bike.id}>
          <a class="wh" href={bikesHash({ tab: 'care', view: 'wear', bike: w.bike.id })}><b>{w.bike.name}</b><ChevronRight size={16} aria-hidden="true" /></a>
          <ul>
            {#each w.rows as r (r.key)}
              <li class={r.state} data-wear-part={r.key}>
                <span class="nm">{r.name}</span>
                <span class="bar"><i style="width:{Math.min(100, (r.frac ?? 0) * 100)}%"></i></span>
                <span class="lf">{r.left != null ? t('{km} km left|bikesan', { km: num(Math.max(0, r.left)) }) : t(STATE[r.state])}{#if dueShown(r.due, today) && r.state !== 'due'}&nbsp;· {dfmt(r.due, { month: 'short', year: 'numeric' })}{/if}</span>
              </li>
            {/each}
          </ul>
        </div>
      {/each}
    {/if}
  </section>
{:else}
  <Empty
    icon={Bike}
    title={t('No bike yet|analyse')}
    text={t('Here you see how many km each bike rides and which parts wear out soon. Add your bike first.|analyse')}
    action={{ label: t('Add a bike|analyse'), href: '#/bikes' }}
    action2={{ label: t('Connect Strava|analyse'), href: '#/bikes?tab=care&view=strava' }}
  />
{/if}

<style>
  .only {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
    margin: 0;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .only a {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    color: var(--accent);
  }
  .vk {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  }
  .ch {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px 8px;
  }
  .ch h2 {
    margin: 0;
    font-size: var(--fs-section); font-weight: 700;
  }
  .ch small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  h3 {
    margin: 6px 0 0;
    font-size: var(--fs-card);
  }
  .tot,
  .wb ul {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .tot li,
  .wb li {
    display: grid;
    grid-template-columns: minmax(90px, 30%) minmax(0, 1fr) auto;
    align-items: center;
    gap: 10px;
    font-size: var(--fs-small);
  }
  .nm {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .dot {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }
  .bar {
    height: 10px;
    border-radius: 999px;
    background: var(--paper-2);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    border-radius: 999px;
    background: var(--l1);
  }
  .wb li.soon .bar i {
    background: var(--pz4);
  }
  .wb li.due .bar i {
    background: var(--pz6);
  }
  .lf {
    color: var(--ink-2);
    white-space: nowrap;
  }
  .wb {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .wh {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--ink);
    text-decoration: none;
    font-size: var(--fs-small);
  }
  .plot {
    position: relative;
    display: flex;
    gap: 6px;
    min-width: 0;
  }
  svg {
    flex: 1;
    min-width: 0;
    width: 100%;
    height: 180px;
    cursor: crosshair;
  }
  .cur {
    stroke: var(--ink-3);
    stroke-dasharray: 3 3;
  }
  .pt {
    position: absolute;
    width: 7px;
    height: 7px;
    border: 1.5px solid var(--paper);
    border-radius: 50%;
    transform: translate(-50%, -50%);
    pointer-events: none;
  }
  .pt.on {
    width: 11px;
    height: 11px;
  }
  .pv {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 14px;
    margin: 0;
    font-size: var(--fs-small);
  }
  .pv span {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .srw {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .ln {
    fill: none;
    stroke-width: 2.5;
  }
  .xl {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    color: var(--ink-3);
    font-size: var(--fs-label);
  }
  .hint {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
</style>
