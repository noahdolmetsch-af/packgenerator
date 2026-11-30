<script module>
  // Wetter-Ausbau: the calm weather lines of Heute, loaded when needed
  export const slot = 'vor-wand';
  export const order = 20;
  export const show = (h) => !h.editing;
</script>

<script>
  import { heute } from '../kontext.js';
  const h = heute();
</script>

{#await import('../../../wetter/HeuteWetter.svelte') then m}<m.default today={h.today} />{:catch}{/await}
