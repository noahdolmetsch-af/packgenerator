<script>
  /**
   * «Mein Mix» (Noah 13.12.2026 «1-5a», Frage 2a): in «Woche planen» the week's hours by kind of sport in one bar, and a quiet sentence
   * where one of the person's two limits is passed (the bike at most n %, strength at least n %). The app only says it; it changes nothing.
   * Since «alle lösen» (Noah 02.01.2027, `docs/decisions/woche-planen-funde.md`) it is ONE quiet line that opens on a tap, so the days stay first: «Velo 41 % (Grenze 40 %) · Kraft 5 % (mindestens 15 %)».
   * `sum`: the minutes by group ({ total, mins }, training/mix.js sumGroups); `mix`: the limits (mixOf); `onset(next | null)`: save the limits (null = start values).
   */
  import { Minus, Plus } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { GROUPS, sharesOf, mixChecks, stepMix, MIX_START, BIKE_RANGE, KRAFT_RANGE } from '../training/mix.js';
  import KlappZeile from '../ui/KlappZeile.svelte';

  let { sum, mix, onset } = $props();
  const NAMES = { bike: 'Bike|mix', kraft: 'Strength|mix', game: 'Games|mix', run: 'Running|mix', calm: 'Calm|mix', other: 'Other|mix' };
  const shares = $derived(sharesOf(sum));
  const checks = $derived(mixChecks(sum, mix));
  const shown = $derived(GROUPS.filter((g) => sum.mins[g] > 0));
  const set = (key, dir) => onset(stepMix(mix, key, dir));
</script>

{#if sum.total > 0}
  <details class="card mix" aria-label={t('My mix')} data-plan-mix>
    <KlappZeile data-mix-line class={checks.length ? 'warn' : ''}>{t('Bike {bike} % (limit {limitBike} %) · Strength {kraft} % (at least {limitKraft} %)', { bike: shares.bike, limitBike: mix.bikeMax, kraft: shares.kraft, limitKraft: mix.kraftMin })}</KlappZeile>
    <div class="bar" role="img" aria-label={shown.map((g) => `${t(NAMES[g])} ${shares[g]} %`).join(', ')}>
      {#each shown as g (g)}<i class="g-{g}" style:width="{(sum.mins[g] / sum.total) * 100}%"></i>{/each}
    </div>
    <ul class="legend">
      {#each shown as g (g)}<li data-mix-group={g}><i class="dot g-{g}" aria-hidden="true"></i>{t(NAMES[g])} {shares[g]} %</li>{/each}
    </ul>
    {#each checks as c (c.key)}
      <p class="note" data-mix-warn={c.key}>
        {#if c.key === 'bike'}{t('Bike is {pct} % of this week, your limit is {limit} %. Shorten or swap a ride if you like. The app changes nothing by itself.', { pct: c.pct, limit: c.limit })}
        {:else}{t('Strength is {pct} % of this week, you wanted at least {limit} %. One strength unit would help.', { pct: c.pct, limit: c.limit })}{/if}
      </p>
    {/each}
    <details class="lims" data-mix-limits>
      <KlappZeile>{t('My limits: bike at most {bike} %, strength at least {kraft} %', { bike: mix.bikeMax, kraft: mix.kraftMin })}</KlappZeile>
      <div class="lim">
        <div class="row" data-mix-row="bikeMax">
          <span>{t('Bike at most')}</span>
          <button type="button" class="ib" aria-label={t('Less|mix')} disabled={mix.bikeMax <= BIKE_RANGE.min} onclick={() => set('bikeMax', -1)}><Minus size={20} aria-hidden="true" /></button>
          <b data-mix-val="bikeMax">{mix.bikeMax} %</b>
          <button type="button" class="ib" aria-label={t('More|mix')} disabled={mix.bikeMax >= BIKE_RANGE.max} onclick={() => set('bikeMax', 1)}><Plus size={20} aria-hidden="true" /></button>
        </div>
        <div class="row" data-mix-row="kraftMin">
          <span>{t('Strength at least')}</span>
          <button type="button" class="ib" aria-label={t('Less|mix')} disabled={mix.kraftMin <= KRAFT_RANGE.min} onclick={() => set('kraftMin', -1)}><Minus size={20} aria-hidden="true" /></button>
          <b data-mix-val="kraftMin">{mix.kraftMin} %</b>
          <button type="button" class="ib" aria-label={t('More|mix')} disabled={mix.kraftMin >= KRAFT_RANGE.max} onclick={() => set('kraftMin', 1)}><Plus size={20} aria-hidden="true" /></button>
        </div>
        {#if mix.own}<button type="button" class="tx" data-mix-reset onclick={() => onset(null)}>{t('Back to {bike} % and {kraft} %', { bike: MIX_START.bikeMax, kraft: MIX_START.kraftMin })}</button>{/if}
      </div>
    </details>
  </details>
{/if}

<style>
  .mix {
    padding: 6px 20px;
    margin: 0 0 12px;
  }
  .mix[open] {
    padding-bottom: 16px;
  }
  .mix :global(summary.warn) {
    color: var(--warn);
  }
  .mix :global(summary + *) {
    margin-top: 6px;
  }
  .bar {
    display: flex;
    height: 12px;
    overflow: hidden;
    border-radius: var(--r-pill);
    background: var(--paper-2);
  }
  .bar i {
    display: block;
    height: 100%;
  }
  .g-bike { background: var(--z2); }
  .g-kraft { background: var(--z4); }
  .g-game { background: var(--z5); }
  .g-run { background: var(--z3); }
  .g-calm { background: var(--z1); }
  .g-other { background: var(--ink-3); }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 14px;
    margin: 8px 0 0;
    padding: 0;
    list-style: none;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .dot {
    display: inline-block;
    width: 10px;
    height: 10px;
    margin-inline-end: 5px;
    border-radius: var(--r-pill);
  }
  .note {
    margin: 10px 0 0;
    padding: 6px 10px;
    border-radius: var(--r-2);
    background: var(--warn-soft);
    color: var(--warn);
    font-size: var(--fs-small);
  }
  .lims {
    margin-top: 8px;
  }
  .lim {
    padding: 4px 0 2px;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: var(--row);
  }
  .row span {
    flex: 1;
  }
  .row b {
    min-width: 3.2em;
    text-align: center;
  }
  .ib {
    display: inline-grid;
    place-items: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    border: 1px solid var(--line);
    border-radius: var(--r-2);
    background: var(--paper);
    color: var(--ink);
    cursor: pointer;
  }
  .ib:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .tx {
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: inherit;
    font-size: var(--fs-small);
    text-decoration: underline;
    cursor: pointer;
  }
</style>
