<script module>
  // Noah 27.11.2026 «1a»: «Gemeinden: 849 von 2134», one line, no tile
  export const slot = 'unter-gruss';
  export const order = 70;
  export const show = (h) => h.loaded && !h.editing;
</script>

<script>
  import GemeindenZeile from '../../../neuland/GemeindenZeile.svelte';
</script>

<GemeindenZeile />
