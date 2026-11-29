<script module>
  // Träume und Neuland N11 «Neu heute»: one line after a ride, no tile
  export const slot = 'unter-gruss';
  export const order = 60;
  export const show = (h) => h.loaded && !h.editing;
</script>

<script>
  import NeuHeute from '../../../neuland/NeuHeute.svelte';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<NeuHeute today={h.today} />
