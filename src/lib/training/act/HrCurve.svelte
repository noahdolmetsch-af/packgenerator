<script>
  /**
   * «Heart rate over time»: the pulse over the minutes of one activity, the zone bounds as dashed lines. One drawing for the page of a Strava
   * activity (pages/flow/TrainingAct.svelte) and of a workout of the watch (pages/flow/TrainingWatch.svelte, Noah 01.12.2026
   * «puls über die zeit (verlauf)»), so both look the same. curve: [[minute, bpm], …]; bounds: the four zone bounds; avg and max: for the spoken label.
   */
  import Sec from '../../flow/kit/Sec.svelte';
  import { t } from '../../i18n.svelte.js';

  let { curve = [], bounds = [], avg = null, max = null } = $props();

  const W = 600;
  const H = 150;
  const chart = $derived.by(() => {
    const c = curve ?? [];
    if (c.length < 2) return null;
    const maxT = c.at(-1)[0] || 1;
    const lo = Math.min(...c.map((p) => p[1]), bounds[0]) - 5;
    const hi = Math.max(...c.map((p) => p[1]), bounds[3]) + 5;
    const y = (b) => Math.round((H - ((b - lo) / (hi - lo)) * H) * 10) / 10;
    return { d: c.map((p, i) => `${i ? 'L' : 'M'}${Math.round((p[0] / maxT) * W * 10) / 10},${y(p[1])}`).join(' '), lines: bounds.map((b) => ({ b, y: y(b) })), mins: Math.round(maxT) };
  });
</script>

{#if chart}
  <Sec id="curve-h" title={t('Heart rate over time')} sub={t('Lines = zone bounds')}>
    <div class="card curve" data-section="curve">
      <svg viewBox="0 0 {W} {H}" preserveAspectRatio="none" role="img" aria-label={t('Heart rate over {n} minutes, Ø {a}, max {b}', { n: chart.mins, a: avg ?? '–', b: max ?? '–' })}>
        {#each chart.lines as l (l.b)}<line x1="0" x2={W} y1={l.y} y2={l.y} class="zl" />{/each}
        <path d={chart.d} class="ln" />
      </svg>
      <p class="ax num"><span>0</span><span>{t('{n} min', { n: chart.mins })}</span></p>
    </div>
  </Sec>
{/if}

<style>
  .curve {
    padding: 14px 20px;
  }
  svg {
    display: block;
    width: 100%;
    height: 150px;
  }
  .zl {
    stroke: var(--line);
    stroke-dasharray: 4 4;
    vector-effect: non-scaling-stroke;
  }
  .ln {
    fill: none;
    stroke: var(--z5);
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
  }
  .ax {
    display: flex;
    justify-content: space-between;
    margin: 4px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
