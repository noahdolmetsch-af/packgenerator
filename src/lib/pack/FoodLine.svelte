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
  import { t, num } from '../i18n.svelte.js';
  import { Utensils } from '@lucide/svelte';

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
  .fl a {
    color: inherit;
  }
</style>
