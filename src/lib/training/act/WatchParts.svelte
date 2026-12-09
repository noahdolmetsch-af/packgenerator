<script>
  /**
   * «Alle Fitbit-Daten» (Noah 07.12.2026 «2a» «3a»): the parts of one workout of the Fitbit watch that the watch itself counted:
   * the splits (per km) and the laps. The block with the four zones of the watch is gone (Noah 08.12.2026 «A»): there is ONE zone table (ZoneRows) with the
   * zones of the app. Nothing here is rated; a part the watch did not send is not shown. w: the workout (flow/uhrkurve.js workoutOf).
   */
  import Sec from '../../flow/kit/Sec.svelte';
  import { mss } from './analysen.js';
  import { t, num } from '../../i18n.svelte.js';

  let { w = null } = $props();
  const FIRST = 10;
  const splits = $derived(Array.isArray(w?.splits) ? w.splits : []);
  const laps = $derived(Array.isArray(w?.laps) ? w.laps : []);
  let allSplits = $state(false);
  let allLaps = $state(false);
  const shown = (list, all) => (all ? list : list.slice(0, FIRST));
  const kmh = (x) => (x.m > 0 && x.s > 0 ? num(Math.round((x.m / x.s) * 36) / 10) : '–');
  const hasHr = (list) => list.some((x) => x.hr > 0);
</script>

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
