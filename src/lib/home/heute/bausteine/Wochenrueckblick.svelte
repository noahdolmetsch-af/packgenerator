<script module>
  // «Wochenrückblick» card, Sunday 17:00 to Monday 12:00 (Noah «1b»)
  export const slot = 'unter-gruss';
  export const order = 50;
  export const show = (h) => h.loaded && !h.editing;
</script>

<script>
  import WochenKarte from '../../WochenKarte.svelte';
  import { stampOf } from '../../../abfragen.js';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<WochenKarte now={stampOf(h.now)} />
