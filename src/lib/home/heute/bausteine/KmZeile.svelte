<script module>
  // «Heute neu» A: the half-width trip card has no room for the weekly km check; it shows under the wall then
  export const slot = 'nach-wand';
  export const order = 10;
  export const show = (h) => h.ready && !h.editing && h.kmRowUnderWall;
</script>

<script>
  import KmCard from '../../KmCard.svelte';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<div class="kmrow"><KmCard today={h.today} /></div>

<style>
  .kmrow {
    margin-top: var(--sp-3);
  }
</style>
