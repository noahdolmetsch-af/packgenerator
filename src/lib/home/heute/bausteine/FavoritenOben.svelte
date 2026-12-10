<script module>
  // «Favoriten» (Noah 27.11.2026 «1-5a», 1a; Noah 29.11.2026 «b»: under «Heute abhaken»); not in the wall then, a tile of the wall while customising
  export const slot = 'gruss';
  export const order = 20;
  export const show = (h) => h.pinsTop;
</script>

<script>
  import PinsTile from '../../PinsTile.svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../../../db.js';
  import { GOALS_KEY, goalsOf } from '../../goals.js';
  import { heute } from '../kontext.js';
  const h = heute();
  // «Jede Sache nur einmal» (Noah «3a» 08.12.2026, impeccable Heute): the greeting above has «Ride today» (the chip, while it is on) and «What do I wear?» (the line under the date);
  // a favourite that opens the same thing is not a second button here (it stays in the page Favoriten and in «All»)
  const gq = liveQuery(() => db.settings.get(GOALS_KEY));
  const chipRide = $derived(goalsOf($gq?.value).some((g) => g.key === 'ride' && g.on));
  const without = $derived([...(h.ready ? ['f.wear'] : []), ...(h.ready && chipRide ? ['f.quickstart'] : [])]);
</script>

<div class="pntop" data-pins-top><PinsTile live={h.favLive} compact {without} /></div>

<style>
  .pntop {
    margin: 4px 0 4px;
  }
</style>
