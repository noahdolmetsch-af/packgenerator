<script>
  /**
   * «Heart rate over time»: the pulse over the minutes of one activity, on a chart you can tap (Noah 08.12.2026 «1a und überall sonst in der App wo sinnvoll»).
   * One drawing for the page of a Strava activity (pages/flow/TrainingAct.svelte) and of a workout of the watch (pages/flow/TrainingWatch.svelte, Noah 01.12.2026
   * «puls über die zeit (verlauf)»), so both look the same; the chart itself is home/UhrPulsKurve.svelte (the same as on Heute), made bigger.
   * curve: [[minute, bpm], …]; bounds: the four zone bounds; avg and max: numbers; endMin: the minute the workout ended (the points after it are the recovery);
   * hl: a zone 1–5 whose stretches are coloured; compare: { curve, endMin, label } the last similar workout as a grey line, only when asked for (Noah 08.12.2026 «a»:
   * «ablenkend»): `canCompare` shows the small button «Compare with last time», `cmpOn` says whether the line is on, `ontoggle` switches it;
   * source: the one line that says where the pulse comes from («Pulse: chest strap», pulsquelletext.js).
   */
  import Sec from '../../flow/kit/Sec.svelte';
  import UhrPulsKurve from '../../home/UhrPulsKurve.svelte';
  import { isTouch } from '../../charts/hint.js';
  import { t } from '../../i18n.svelte.js';

  let { curve = [], bounds = [], avg = null, max = null, endMin = null, hl = null, compare = null, canCompare = false, cmpOn = false, ontoggle = null, source = '' } = $props();
</script>

{#if (curve ?? []).length > 1}
  <Sec id="curve-h" title={t('Heart rate over time')} sub={isTouch() ? t('Tap the curve for a value') : t('Point at the curve for a value')}>
    <div class="card curve" data-section="curve">
      <UhrPulsKurve {curve} {bounds} {avg} {max} {endMin} {hl} compare={cmpOn ? compare : null} tall />
      {#if source || canCompare}
        <p class="meta">
          {#if source}<span data-puls-quelle>{source}</span>{/if}
          {#if canCompare && ontoggle}<button type="button" class="cmpbtn" aria-pressed={cmpOn} onclick={ontoggle} data-vergleich>{cmpOn ? t('Hide last time') : t('Compare with last time')}</button>{/if}
        </p>
      {/if}
    </div>
  </Sec>
{/if}

<style>
  .curve {
    padding: 14px 20px;
  }
  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 4px 12px;
    margin: 6px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .cmpbtn {
    min-height: var(--tap);
    padding: 0 10px;
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: transparent;
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .cmpbtn[aria-pressed='true'] {
    background: var(--paper-2);
  }
</style>
