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
  import { keyOf } from '../orte/strecke.js';
  import { gapsOf, GAP_NOTE_KM, BITE } from '../vorschlaege/einkehr.js';
  import { kindOfPlace } from '../orte/strecke.js';
  import { Utensils, Soup, EyeOff } from '@lucide/svelte';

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
  const stops = $derived((Array.isArray($placesQ?.data) ? $placesQ.data : []).filter((p) => p.planned && BITE.includes(kindOfPlace(p))));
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

{#if stops.length && !trip?.eatLineOff}
  <p class="fl" data-eat-line>
    <Soup size={16} aria-hidden="true" />
    <span>
      <b>{t('Food for the way')}</b>: {tn(stops.length, '{n} stop planned: {list}.', '{n} stops planned: {list}.', { list })}
      {gap ? t('Nothing between km {a} and {b} ({km} km): take food and water with you.', { a: num(gap.fromKm), b: num(gap.toKm), km: num(gap.km) }) : t('No long stretch without a stop.')}
      <button type="button" class="hide" onclick={() => hideLine(true)} data-eat-hide><EyeOff size={14} aria-hidden="true" />{t('Hide')}</button>
    </span>
  </p>
{/if}

<style>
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
