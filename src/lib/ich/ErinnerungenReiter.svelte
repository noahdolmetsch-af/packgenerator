<script>
  /**
   * «Erinnerungen an einem Ort» (Navigationstest 13.12.2026, Vorschlag 6, Noah «2b» 13.12.2026 14:41, `docs/decisions/ruhig-erinnerungen-eine-seite.md`):
   * one strip on the four pages about being reminded: In der App · Aufs Handy · Hinweise · Termine. Every page keeps its address
   * (nothing moves, old links stay); the strip joins them, so «Erinnerungen» is one place with four tabs, each one tap from the others.
   * view: 'app' | 'phone' | 'alerts' | 'dates' (the lit one).
   */
  import Seg from '../ui/Seg.svelte';
  import { t } from '../i18n.svelte.js';

  let { view = 'app' } = $props();
  const TO = { app: '#/me/reminders', phone: '#/me/push', alerts: '#/me/hinweise', dates: '#/me/agenda' };
  const options = $derived([
    { key: 'app', name: t('In the app|reminders') },
    { key: 'phone', name: t('To the phone|reminders') },
    { key: 'alerts', name: t('Alerts|reminders') },
    { key: 'dates', name: t('Appointments|tab') },
  ]);
</script>

<div class="er" data-erinnerungen-reiter={view}>
  <Seg small {options} value={view} label={t('Reminders and alerts')} onchange={(k) => (location.hash = TO[k])} />
</div>

<style>
  .er {
    margin: 0 0 12px;
    min-width: 0;
    max-width: 100%;
  }
</style>
