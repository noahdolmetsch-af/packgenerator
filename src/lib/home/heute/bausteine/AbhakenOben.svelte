<script module>
  // «Heute abhaken» right under the chips (Noah 23.11.2026 «1a 2a»): not in the wall then, so the cards above the wall (adventure, ideas, news …) stand under it
  export const slot = 'gruss';
  // «Design-Potenzial» (Noah «1-5a» 05.12.2026, Bereich 2, Frage 3 «a»): the most used block moves up, before «Für heute» (order 5 → after this one)
  export const order = 4;
  export const show = (h) => h.hakenTop;
</script>

<script>
  import HakenBlock from '../../HakenBlock.svelte';
  import HakenHinweis from '../../HakenHinweis.svelte';
  import ZaehlenZeile from '../../ZaehlenZeile.svelte'; // «Zählen?» (Noah 27.11.2026 «2a»): the watch knows workouts that do not count yet
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<div class="hktop" data-haken-top><HakenBlock today={h.today} /><HakenHinweis today={h.today} calm={h.calmDay} /><ZaehlenZeile today={h.today} /></div>

<style>
  .hktop {
    margin: 12px 0 4px;
  }
</style>
