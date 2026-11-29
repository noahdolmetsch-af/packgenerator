<script module>
  // «Sporttasche» (mockup AK3, 4a): the evening before a fixed date, «Morgen Yoga 07:00: Tasche packen»
  export const slot = 'unter-gruss';
  export const order = 40;
  export const show = (h) => h.loaded;
</script>

<script>
  import BagReminder from '../../BagReminder.svelte';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<BagReminder today={h.today} now={h.now.getTime()} />
