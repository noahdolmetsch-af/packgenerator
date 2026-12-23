<script>
  /**
   * «Gefühl gegen Messwert» (Noah «2a» 23.12.2026, `docs/decisions/wiewars-nutzen.md`): under the answer «How hard was it?» of one activity one quiet line:
   * at this pulse (or power) you usually say another word than you did now, or the same. Only your OWN other answers of the same sport and a similar length count
   * (wiewars.js feltVsMeasure); with too few of them nothing stands here. Observation only: no cause, no advice.
   * act: the activity (a Strava row or a row of the list of all activities).
   */
  import { abgeschlossenQ } from '../flow/abgeschlossen-lesen.js';
  import { FEEL_KEY } from '../flow/feelword.js';
  import { shiftDay } from '../training.js';
  import { t, num } from '../i18n.svelte.js';
  import { feltVsMeasure, feltLine, wordOf, PEER_DAYS } from './wiewars.js';

  let { act } = $props();
  const q = $derived(act?.day && wordOf(act) ? abgeschlossenQ(shiftDay(act.day, -(PEER_DAYS + 1))) : null);
  const measureT = (m) => (m.key === 'w' ? t('Power avg {n} W', { n: num(m.v) }) : t('Heart rate avg {n}', { n: num(m.v) }));
  const line = $derived(q && $q ? feltLine(feltVsMeasure(act, $q), t, (w) => t(FEEL_KEY[w]), measureT) : null);
</script>

{#if line}<p class="gm" data-gefuehl-mass={line.state}>{line.text}</p>{/if}

<style>
  .gm {
    margin: 6px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
