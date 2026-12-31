<script module>
  // «Weiterhören» (Noah 31.12.2026 «a»): one calm line on top of Heute with the episode or chapter you began, under the lines of the moment and before the cards
  // (HoerenWeiter.svelte; nothing is drawn without something begun). It stands in the greeting band, because «Weitermachen» stands below all of it.
  export const slot = 'gruss';
  export const order = 9; // a free number for the guard test; the place is the one of orderOf
  export const orderOf = () => 1.5; // after the question of the moment (1), before «Letzte Aktivität» (2)
  export const show = (h) => h.loaded;
</script>

<script>
  import HoerenWeiter from '../../HoerenWeiter.svelte';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<HoerenWeiter today={h.today} />
