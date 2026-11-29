<script module>
  // v0.67.0 «Übergänge 1» (U3, U007, U24b, Ü6a): «Weitermachen» and the evening reminders, on top (HG1 2a: right under the greeting).
  export const slot = 'unter-gruss';
  export const order = 20;
  export const show = (h) => h.loaded && h.debriefsLoaded;
</script>

<script>
  import Continue from '../../Continue.svelte';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<Continue trips={h.trips} debriefs={h.debriefs} today={h.today} hour={h.now.getHours()} cardId={h.continueCardId} />
