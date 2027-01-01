<script>
  /**
   * «Enough for the tour?» (Noah 30.11.2026 «5a»): food, light and power of a tour in one card, the answer first
   * («Yes, it is enough», «Tight: …», «No: …»), then the lines with their numbers. Every line opens its own details as before
   * (the Verpflegungsplan, the lights on the live page, the power budget). The rule: reicht.js; the card only shows what applies.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { FUEL_KEY } from '../fuel.js';
  import { foodNeed } from './foodline.js';
  import { lightTip, lightBattery } from '../toursky.js';
  import { tripFacts } from '../situation.js';
  import { powerBudget, tripDevices } from '../power.js';
  import { stromInputs, packedGear, DRAIN_KEY } from './bilanz.js';
  import { reichtOf } from './reicht.js';
  import { t, locale } from '../i18n.svelte.js';
  import { Gauge, Check, TriangleAlert } from '@lucide/svelte';
  import TourSky from './TourSky.svelte';
  import PowerLine from './PowerLine.svelte';
  import FoodLine from './FoodLine.svelte';

  let { trip, items = [], place = null, lights = [], power = false, bikeTrip = false, onadd, oncreate = null, onhide = null } = $props();

  const fuelQ = liveQuery(() => db.settings.get(FUEL_KEY));
  const drainQ = liveQuery(() => db.settings.get(DRAIN_KEY));
  const off = $derived(new Set(trip?.skyOff ?? []));
  const light = $derived(trip && !off.has('light') ? lightTip(trip, items, place) : null);
  const battery = $derived(light?.load?.darkH > 0 ? lightBattery(lights, light.load.darkH) : []);
  const budget = $derived(power ? powerBudget(tripDevices(trip, items), packedGear(items, new Set((trip?.entries ?? []).map((e) => e.itemId))), stromInputs(trip, tripFacts(trip), trip ? lightTip(trip, items, place) : null, $drainQ?.value ?? null)) : null);
  const byId = $derived(new Map(items.map((i) => [i.id, i])));
  const food = $derived(bikeTrip ? foodNeed(trip, $fuelQ?.value ?? null, (trip?.entries ?? []).map((e) => ({ item: byId.get(e.itemId), qty: e.qty })).filter((r) => r.item)) : null);
  const shows = $derived(!!light || (budget?.devices?.length > 0) || (food && food.carbs > 0));
  const verdict = $derived(reichtOf({ light, battery, budget }));
  const answer = $derived.by(() => {
    if (!verdict.level) return '';
    const bad = verdict.parts.filter((p) => p.level !== 'ok');
    const what = new Intl.ListFormat(locale(), { type: 'conjunction' }).format(bad.map((p) => (p.key === 'light' ? (p.names.length ? p.names.join(', ') : t('Light')) : t('Power|enough'))));
    if (verdict.level === 'ok') return t('Yes, light and power are enough for this tour.');
    return verdict.level === 'tight' ? t('Tight: {what}.', { what }) : t('Not enough: {what}.', { what });
  });
</script>

{#if shows}
  <section class="rk" aria-labelledby="rk-h" data-reicht>
    <h2 id="rk-h"><Gauge size={20} aria-hidden="true" />{t('Enough for the tour?')}</h2>
    {#if answer}
      <p class="rk-a" class:tight={verdict.level === 'tight'} class:short={verdict.level === 'short'} data-reicht-answer={verdict.level}>
        {#if verdict.level === 'ok'}<Check size={16} aria-hidden="true" />{:else}<TriangleAlert size={16} aria-hidden="true" />{/if}{answer}
      </p>
    {/if}
    <TourSky {trip} {items} {place} {lights} parts={['light']} bare {onadd} {oncreate} {onhide} />
    {#if power}<PowerLine {trip} {items} />{/if}
    {#if bikeTrip}<FoodLine {trip} {items} />{/if}
  </section>
{/if}

<style>
  .rk {
    display: grid;
    gap: var(--sp-2);
    margin: 0 0 var(--sp-3);
    padding: var(--sp-3);
    background: var(--card, var(--paper));
    border: 1px solid var(--line);
    border-radius: var(--radius);
  }
  .rk h2 {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    margin: 0;
    font-size: var(--fs-card);
  }
  .rk-a {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    margin: 0;
    font-size: var(--fs-small);
    font-weight: 600;
    color: var(--ok);
    overflow-wrap: break-word;
  }
  .rk-a :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .rk-a.tight { color: var(--warn); }
  .rk-a.short { color: var(--bad); }
  .rk :global(.pwl),
  .rk :global(.fl) {
    margin: 0;
  }
</style>
