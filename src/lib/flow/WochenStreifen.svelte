<script>
  /**
   * «Die letzten 12 Wochen» (Noah «4a» 13.12.2026, Paket 2b, Skizze 1): the hours of the last twelve weeks as bars; the shown week is dark, your usual range lies
   * behind them as a pale strip, a tap on a bar shows that week. Only a look back, nothing is rated. The numbers come from weekTrend() (weekreview.js),
   * the usual range from weekBands() (weekband.js, from 8 weeks of history, else no strip).
   */
  import { t, num } from '../i18n.svelte.js';
  import { dauerSek } from '../dauer.js';
  import { isoWeek } from '../training.js';

  /** weeks: weekTrend(); band: weekBands().hours or null ({ q1, q3 } in seconds); onpick(monday) shows that week */
  let { weeks = [], band = null, onpick = null } = $props();
  const top = $derived(Math.max(3600, ...weeks.map((w) => w.secs), band?.q3 ?? 0));
  const pct = (secs) => `${Math.max(3, Math.round((secs / top) * 100))}%`;
  const label = (w) => `${t('Wk {n}', { n: isoWeek(w.monday) })}: ${w.secs ? dauerSek(w.secs) : t('nothing recorded|spur')}`;
  const shown = $derived(weeks.find((w) => w.shown));
</script>

<section class="card wcard wstr" data-wr="trend" data-wr-trend aria-labelledby="wr-trend">
  <h2 id="wr-trend">{t('The last 12 weeks')}</h2>
  <ol class="bars">
    {#each weeks as w, i (w.monday)}
      <li class:shown={w.shown} class:fut={w.future} style="--i:{i}">
        <button type="button" class="b" data-trend-week={w.monday} aria-pressed={w.shown} aria-label={label(w)} disabled={w.future} onclick={() => onpick?.(w.monday)}>
          <span class="val num" class:own={w.shown} aria-hidden="true">{w.secs ? dauerSek(w.secs) : ''}</span>
          <span class="plot" aria-hidden="true">
            {#if band}<i class="band" data-trend-band style="bottom:{Math.round((band.q1 / top) * 100)}%;height:{Math.max(4, Math.round(((band.q3 - band.q1) / top) * 100))}%"></i>{/if}
            <i class="bar" style="height:{w.secs ? pct(w.secs) : '2px'}"></i>
          </span>
          <span class="kw num" aria-hidden="true">{isoWeek(w.monday)}</span>
        </button>
      </li>
    {/each}
  </ol>
  <p class="cap">
    {t('Hours per week, the week of the shown date in dark. Tap a bar to show that week.|trend')}
    {#if band}{t('The pale strip is your usual range (middle half of your last weeks).|trend')}{/if}
    {#if shown?.running}{t('The running week counts up to today.|trend')}{/if}
  </p>
</section>

<style>
  .wstr {
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    min-width: 0;
    margin: 0;
    padding: var(--sp-4);
  }
  .bars {
    display: grid;
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: var(--sp-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .b {
    display: flex;
    flex-direction: column;
    gap: 2px;
    inline-size: 100%;
    min-block-size: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink-2);
    font: inherit;
    cursor: pointer;
  }
  .b:disabled {
    cursor: default;
  }
  /* on a narrow card only the shown week names its hours; from about 36 px a bar on, every bar does */
  .val {
    min-block-size: 1.2em;
    color: var(--ink-2);
    font-size: var(--fs-tiny);
    text-align: center;
    white-space: nowrap;
    visibility: hidden;
  }
  .val.own {
    color: var(--ink);
    font-weight: 700;
    visibility: visible;
  }
  @container (min-width: 520px) {
    .val {
      visibility: visible;
    }
  }
  .plot {
    position: relative;
    display: block;
    block-size: 5rem;
    border-radius: var(--r-1);
    overflow: hidden;
  }
  .band,
  .bar {
    position: absolute;
    display: block;
    inset-inline: 0;
  }
  .band {
    background: color-mix(in srgb, var(--ink-2) 14%, transparent);
  }
  .bar {
    bottom: 0;
    border-radius: var(--r-1) var(--r-1) 0 0;
    background: color-mix(in srgb, var(--accent) 38%, var(--accent-soft));
  }
  .shown .bar {
    background: var(--accent);
  }
  .b:hover .bar,
  .b:focus-visible .bar {
    background: color-mix(in srgb, var(--accent) 70%, var(--accent-soft));
  }
  .kw {
    font-size: var(--fs-tiny);
    text-align: center;
  }
  .shown .kw {
    color: var(--ink);
    font-weight: 700;
  }
  .fut {
    opacity: 0.45;
  }
  .cap {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  @media (prefers-reduced-motion: no-preference) {
    .bar {
      transform-origin: bottom;
      animation: grow 420ms ease-out both;
      animation-delay: calc(var(--i, 0) * 30ms);
    }
  }
  @keyframes grow {
    from {
      transform: scaleY(0);
    }
    to {
      transform: scaleY(1);
    }
  }
</style>
