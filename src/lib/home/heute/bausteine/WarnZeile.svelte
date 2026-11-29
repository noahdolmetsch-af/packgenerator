<script module>
  // Paket Q #148 (Noah 19.10.2026 «1a»): one small line, only when a warning, the avalanche danger or a pass concerns you
  export const slot = 'vor-wand';
  export const order = 10;
  export const show = (h) => !h.editing;
</script>

<script>
  import AlertLine from '../../../clear/AlertLine.svelte';
</script>

<AlertLine />
