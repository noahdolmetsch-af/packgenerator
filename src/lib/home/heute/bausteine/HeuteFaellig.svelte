<script module>
  // «Alltag sichtbar» (Noah 24.10.2026 «1a»): «Heute fällig», only what is really due today: to-dos, birthdays, plants, bike care.
  // It stands right under «Dein Körper heute» (rule 11: the body check stays on top); here only when that tile is off.
  export const slot = 'unter-gruss';
  export const order = 30;
  export const show = (h) => h.ready && !h.editing && !h.on('body');
</script>

<script>
  import DueToday from '../../DueToday.svelte';
  import { heute } from '../kontext.js';
  const h = heute();
</script>

<DueToday todos={h.todos} today={h.today} care={h.due.points} sp={h.spDue} />
