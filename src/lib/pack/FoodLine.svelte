<script>
  /**
   * Verpflegung on the packing list (Noah 29.11.2026 «3a»): one line under the packing list with the amounts of
   * the Verpflegungsplan for this tour (carbohydrates with your products, water) and what the bottles carry.
   * The whole plan: Touren › Verpflegungsplan (#/trips/fuel). The rule: foodline.js.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { FUEL_KEY } from '../fuel.js';
  import { foodNeed } from './foodline.js';
  import { t, tn, num } from '../i18n.svelte.js';
  import { touched } from '../trips.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { keyOf, setPlanned } from '../orte/strecke.js';
  import EinkehrAuswahl from '../vorschlaege/EinkehrAuswahl.svelte';
  import { gapsOf, GAP_NOTE_KM, BITE } from '../vorschlaege/einkehr.js';
  import { kindOfPlace } from '../orte/strecke.js';
  import { Utensils, Soup, EyeOff, Pencil } from '@lucide/svelte';

  let { trip, items = [] } = $props();
  const fuelQ = liveQuery(() => db.settings.get(FUEL_KEY));
  const byId = $derived(new Map(items.map((i) => [i.id, i])));
  const need = $derived(
    foodNeed(
      trip,
      $fuelQ?.value ?? null,
      (trip?.entries ?? []).map((e) => ({ item: byId.get(e.itemId), qty: e.qty })).filter((r) => r.item),
    ),
  );
  const prodName = (p) => p.name || t(p.std ?? '');
  // «Food for the way» (Noah «3b» 06.12.2026): the stops planned on the tour page (the shared place of the trip, orte/strecke.js) as one line
  const placesQ = $derived(trip?.id ? liveQuery(() => db.meta.get(keyOf(trip.id))) : null);
  const known = $derived((Array.isArray($placesQ?.data) ? $placesQ.data : []).filter((p) => BITE.includes(kindOfPlace(p))).map((p) => ({ ...p, kind: kindOfPlace(p), hours: p.hours })));
  const stops = $derived(known.filter((p) => p.planned));
  // «Where do you want to stop?» (Noah «1a» 07.12.2026): the choice made in the planning window can be changed here, at once
  let changing = $state(false);
  // svelte-ignore state_referenced_locally
  let ticked = $state([]);
  $effect(() => {
    ticked = stops.map((p) => p.id);
  });
  const saveTicks = (ids) => setPlanned(trip.id, ids);
  const total = $derived(Number(trip?.route?.km) || 0);
  const gap = $derived(stops.length && total ? gapsOf(stops, total, GAP_NOTE_KM)[0] ?? null : null);
  const list = $derived(stops.slice(0, 4).map((p) => `${p.name || t('Stop|eat')} (${t('km {a}', { a: num(p.km) })})`).join(', '));
  async function hideLine(off) {
    await db.trips.update(trip.id, touched({ eatLineOff: off }));
    if (off) offerDone(t('«Food for the way» is hidden for this trip.'), () => db.trips.update(trip.id, touched({ eatLineOff: false })));
  }
  const what = $derived(need ? need.products.map((r) => `${r.n} × ${prodName(r.product)}`).join(', ') : '');
</script>

{#if need && need.carbs > 0}
  <p class="fl" data-food-line>
    <Utensils size={16} aria-hidden="true" />
    <span>
      {t('Food: for {h} h your plan counts about {g} g carbohydrates{what} and {l} L water.', { h: num(need.hours), g: num(need.carbs), what: what ? ` (${what})` : '', l: num(need.waterL) })}
      {need.refillL > 0 ? t('Your bottles carry {c} L: fill the other {r} L on the way.', { c: num(need.carryL), r: num(need.refillL) }) : t('Your bottles carry {c} L.', { c: num(need.carryL) })}
      <a href="#/trips/fuel">{t('Food and water plan ›')}</a>
    </span>
  </p>
{/if}

{#if known.length && !trip?.eatLineOff}
  <p class="fl" data-eat-line>
    <Soup size={16} aria-hidden="true" />
    <span>
      <b>{t('Food for the way')}</b>:
      {#if stops.length}
        {tn(stops.length, '{n} stop planned: {list}.', '{n} stops planned: {list}.', { list })}
        {gap ? t('Nothing between km {a} and {b} ({km} km): take food and water with you.', { a: num(gap.fromKm), b: num(gap.toKm), km: num(gap.km) }) : t('No long stretch without a stop.')}
      {:else}
        {tn(known.length, 'No stop planned yet; the app knows {n} place on the tour.', 'No stop planned yet; the app knows {n} places on the tour.')}
      {/if}
      <button type="button" class="hide" onclick={() => (changing = !changing)} aria-expanded={changing} data-eat-change><Pencil size={14} aria-hidden="true" />{t('Change|stops')}</button>
      <button type="button" class="hide" onclick={() => hideLine(true)} data-eat-hide><EyeOff size={14} aria-hidden="true" />{t('Hide')}</button>
    </span>
  </p>
  {#if changing}
    <div class="pick" data-eat-pick>
      <p class="q">{t('Where do you want to stop?')}</p>
      <EinkehrAuswahl places={known} bind:picked={ticked} onchange={saveTicks} />
    </div>
  {/if}
{/if}

<style>
  .pick {
    margin: 0 0 10px 24px;
    max-height: 50vh;
    overflow-y: auto;
  }
  .q {
    margin: 0 0 4px;
    font-weight: 600;
    font-size: var(--fs-small);
  }
  .fl {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin: 0 0 10px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .fl :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .fl span {
    min-width: 0;
  }
  .hide {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-left: 6px;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
  .fl a {
    color: inherit;
  }
</style>
