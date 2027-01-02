<script module>
  // «Für heute» (Noah 24.11.2026 «1-5», card 29.11.2026): the one recommendation of the day, under the chips and since 05.12.2026 (Noah «1-5a», Design-Potenzial) after «Heute abhaken»
  // (it also holds the line «Draussen / Meditation»). It replaces the sentence of the old block TagesSatzZeile (order 50).
  export const slot = 'gruss';
  export const order = 5;
  export const show = (h) => h.ready && !h.emptyDevice;
</script>

<script>
  import TagesSatz from '../../TagesSatz.svelte';
  import { dayDry } from '../../heute.js';
  import { addDays } from '../../../health.js';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<TagesSatz
  today={h.today}
  hour={h.now.getHours()}
  trips={h.trips}
  tourShown={h.tourOnce ? h.bildTrip?.id ?? null : null}
  dry={h.fc ? dayDry(h.fc, h.today, h.now.getHours()) : null}
  dryNext={h.fc ? dayDry(h.fc, addDays(h.today, 1)) : null}
  oncalm={h.setCalmDay}
/>
