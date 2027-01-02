<script module>
  // Noah 27.11.2026 «1a»: «Gemeinden: 849 von 2134», one line, no tile; Noah «2b» 23.12.2026: next to it the same quiet line for the lakes (SeenZeile); Noah «Ja» 24.12.2026: and one for passes, huts, towers, bridges, waterfalls (SammelZeile)
  export const slot = 'unter-gruss';
  export const order = 70;
  export const show = (h) => h.loaded;
  // Noah «1-5a» 02.01.2027: the municipalities line is an idea of the card «Vorschlag des Tages» while no tour is planned (it stands as before where one is)
</script>

<script>
  import GemeindenZeile from '../../../neuland/GemeindenZeile.svelte';
  import SeenZeile from '../../../neuland/SeenZeile.svelte';
  import SammelZeile from '../../../neuland/SammelZeile.svelte';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

{#if h.bildTrip || h.meineCard}<GemeindenZeile />{/if}
<SeenZeile />
<SammelZeile />
