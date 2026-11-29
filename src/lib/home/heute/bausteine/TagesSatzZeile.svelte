<script module>
  // «Heute erholen» / «Welcher Berg ruft?» (Noah 24.11.2026 «1-5»): one quiet sentence from the form of the day, the zone minutes and the weather
  export const slot = 'gruss';
  export const order = 50;
  export const show = (h) => h.ready && !h.editing && !h.night && !h.emptyDevice;
</script>

<script>
  import TagesSatz from '../../TagesSatz.svelte';
  import { dayDry } from '../../heute.js';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<TagesSatz today={h.today} dry={h.fc ? dayDry(h.fc, h.today, h.now.getHours()) : null} />
