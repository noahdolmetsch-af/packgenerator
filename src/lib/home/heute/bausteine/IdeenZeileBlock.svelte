<script module>
  // «Heute entdecken» (Noah 23.11.2026 «2b»): one idea with its «Warum», right under the chips; it was the card «Entdecken» under «Mehr»
  export const slot = 'gruss';
  export const order = 60;
  export const show = (h) => h.ready && !h.editing && !h.firstQuiet; // while «Starte hier» stands, the idea waits (Noah «1a» 07.12.2026)
</script>

<script>
  import IdeenZeile from '../../IdeenZeile.svelte';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<IdeenZeile today={h.today} hour={h.now.getHours()} weekday={h.now.getDay()} trips={h.trips} debriefDone={(tr) => h.debriefs.some((d) => d.tripId === tr.id && d.status === 'done')} careDue={h.due.points} inbox={h.notes.length} />
