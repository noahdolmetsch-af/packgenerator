<script module>
  // «Gestern» card: the daily review above the weekly card (Noah 29.11.2026, «1a 2a 3a 4a 5b»)
  export const slot = 'unter-gruss';
  export const order = 45;
  export const show = (h) => h.loaded && !h.editing;
</script>

<script>
  import GesternKarte from '../../GesternKarte.svelte';
  import { stampOf } from '../../../abfragen.js';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<GesternKarte now={stampOf(h.now)} />
