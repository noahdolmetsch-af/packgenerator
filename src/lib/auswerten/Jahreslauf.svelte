<script>
  /**
   * «Dein Jahr in Monaten» (Noah «alle Ideen 1-9» 29.12.2026, Idee 1 «Vor einem Jahr und Langzeit», `docs/decisions/langzeit.md`): the middle of each calendar
   * month over all your years (auswerten/normal.js seasonOf), twelve bars on one scale, the lowest and the highest month a shade darker. A sentence says it in words
   * (or «hardly any difference»). Only a look: a higher month is only a different month.
   */
  import { t, num, locale } from '../i18n.svelte.js';
  let { season = null, fmt = (v) => num(Math.round(v)), label = '' } = $props();
  const loc = $derived(locale());
  const name = (m, style) => new Intl.DateTimeFormat(loc, { month: style, timeZone: 'UTC' }).format(new Date(Date.UTC(2026, m - 1, 15)));
  const lo = $derived(season ? Math.min(...season.months.map((m) => m.median)) : 0);
  const hi = $derived(season ? Math.max(...season.months.map((m) => m.median)) : 0);
  const h = (v) => `${(24 + (hi > lo ? ((v - lo) / (hi - lo)) * 76 : 40)).toFixed(0)}%`;
  const val = (m) => fmt(season.months[m - 1].median);
</script>

{#if season}
  <div class="jl" data-jahreslauf>
    <ul class="bars" role="img" aria-label={`${label}: ${season.months.map((m) => `${name(m.month, 'long')} ${fmt(m.median)}`).join(', ')}`}>
      {#each season.months as m (m.month)}
        <li class:ex={!season.flat && (m.month === season.low || m.month === season.high)} title={`${name(m.month, 'long')}: ${fmt(m.median)}`}>
          <span class="bar" style="height:{h(m.median)}"></span>
          <small class="mo">{name(m.month, 'narrow')}</small>
        </li>
      {/each}
    </ul>
    <p class="det" data-jahreslauf-text>
      {season.flat
        ? t('Over {n} years hardly any difference between the months.', { n: num(season.years) })
        : t('Over {n} years lowest in {low} ({lv}), highest in {high} ({hv}).', { n: num(season.years), low: name(season.low, 'long'), lv: val(season.low), high: name(season.high, 'long'), hv: val(season.high) })}
    </p>
  </div>
{/if}

<style>
  .jl {
    margin-top: 4px;
  }
  .bars {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
    height: 64px;
  }
  .bars li {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: stretch;
    min-width: 0;
  }
  .bar {
    display: block;
    border-radius: var(--r-1) var(--r-1) 0 0;
    background: var(--accent-soft);
    min-height: 4px;
  }
  .ex .bar {
    background: color-mix(in srgb, var(--accent) 38%, var(--accent-soft));
  }
  .det {
    margin: 6px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .mo {
    margin-top: 2px;
    text-align: center;
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
</style>
