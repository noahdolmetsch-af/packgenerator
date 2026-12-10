<script>
  /**
   * The ONE table of the heart rate zones Z1–Z5 of an activity (Noah 08.12.2026 «A»): per zone the bounds, a bar, the minutes and the percent; zone 2 «Grundlage» is
   * marked (it is the zone that counts most), and one line sums up «Easy (Z1–Z2) · Tempo (Z3) · Hard (Z4–Z5)» (always 100 %). The numbers come from
   * flow/pulszahlen.js. One drawing for the page of a Strava activity (pages/flow/TrainingAct.svelte) and of a workout of the watch (pages/flow/TrainingWatch.svelte).
   * secs: seconds per zone (training.js zoneSecs); bounds: the four zone bounds. With `onpick` a row is a button: a tap colours that zone's stretches in the
   * pulse chart (Noah 08.12.2026 «3a»); `active`: the zone (1–5) chosen now, a second tap on it clears the choice.
   */
  import { ZONE_NAMES, zoneRange } from '../../training.js';
  import { pulsZahlen } from '../../flow/pulszahlen.js';
  import { partsLine } from '../../flow/pulszahlentext.js';
  import { t } from '../../i18n.svelte.js';

  let { secs = null, bounds = [], active = null, onpick = null } = $props();
  const most = $derived(secs ? Math.max(...secs) : 0);
  const z = $derived(pulsZahlen(secs));
  const rangeText = (i) => {
    const r = zoneRange(i, bounds);
    return r.from == null ? t('under {n} beats', { n: r.to + 1 }) : r.to == null ? t('from {n} beats', { n: r.from }) : t('{a}–{b} beats', { a: r.from, b: r.to });
  };
</script>

{#if secs}
  <ul>
    {#each secs as s, i (i)}
      <li data-zone={i + 1} class:on={active === i + 1} class:key={i === 1}>
        {#if onpick}<button type="button" class="pick" aria-pressed={active === i + 1} aria-label={t('Show zone {z} in the chart', { z: i + 1 })} data-explain="off" data-zone-pick onclick={() => onpick(active === i + 1 ? null : i + 1)}></button>{/if}
        <span class="zn"><b>Z{i + 1} {t(ZONE_NAMES[i])}</b><small class="num">{rangeText(i)}</small></span>
        <span class="bar"><i class="z{i + 1}" style:width="{most ? (s / most) * 100 : 0}%"></i></span>
        <span class="mn num"><b>{t('{n} min', { n: z?.min[i] ?? Math.round(s / 60) })}</b><small data-zone-pct>{z?.pct[i] ?? 0} %</small></span>
      </li>
    {/each}
  </ul>
  {#if z}<p class="hint num" data-zone-parts>{partsLine(z, t)}</p>{/if}
{/if}

<style>
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    position: relative;
    display: grid;
    grid-template-columns: minmax(110px, 150px) minmax(0, 1fr) 72px;
    align-items: center;
    gap: 12px;
    padding: 6px 0;
  }
  .pick {
    position: absolute;
    inset: 0;
    z-index: 1;
    border: 0;
    border-radius: var(--r-1);
    background: transparent;
    cursor: pointer;
  }
  .pick:focus-visible {
    outline: 2px solid var(--accent);
  }
  li.on {
    margin-inline: -8px;
    padding-inline: 8px;
    background: var(--paper-2);
    border-radius: var(--r-1);
  }
  .zn {
    display: flex;
    flex-direction: column;
  }
  .zn b {
    font-weight: 500;
  }
  .zn small,
  .hint {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .hint {
    margin: 10px 0 0;
  }
  .bar {
    height: 10px;
    border-radius: var(--r-pill);
    background: var(--paper-2);
    overflow: hidden;
  }
  .bar i {
    display: block;
    height: 100%;
    border-radius: var(--r-pill);
  }
  .z1 {
    background: var(--z1);
  }
  .z2 {
    background: var(--z2);
  }
  .z3 {
    background: var(--z3);
  }
  .z4 {
    background: var(--z4);
  }
  .z5 {
    background: var(--z5);
  }
  .mn {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    text-align: right;
  }
  .mn b {
    font-weight: 700;
  }
  .mn small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  /* zone 2 «Grundlage» is the one that counts most: a calm accent bar at the left edge, no colour change of the numbers */
  li.key::before {
    content: '';
    position: absolute;
    inset: 4px auto 4px -10px;
    width: 3px;
    border-radius: var(--r-pill);
    background: var(--accent);
  }
</style>
