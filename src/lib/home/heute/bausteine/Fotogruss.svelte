<script module>
  // Paket P «Fotoalbum» (Noah 19.10.2026 «3a»): an own photo on top, only with photos in the album
  export const slot = 'unter-gruss';
  export const order = 10;
  export const show = (h) => !h.editing && h.ready;
</script>

<script>
  import PhotoGreeting from '../../../wohl/PhotoGreeting.svelte';
</script>

<PhotoGreeting />
