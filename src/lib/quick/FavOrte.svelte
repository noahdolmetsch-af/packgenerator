<script>
  /**
   * «Orte» in the favourites (Noah 13.12.2026 «Als Nächstes kommt der Stern in die Einkehr, die Live-Navigation und die Favoriten»): the places a person starred
   * (food, water, a bed, a shop; the star of orte/sterne.js, the same star as in the route book) stand under the favourites as their own group. The star and its
   * kind («Must», «When I am too tired», «Maybe») belong to the route book and the export to the bike computer; here the places are read, found again (call, map) and
   * a star can be taken away with Undo. Nothing is kept twice: the list is the stored value of the star itself.
   */
  import { Star, Phone, MapPin, Utensils, Droplets, BedDouble, ShoppingBasket } from '@lucide/svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { starredAll, toggleStar, TIERS } from '../orte/sterne.js';
  import { updateStars } from '../orte/starstore.js';
  import { POI_KIND } from '../race/outside.js';
  import { mapsUrl } from '../tools/weblinks.js';
  import { localDay } from '../localday.js';
  import { t } from '../i18n.svelte.js';

  /** value = the stored value of the stars (the page reads it once with starsQuery). */
  let { value = null } = $props();

  const ICON = { food: Utensils, water: Droplets, sleep: BedDouble, shop: ShoppingBasket };
  const kindName = (k) => t(POI_KIND[k]?.name ?? 'Other stop');
  const TIER = { must: 'Must|stern', tired: 'When I am too tired|stern', maybe: 'Maybe|stern' };
  const SUB = { hotel: 'Hotel', guest_house: 'Guest house', hostel: 'Hostel', camp_site: 'Campsite', alpine_hut: 'Mountain hut', motel: 'Motel' };

  // the must-stops first, then the tired ones, then the maybes; inside a kind the newest star first
  const list = $derived(
    starredAll(value)
      .slice()
      .sort((a, b) => TIERS.indexOf(a.tier) - TIERS.indexOf(b.tier) || String(b.at).localeCompare(String(a.at)) || a.name.localeCompare(b.name)),
  );
  const nameOf = (s) => s.name || kindName(s.kind);
  const call = (s) => String(s.phone ?? '').replace(/[^\d+]/g, '');
  const second = (s) => [t(TIER[s.tier]), SUB[s.sub] ? t(SUB[s.sub]) : kindName(s.kind), s.note].filter(Boolean).join(' · ');

  function drop(s) {
    updateStars((cur) => toggleStar(cur, s));
    offerDone(t('Star taken from «{name}».|stern', { name: s.name || t('this place|stern') }), () => updateStars((cur) => toggleStar(cur, s, { tier: s.tier, day: s.at || localDay() })));
  }
</script>

{#if list.length}
  <section class="fo" aria-labelledby="fo-h" data-fav-orte>
    <div class="fo-h"><h2 id="fo-h">{t('Places|fav')} <span>{list.length}</span></h2><p>{t('Places you starred in the route book and at the stops. Their kind and the bike computer stay there.')}</p></div>
    <ul class="card ich-list fo-list">
      {#each list as s (s.id)}
        {@const Icon = ICON[s.kind] ?? MapPin}
        <li class="fo-row" data-fav-ort={s.id} data-fav-ort-tier={s.tier}>
          <ItemMenu name={nameOf(s)} verbs={{ remove: { run: () => drop(s), explain: 'Take the star away, a tap on the star in the route book brings it back' } }}>
            <a class="fo-go" href={mapsUrl({ lat: s.lat, lon: s.lon, name: s.name })} target="_blank" rel="noopener noreferrer">
              <span class="fo-star" aria-hidden="true"><Star size={20} fill="currentColor" /></span>
              <span class="fo-ic" aria-hidden="true"><Icon size={20} /></span>
              <span class="fo-m"><b>{nameOf(s)}</b><small>{second(s)}</small></span>
            </a>
            {#if call(s)}<a class="fo-call" href={`tel:${call(s)}`} aria-label={t('Call {name}|stern', { name: s.name || '' })} data-fav-ort-call><Phone size={20} aria-hidden="true" /></a>{/if}
          </ItemMenu>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  .fo {
    margin-top: var(--sp-2);
    display: grid;
    gap: var(--sp-2);
    min-width: 0;
  }
  .fo-h h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .fo-h h2 span {
    color: var(--ink-3);
    font-weight: 500;
  }
  .fo-h p {
    margin: 2px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .fo-list {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr));
    column-gap: var(--sp-4);
  }
  .fo-row {
    display: flex;
    align-items: center;
    gap: var(--sp-1);
    padding: 0 var(--sp-2);
    min-width: 0;
  }
  .fo-row :global(.im) {
    flex: 1 1 auto;
    min-width: 0;
  }
  .fo-go {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    flex: 1 1 auto;
    min-width: 0;
    min-height: var(--row-m);
    padding: 6px 0;
    color: inherit;
    text-decoration: none;
  }
  .fo-star {
    flex: none;
    display: grid;
    place-items: center;
    color: var(--hi);
  }
  .fo-ic {
    flex: none;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .fo-m {
    display: grid;
    flex: 1 1 auto;
    min-width: 0;
  }
  .fo-m b,
  .fo-m small {
    overflow-wrap: break-word;
  }
  .fo-m small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .fo-call {
    flex: none;
    display: grid;
    place-items: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    border-radius: var(--r-pill);
    color: var(--ink-2);
  }
</style>
