<script>
  /**
   * «Abenteuer» (Noah 29.11.2026 «1b 2b 3b 4a, alles als 1 Paket»), Touren › Abenteuer. The tab «Träume» is «Abenteuer» now. Three
   * chips under the tab: «Erlebt» (what you did: challenges, keep an adventure, the adventure year), «Als Nächstes» (what fits the
   * coming days, «Go», dreams with a trigger) and «Träume» (the old page with all its addresses). This page shows the first two,
   * decided by the address: #/trips/abenteuer and #/trips/abenteuer/naechstes. The path ends at the chip («Touren › Abenteuer › Als Nächstes»);
   * the page name «Abenteuer» is the title, not a last step again (impeccable F-15, Noah 01.12.2026).
   * Since 02.01.2027 (Noah «1-5a», Frage 2a) «Als Nächstes» is «Für heute», one switch of the area «Vorschläge» (lib/vorschlaege/Bereich.svelte); the address stays.
   */
  import VeloHead from '../lib/bikes/VeloHead.svelte';
  import ErlebtView from '../lib/abenteuer/ErlebtView.svelte';
  import NaechstesView from '../lib/abenteuer/NaechstesView.svelte';
  import Bereich from '../lib/vorschlaege/Bereich.svelte';
  import { t } from '../lib/i18n.svelte.js';

  let hash = $state(globalThis.location?.hash ?? '');
  $effect(() => {
    const on = () => (hash = globalThis.location.hash);
    globalThis.addEventListener('hashchange', on);
    return () => globalThis.removeEventListener('hashchange', on);
  });
  const next = $derived(hash.startsWith('#/trips/abenteuer/naechstes'));
</script>

<div class="ich-page abenteuer" data-page="abenteuer">
  <VeloHead crumbs={[{ label: t('Trips|place'), href: '#/trips' }]} title={next ? t('For today|vs') : t('Adventure|page')} sub={next ? t('What fits the coming days, and what your dreams wait for') : t('What you did: goals, kept adventures and your year')} />
  {#if next}
    <Bereich active="heute" />
    <NaechstesView />
  {:else}
    <ErlebtView />
  {/if}
</div>
