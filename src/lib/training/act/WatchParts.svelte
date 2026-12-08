<script>
  /**
   * «Alle Fitbit-Daten» (Noah 07.12.2026 «2a» «3a»): the parts of one workout of the Fitbit watch that the watch itself counted:
   * the minutes in ITS four pulse zones (with the zone ranges of that day when the watch sent them), the splits (per km) and the laps.
   * Nothing here is rated; a part the watch did not send is not shown. w: the workout (flow/uhrkurve.js workoutOf); bounds: the day's hrBounds or null.
   */
  import Sec from '../../flow/kit/Sec.svelte';
  import { mss } from './analysen.js';
  import { t, num } from '../../i18n.svelte.js';

  let { w = null, bounds = null } = $props();
  const FIRST = 10;
  const ZONES = [
    ['light', 'Light|watchzone'],
    ['mod', 'Moderate|watchzone'],
    ['vig', 'Vigorous|watchzone'],
    ['peak', 'Peak|watchzone'],
  ];
  const zm = $derived(w?.zoneMin && ZONES.some(([k]) => Number.isFinite(w.zoneMin[k])) ? w.zoneMin : null);
  const most = $derived(zm ? Math.max(...ZONES.map(([k]) => zm[k] ?? 0)) : 0);
  const range = (k) => (bounds?.[k] ? t('{a}–{b} beats', { a: bounds[k][0], b: bounds[k][1] }) : '');
  const mins = (x) => (x < 1 && x > 0 ? t('under 1 min') : t('{n} min', { n: num(Math.round(x)) }));
  const splits = $derived(Array.isArray(w?.splits) ? w.splits : []);
  const laps = $derived(Array.isArray(w?.laps) ? w.laps : []);
  let allSplits = $state(false);
  let allLaps = $state(false);
  const shown = (list, all) => (all ? list : list.slice(0, FIRST));
  const kmh = (x) => (x.m > 0 && x.s > 0 ? num(Math.round((x.m / x.s) * 36) / 10) : '–');
  const hasHr = (list) => list.some((x) => x.hr > 0);
</script>

{#if zm}
  <Sec id="watchzones-h" title={t('Time in the zones of your watch')} sub={t('The watch counts four zones')}>
    <div class="card" data-section="watch-zones">
      <ul>
        {#each ZONES as [k, label] (k)}
          {#if Number.isFinite(zm[k])}
            <li data-watchzone={k}>
              <span class="zn"><b>{t(label)}</b>{#if range(k)}<small class="num">{range(k)}</small>{/if}</span>
              <span class="bar"><i class="w-{k}" style:width="{most ? (zm[k] / most) * 100 : 0}%"></i></span>
              <span class="mn num">{mins(zm[k])}</span>
            </li>
          {/if}
        {/each}
      </ul>
    </div>
  </Sec>
{/if}

{#each [['splits', splits, 'Splits per km', allSplits], ['laps', laps, 'Laps', allLaps]] as [key, list, title, all] (key)}
  {#if list.length > 1}
    <Sec id="watch{key}-h" title={t(title)} sub={t('{n} from your watch', { n: list.length })}>
      <div class="card" data-section="watch-{key}">
        <table class="atab" data-watch-table={key}>
          <thead>
            <tr>
              <th scope="col" class="nm">{key === 'splits' ? t('km|an') : t('Lap|an')}</th>
              <th scope="col">{t('Time|an')}</th>
              <th scope="col">{t('Ø km/h|an')}</th>
              {#if hasHr(list)}<th scope="col">{t('Ø HR|an')}</th>{/if}
            </tr>
          </thead>
          <tbody>
            {#each shown(list, all) as x, i (i)}
              <tr>
                <th scope="row" class="nm">{i + 1}</th>
                <td>{mss(x.s)}</td>
                <td><b>{kmh(x)}</b></td>
                {#if hasHr(list)}<td>{x.hr > 0 ? num(x.hr) : '–'}</td>{/if}
              </tr>
            {/each}
          </tbody>
        </table>
        {#if list.length > FIRST}
          <button type="button" class="btn sm more" aria-expanded={all} onclick={() => (key === 'splits' ? (allSplits = !allSplits) : (allLaps = !allLaps))} data-watch-all={key}>{all ? t('Show fewer') : t('Show all {n}', { n: list.length })}</button>
        {/if}
      </div>
    </Sec>
  {/if}
{/each}

<style>
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: var(--sp-2);
  }
  li {
    display: grid;
    grid-template-columns: minmax(0, 7.5em) minmax(0, 1fr) auto;
    gap: var(--sp-2);
    align-items: center;
  }
  .zn {
    display: grid;
    line-height: 1.25;
  }
  .zn small {
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .bar {
    display: block;
    height: 8px;
    border-radius: var(--r-1);
    background: var(--paper-2);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
  }
  .w-light { background: var(--z2); }
  .w-mod { background: var(--z3); }
  .w-vig { background: var(--z4); }
  .w-peak { background: var(--z5); }
  .mn {
    color: var(--ink-2);
    font-size: var(--fs-small);
    white-space: nowrap;
  }
  .atab {
    width: 100%;
    border-collapse: collapse;
    font-variant-numeric: tabular-nums;
    font-size: var(--fs-small);
  }
  th,
  td {
    padding: 9px 6px;
    text-align: right;
    border-bottom: 1px solid var(--line);
    white-space: nowrap;
  }
  thead th {
    color: var(--ink-3);
    font: 600 var(--fs-tiny) / 1.3 var(--font-body);
  }
  .nm {
    text-align: left;
    font-weight: 400;
  }
  thead .nm {
    font-weight: 600;
  }
  .more {
    margin-top: var(--sp-2);
  }
</style>
