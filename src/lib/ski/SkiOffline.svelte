<script>
  /**
   * «Karte der Route offline» in «Tour planen» (Noah 17.12.2026 «Idee 1»): one closed line; opened, the existing box «Karte offline»
   * (map/OfflineBox.svelte, swisstopo winter map along the route, size first) loads on first opening. In the mountains there is often no reception.
   * Props: trip, line ([[lat, lon], …] of the route).
   */
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { t } from '../i18n.svelte.js';

  let { trip, line = [] } = $props();
  let Box = $state(null);
  let open = $state(false);
  $effect(() => {
    if (open && !Box) import('../map/OfflineBox.svelte').then((m) => (Box = m.default));
  });
</script>

<section class="surf sk-pad" data-plan="offline">
  <details ontoggle={(e) => (open = e.currentTarget.open)}>
    <KlappZeile data-offline-open><b>{t('Keep the map of the route offline')}</b></KlappZeile>
    <p class="sk-quiet">{t('In the mountains there is often no reception. Keep the map along the route on this phone, you see the size first.')}</p>
    {#if Box}<Box {line} name={trip.ski?.peak?.trim() || trip.title} tripId={trip.id} />{/if}
  </details>
</section>
