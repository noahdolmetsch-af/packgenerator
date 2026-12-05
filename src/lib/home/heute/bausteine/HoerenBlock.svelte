<script module>
  // «Hören» (Noah 05.12.2026 «2a»): one calm line «Heute hören» with an episode that fits the day (nothing is drawn without one, or when switched off)
  export const slot = 'unter-gruss';
  export const order = 86;
  export const show = (h) => h.loaded && !h.editing;
</script>

<script>
  import HoerenZeile from '../../HoerenZeile.svelte';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<HoerenZeile today={h.today} trips={h.trips} />
