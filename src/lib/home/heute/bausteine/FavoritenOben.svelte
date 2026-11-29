<script module>
  // «Favoriten» (Noah 27.11.2026 «1-5a», 1a; Noah 29.11.2026 «b»: under «Heute abhaken»); not in the wall then, a tile of the wall while customising
  export const slot = 'gruss';
  export const order = 20;
  export const show = (h) => h.pinsTop;
</script>

<script>
  import PinsTile from '../../PinsTile.svelte';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<div class="pntop" data-pins-top><PinsTile live={h.favLive} compact /></div>

<style>
  .pntop {
    margin: 4px 0 4px;
  }
</style>
