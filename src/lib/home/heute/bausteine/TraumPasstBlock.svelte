<script module>
  // «Abenteuer» (Noah 29.11.2026): one calm line when a dream with a trigger fits today or tomorrow (nothing is drawn otherwise)
  export const slot = 'unter-gruss';
  export const order = 85;
  // Noah «1-5a» 02.01.2027: with no tour planned the card «Vorschlag des Tages» (VorschlagDesTages) says it; the line stays where a tour is planned
  export const show = (h) => h.loaded && (!!h.bildTrip || !!h.meineCard);
</script>

<script>
  import TraumPasstZeile from '../../TraumPasstZeile.svelte';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<TraumPasstZeile today={h.today} />
