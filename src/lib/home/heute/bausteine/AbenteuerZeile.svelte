<script module>
  // Träume und Neuland N12 «Ein Abenteuer im Monat»: one line, no tile
  export const slot = 'unter-gruss';
  export const order = 80;
  export const show = (h) => h.loaded && !h.editing;
</script>

<script>
  import MonthAdventureRow from '../../../dreams/MonthAdventureRow.svelte';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<MonthAdventureRow today={h.today} />
