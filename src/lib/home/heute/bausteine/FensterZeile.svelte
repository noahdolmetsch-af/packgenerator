<script module>
  // «Fenster der Woche» (Noah «1-5a» 01.01.2027, Idee C): ONE closed line under the cards of the day that Noah opens himself (the week's best day for a longer ride, with the
  // weather, your body, the plan and a round; a tap makes the tour and the packing list). No notification. Nothing is drawn without a home place and a bike. It stands
  // after the week review and never above «Heute abhaken» or the favourites.
  export const slot = 'unter-gruss';
  export const order = 55;
  export const show = (h) => h.loaded && !h.firstQuiet && !!h.place && (h.bikes?.length ?? 0) > 0;
</script>

<script>
  import { onDestroy } from 'svelte';
  import { heute } from '../kontext.js';
  import { fensterStand } from '../../../fenster/stand.svelte.js';
  const h = heute();
  // from now until the card has read the week, the small card «Best day to ride» waits (it would name a day of its own; the card tells when it knows)
  fensterStand.pending = true;
  onDestroy(() => (fensterStand.pending = false));
  const loaded = import('../../../fenster/FensterKarte.svelte').catch(() => {
    fensterStand.pending = false;
    return null;
  });
</script>

{#await loaded then m}{#if m}<m.default today={h.today} place={h.place} />{/if}{/await}
