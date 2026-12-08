<script>
  /**
   * «Heart rate over time»: the pulse over the minutes of one activity, on a chart you can tap (Noah 08.12.2026 «1a und überall sonst in der App wo sinnvoll»).
   * One drawing for the page of a Strava activity (pages/flow/TrainingAct.svelte) and of a workout of the watch (pages/flow/TrainingWatch.svelte, Noah 01.12.2026
   * «puls über die zeit (verlauf)»), so both look the same; the chart itself is home/UhrPulsKurve.svelte (the same as on Heute), made bigger.
   * curve: [[minute, bpm], …]; bounds: the four zone bounds; avg and max: numbers; endMin: the minute the workout ended (the points after it are the recovery);
   * hl: a zone 1–5 whose stretches are coloured; compare: { curve, endMin, label } the last similar workout as a grey line.
   */
  import Sec from '../../flow/kit/Sec.svelte';
  import UhrPulsKurve from '../../home/UhrPulsKurve.svelte';
  import { t } from '../../i18n.svelte.js';

  let { curve = [], bounds = [], avg = null, max = null, endMin = null, hl = null, compare = null } = $props();
</script>

{#if (curve ?? []).length > 1}
  <Sec id="curve-h" title={t('Heart rate over time')} sub={t('Tap the curve for a value')}>
    <div class="card curve" data-section="curve">
      <UhrPulsKurve {curve} {bounds} {avg} {max} {endMin} {hl} {compare} tall />
    </div>
  </Sec>
{/if}

<style>
  .curve {
    padding: 14px 20px;
  }
</style>
