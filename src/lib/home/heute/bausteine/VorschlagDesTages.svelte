<script module>
  // «Vorschlag des Tages» (Noah «1-5a» 02.01.2027, Paket C der Skizze «Tourenplanung: der ideale Ablauf»): while no tour is planned, ONE calm card with the idea that fits today best
  // (weather, free time, your body) and the button «Planen». It replaces the loose lines «Dein Traum passt», the tile «Traum der Woche» and the line «Gemeinden», which stand as before
  // where a tour is planned (TraumPasstBlock, GemeindenBlock, Home.svelte `quiet`). The week's best day stays with «Fenster der Woche». First in the rows under the greeting.
  export const slot = 'unter-gruss';
  export const order = 25;
  export const show = (h) => h.loaded && !h.bildTrip && !h.meineCard;
</script>

<script>
  import { dayDry } from '../../heute.js';
  import { heute } from '../kontext.js';
  const h = heute();
  // Tempo: the card and what it reads load behind import() (the start budget of scripts/size-guard.mjs), like the «Fenster der Woche»
  const loaded = import('../../../vorschlag/VorschlagKarte.svelte').catch(() => null);
</script>

{#await loaded then m}{#if m}<m.default today={h.today} hour={h.now.getHours()} place={h.place} dry={h.fc ? dayDry(h.fc, h.today, h.now.getHours()) : null} />{/if}{/await}
