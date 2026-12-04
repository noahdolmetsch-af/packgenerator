<script>
  /**
   * Bereich «Tennis» (Noah 05.11.2026 «ok Mockup», Mockup «Bereich Tennis mit Flyer»): one row of tabs on top of
   * the offers and the customers, so the booking work is one place. The tab «Flyer» (07.11.2026) makes the flyer; «Vouchers» (03.12.2026) gives a lesson as a link; «Sign-ups» follows later.
   * The old addresses #/me/offers and #/me/offers/customers keep working and show the same pages.
   */
  import Seg from '../ui/Seg.svelte';
  import { t } from '../i18n.svelte.js';

  let { current = 'offers' } = $props();
  const options = $derived([
    { key: 'offers', name: t('Offers') },
    { key: 'customers', name: t('Customers') },
    { key: 'flyer', name: t('Flyer') },
    { key: 'gifts', name: t('Vouchers') },
  ]);
  const HASH = { customers: '#/me/tennis/customers', flyer: '#/me/tennis/flyer', gifts: '#/me/tennis/gifts' };
  function go(key) {
    location.hash = HASH[key] ?? '#/me/tennis';
  }
</script>

<nav class="tennis-tabs" aria-label={t('Tennis')} data-tennis-tabs>
  <Seg {options} value={current} onchange={go} label={t('Tennis')} />
</nav>

<style>
  .tennis-tabs { margin: 0 0 16px; }
  /* four tabs on a phone (Angebote, Kunden, Flyer, Gutscheine) must stay in one row: a little less padding inside each button */
  @media (max-width: 480px) {
    .tennis-tabs :global(.seg button) { padding-inline: 6px; }
  }
</style>
