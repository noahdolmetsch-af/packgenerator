<script module>
  // «Letzte Aktivität» (Noah 06.12.2026): the newest thing done, every sport, right under the chips, before «Frage des Moments» (3) and «Heute abhaken» (4)
  export const slot = 'gruss';
  export const order = 2;
  export const show = (h) => h.loaded && !h.editing;
</script>

<script>
  import LetzteAktivitaet from '../../LetzteAktivitaet.svelte';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<LetzteAktivitaet today={h.today} />
