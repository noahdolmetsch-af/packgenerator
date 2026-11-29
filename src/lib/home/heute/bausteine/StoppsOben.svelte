<script module>
  // «Stopps in der Nähe»: on a ride day up here, on other days at the bottom (so «Dein Körper heute» stays in the first screen)
  export const slot = 'vor-wand';
  export const order = 30;
  export const show = (h) => !h.editing;
</script>

<script>
  import { heute } from '../kontext.js';
  const h = heute();
</script>

{#await import('../../../stops/HeuteStopps.svelte') then m}<m.default today={h.today} top />{:catch}{/await}
