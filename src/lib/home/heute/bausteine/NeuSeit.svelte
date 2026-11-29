<script module>
  // «Bilder bei jeder Neuheit» PR 3 (Noah 23.11.2026 «1b 2a 3a 4b 5a»): «N Neuheiten seit …» under the content (Content first)
  export const slot = 'nach-wand';
  export const order = 20;
  export const show = (h) => h.ready && !h.editing && !h.emptyDevice;
</script>

<script>
  import NeuSeitCard from '../../NeuSeitCard.svelte';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<NeuSeitCard today={h.today} />
