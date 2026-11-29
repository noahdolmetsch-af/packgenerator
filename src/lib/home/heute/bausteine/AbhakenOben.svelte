<script module>
  // «Heute abhaken» right under the chips (Noah 23.11.2026 «1a 2a»): not in the wall then, so the cards above the wall (adventure, ideas, news …) stand under it
  export const slot = 'gruss';
  export const order = 10;
  export const show = (h) => h.hakenTop;
</script>

<script>
  import HakenBlock from '../../HakenBlock.svelte';
  import HakenHinweis from '../../HakenHinweis.svelte';
  import ZaehlenZeile from '../../ZaehlenZeile.svelte'; // «Zählen?» (Noah 27.11.2026 «2a»): the watch knows workouts that do not count yet
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<div class="hktop" data-haken-top><HakenBlock today={h.today} /><HakenHinweis today={h.today} /><ZaehlenZeile today={h.today} /></div>

<style>
  .hktop {
    margin: 12px 0 4px;
  }
</style>
