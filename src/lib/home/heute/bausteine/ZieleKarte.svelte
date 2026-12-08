<script module>
  // «Ziele im Blick» (Noah 05.12.2026 «1c»): the entry card of the goal overview, under the cards of the day (after «Gestern», before the week review); it never stands above
  // «Heute abhaken» or the favourites. Nothing is drawn while no goal has a time frame.
  export const slot = 'unter-gruss';
  export const order = 46;
  export const show = (h) => h.loaded && !h.editing && !h.firstQuiet; // while «Starte hier» stands, no goal cards (Noah «1a» 07.12.2026)
</script>

<script>
  import ZieleKarte from '../../../ziele/HeuteKarte.svelte';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<ZieleKarte today={h.today} />
