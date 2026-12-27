<script module>
  // Noah 27.11.2026 «1a»: «Gemeinden: 849 von 2134», one line, no tile; Noah «2b» 23.12.2026: next to it the same quiet line for the lakes (SeenZeile); Noah «Ja» 24.12.2026: and one for passes, huts, towers, bridges, waterfalls (SammelZeile)
  export const slot = 'unter-gruss';
  export const order = 70;
  export const show = (h) => h.loaded;
</script>

<script>
  import GemeindenZeile from '../../../neuland/GemeindenZeile.svelte';
  import SeenZeile from '../../../neuland/SeenZeile.svelte';
  import SammelZeile from '../../../neuland/SammelZeile.svelte';
</script>

<GemeindenZeile />
<SeenZeile />
<SammelZeile />
