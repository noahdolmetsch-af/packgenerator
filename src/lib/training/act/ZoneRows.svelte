<script>
  /**
   * The time in the five heart rate zones as bars with the bounds and the share of the base (Z1–Z2) and the intense (Z4–Z5) zones. One drawing for the
   * page of a Strava activity (pages/flow/TrainingAct.svelte) and of a workout of the watch (pages/flow/TrainingWatch.svelte).
   * secs: seconds per zone (training.js zoneSecs); bounds: the four zone bounds.
   */
  import { shares, ZONE_NAMES, zoneRange } from '../../training.js';
  import { t } from '../../i18n.svelte.js';

  let { secs = null, bounds = [] } = $props();
  const most = $derived(secs ? Math.max(...secs) : 0);
  const sh = $derived(shares(secs));
  const rangeText = (i) => {
    const r = zoneRange(i, bounds);
    return r.from == null ? t('under {n} beats', { n: r.to + 1 }) : r.to == null ? t('from {n} beats', { n: r.from }) : t('{a}–{b} beats', { a: r.from, b: r.to });
  };
</script>

{#if secs}
  <ul>
    {#each secs as s, i (i)}
      <li data-zone={i + 1}>
        <span class="zn"><b>Z{i + 1} {t(ZONE_NAMES[i])}</b><small class="num">{rangeText(i)}</small></span>
        <span class="bar"><i class="z{i + 1}" style:width="{most ? (s / most) * 100 : 0}%"></i></span>
        <span class="mn num">{t('{n} min', { n: Math.round(s / 60) })}</span>
      </li>
    {/each}
  </ul>
  {#if sh}<p class="hint num">{t('Base (Z1–Z2) {a} % · intense (Z4–Z5) {b} %', { a: sh.base, b: sh.intense })}</p>{/if}
{/if}

<style>
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: grid;
    grid-template-columns: minmax(110px, 150px) minmax(0, 1fr) 64px;
    align-items: center;
    gap: 12px;
    padding: 6px 0;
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
    text-align: right;
    font-weight: 700;
  }
</style>
