<script>
  /**
   * «Meine Einkehr-Orte» in the debrief (Noah 07.12.2026 «2.2»): the places for a bite that were planned for this trip (the shared place list of the trip,
   * orte/strecke.js), each with a thumb and one line. Nothing here is a must; without planned places the block is not there.
   */
  import { Utensils } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { readRoute, kindOfPlace } from '../orte/strecke.js';
  import MeineLine from '../orte/MeineLine.svelte';

  let { trip } = $props();
  let places = $state.raw([]);
  $effect(() => {
    const id = trip?.id;
    let gone = false;
    places = [];
    if (id) readRoute(id).then((list) => !gone && (places = list.filter((p) => p.planned && ['restaurant', 'cafe', 'hut', 'shop'].includes(kindOfPlace(p))))).catch(() => {});
    return () => (gone = true);
  });
  const KIND = { hut: 'Mountain hut|poi', restaurant: 'Restaurant', cafe: 'Café|poi', shop: 'Shop or bakery|ek' };
</script>

{#if places.length}
  <section class="rv-sec" aria-labelledby="ekr-h" data-debrief-einkehr>
    <div class="rv-h"><div><h2 id="ekr-h">{t('Where did you stop?')}</h2><p class="rv-sub">{t('A thumb and a line: the app shows them when you pass the place again.')}</p></div></div>
    <ul class="rv-box">
      {#each places as p (p.id)}
        <li class="rv-row ekr" data-debrief-einkehr-place={p.id}>
          <p class="nm"><Utensils size={16} aria-hidden="true" /><b>{p.name || t(KIND[kindOfPlace(p)] ?? 'Restaurant')}</b></p>
          <MeineLine place={{ id: p.id, name: p.name, kind: kindOfPlace(p) }} />
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  .ekr { display: grid; gap: 6px; }
  .nm { display: flex; gap: 6px; align-items: center; margin: 0; }
</style>
