<script>
  /**
   * «Where am I?» of the book (Noah 13.12.2026 «1a»): type the kilometre (or push the slider, or tap −10 −1 +1 +10) and see, in this order, the next
   * 5 food stops, 3 fountains, 3 beds, 2 workshops, the nearest stations (the way out) and the next 5 comfort hotels with distance, climb,
   * detour, opening times and phone. «I arrive» keeps the places out that are surely closed at that time of day; «more places beside the route»
   * adds the ones filled in where nothing is near. The same look and the same calculation as the first book.
   */
  import { Minus, Plus } from '@lucide/svelte';
  import BookRow from './BookRow.svelte';
  import { starsQuery } from '../../orte/starstore.js';
  import { eleAt, nextClimb, ahead, warnOf, refillAt, stationsNear, comfortAhead, nextGap } from '../../routenbuch/book.js';
  import { t, num } from '../../i18n.svelte.js';

  let { book, km = $bindable(0) } = $props();
  const starQ = starsQuery();
  const stars = $derived($starQ ?? null);
  const fmt = (x) => num(Math.round(x * 10) / 10);
  let slot = $state('egal');
  let wide = $state(true);
  const setKm = (v) => (km = Math.max(book.k0, Math.min(book.k1, Math.round((Number(v) || 0) * 10) / 10)));
  const SLOT = $derived([
    ['egal', t('any time (show all)|buch')],
    ['wf', t('Mon–Fri early (06:30)|buch')],
    ['wm', t('Mon–Fri noon (12:30)|buch')],
    ['wa', t('Mon–Fri evening (19:30)|buch')],
    ['sp', t('late evening (22:00)|buch')],
    ['nt', t('in the middle of the night (1–4)|buch')],
    ['sa', t('Saturday noon|buch')],
    ['so', t('Sunday noon|buch')],
    ['sf', t('Sunday early (07:30)|buch')],
  ]);
  const ele = $derived(eleAt(book, km));
  const climb = $derived(nextClimb(book, km));
  const food = $derived(ahead(book, 'food', km, 5, slot, wide));
  const water = $derived(ahead(book, 'water', km, 3, slot, wide));
  const beds = $derived(ahead(book, 'sleep', km, 3, slot, wide));
  const shelter = $derived(ahead(book, 'sleep', km, 1, slot, wide, true));
  const bike = $derived(ahead(book, 'bike', km, 2, slot, wide));
  const stations = $derived(stationsNear(book, km, 2));
  const comfort = $derived(comfortAhead(book, km, 5, wide));
  const refill = $derived(refillAt(book, km));
  const gap = $derived(nextGap(book, km, slot));
  const warn = (list, limit) => warnOf(list, km, limit, book.k1);
  const fw = $derived(warn(food, 10));
  const ww = $derived(warn(water, 10));
  const bw = $derived(warn(beds, 15));
</script>

{#snippet warning(w, what)}
  {#if w?.none}<p class="bk-warn" role="status">{t('Until the end of the route (km {km}) no {what} comes any more in the data.|buch', { km: fmt(book.k1), what })}</p>
  {:else if w?.far}<p class="bk-warn" role="status">{t('Careful: the first {what} only in {d} km. Take supplies.|buch', { d: fmt(w.far), what })}</p>{/if}
{/snippet}

<section class="bk-card bk-km" data-bk-km-box>
  <div class="bk-kmrow">
    <button type="button" class="btn" onclick={() => setKm(km - 10)} aria-label={t('10 km back|buch')} data-bk-step="-10">−10</button>
    <button type="button" class="btn" onclick={() => setKm(km - 1)} aria-label={t('1 km back|buch')} data-bk-step="-1"><Minus size={16} aria-hidden="true" /></button>
    <input class="bk-in" type="number" inputmode="decimal" step="0.1" min={book.k0} max={book.k1} value={km} aria-label={t('Kilometre of the race|buch')} onchange={(e) => setKm(e.currentTarget.value)} data-bk-km-input />
    <button type="button" class="btn" onclick={() => setKm(km + 1)} aria-label={t('1 km ahead|buch')} data-bk-step="1"><Plus size={16} aria-hidden="true" /></button>
    <button type="button" class="btn" onclick={() => setKm(km + 10)} aria-label={t('10 km ahead|buch')} data-bk-step="10">+10</button>
    <span class="bk-unit">km</span>
  </div>
  <input class="bk-range" type="range" min={book.k0} max={book.k1} step="0.1" value={km} oninput={(e) => setKm(e.currentTarget.value)} aria-label={t('Kilometre of the race|buch')} data-bk-range />
  <p class="bk-where" data-bk-where>
    {t('Height here about {m} m.|buch', { m: num(Math.round(ele)) })}
    {#if climb}{' '}{t('Next climb: {name} from km {from}, {gain} m up to {top} m (average {avg} %, steepest km {max} %).|buch', { name: climb.name || t('Climb|buch'), from: fmt(Math.max(climb.k0, km)), gain: num(climb.gain), top: num(climb.e1), avg: fmt(climb.avg), max: fmt(climb.max) })}{:else}{' '}{t('Next climb: none any more.|buch')}{/if}
  </p>
  <label class="bk-field">{t('I arrive:|buch')}
    <select bind:value={slot} data-bk-slot>
      {#each SLOT as [k, name] (k)}<option value={k}>{name}</option>{/each}
    </select>
  </label>
  <label class="bk-check"><input type="checkbox" bind:checked={wide} data-bk-wide /> {t('also show places further off the route (detour up to 2.5 km food, 1.5 km water, 4 km hotels)|buch')}</label>
</section>

{#if book.meta.auto && book.meta.auto.done.length < book.meta.auto.total}
  <p class="bk-warn" role="status" data-bk-partial-note>{t('The places are not all loaded yet ({n} of {m} parts). Under «Info» you can load the rest.|buch', { n: num(book.meta.auto.done.length), m: num(book.meta.auto.total) })}</p>
{/if}

{#if gap}
  <p class="bk-warn" role="status" data-bk-gapwarn>{gap.which === 'any' ? t('In {d} km a gap of {len} km begins without food and water (to km {to}, about {m} m up). Take supplies.|buch', { d: fmt(gap.from - km), len: fmt(gap.dist), to: fmt(gap.to), m: num(Math.round(gap.up / 50) * 50) }) : t('In {d} km a gap of {len} km begins without a shop or bakery (to km {to}, about {m} m up). Stock up before.|buch', { d: fmt(gap.from - km), len: fmt(gap.dist), to: fmt(gap.to), m: num(Math.round(gap.up / 50) * 50) })}</p>
{/if}

<section class="bk-card bk-food" aria-labelledby="bk-h-food" data-bk-sec="food">
  <h2 id="bk-h-food">{t('Food and shopping: next 5|buch')}{#if slot !== 'egal'}{' '}<small class="bk-hint">({t('only places that are not surely closed then|buch')})</small>{/if}</h2>
  {@render warning(fw, t('food stop|buch'))}
  <ul class="bk-list">{#each food as c (c.lead.id)}<BookRow {book} p={c.lead} more={c.m.slice(1)} {km} {slot} status={slot === 'egal' ? '' : c.st} {stars} />{/each}</ul>
</section>

<section class="bk-card bk-water" aria-labelledby="bk-h-water" data-bk-sec="water">
  <h2 id="bk-h-water">{t('Water: next 3|buch')}</h2>
  {@render warning(ww, t('fountain|buch'))}
  <ul class="bk-list">{#each water as c (c.lead.id)}<BookRow {book} p={c.lead} more={c.m.slice(1)} {km} {slot} {stars} />{/each}</ul>
  {#if refill}<p class="bk-note">{t('Instead: let a shop or restaurant fill the bottle, km {km} ({name}), +{d} km.|buch', { km: fmt(refill.km), name: refill.lead.name || refill.lead.sub, d: fmt(refill.km - km) })}</p>{/if}
  <p class="bk-note">{t('Cemeteries often have a tap too.|buch')}</p>
</section>

<section class="bk-card bk-sleep" aria-labelledby="bk-h-sleep" data-bk-sec="sleep">
  <h2 id="bk-h-sleep">{t('Sleeping: next 3|buch')}</h2>
  {@render warning(bw, t('place to sleep|buch'))}
  <ul class="bk-list">{#each beds as c (c.lead.id)}<BookRow {book} p={c.lead} more={c.m.slice(1)} {km} {slot} status={slot === 'egal' ? '' : c.st} {stars} />{/each}</ul>
  {#if shelter.length}
    <p class="bk-note">{t('Emergency bed (shelter, not guaranteed):|buch')}</p>
    <ul class="bk-list">{#each shelter as c (c.lead.id)}<BookRow {book} p={c.lead} more={c.m.slice(1)} {km} {stars} />{/each}</ul>
  {/if}
  <p class="bk-note">{t('Call the room first: check-in after 21:00 is often not possible.|buch')}</p>
</section>

<section class="bk-card bk-bike" aria-labelledby="bk-h-bike" data-bk-sec="bike">
  <h2 id="bk-h-bike">{t('Bike: next 2 workshops and pumps|buch')}</h2>
  {#if bike.length}<ul class="bk-list">{#each bike as c (c.lead.id)}<BookRow {book} p={c.lead} more={c.m.slice(1)} {km} {slot} status={slot === 'egal' ? '' : c.st} {stars} />{/each}</ul>{:else}<p class="bk-note">{t('None in the next kilometres.|buch')}</p>{/if}
</section>

{#if stations.length}
  <section class="bk-card" aria-labelledby="bk-h-out" data-bk-sec="out">
    <h2 id="bk-h-out">{t('Way out: nearest stations|buch')}</h2>
    <ul class="bk-list">{#each stations as p (p.id)}<BookRow {book} {p} {km} back={p.km < km} {stars} />{/each}</ul>
  </section>
{/if}

<section class="bk-card bk-sleep" aria-labelledby="bk-h-comfort" data-bk-sec="comfort">
  <h2 id="bk-h-comfort">{t('Too tired? Comfort hotels: next 5|buch')}</h2>
  {#if comfort.length}<ul class="bk-list">{#each comfort as p (p.id)}<BookRow {book} {p} {km} variant="comfort" {stars} />{/each}</ul>{:else}<p class="bk-note">{t('None any more until the end of the route.|buch')}</p>{/if}
  <p class="bk-note">{t('After a shower and a real bed everything looks different.|buch')}</p>
</section>

<style>
  .bk-card { min-width: 0; margin: var(--sp-3) 0; padding: var(--sp-3) var(--sp-4); border: 1px solid var(--line); border-radius: var(--r-3); background: var(--card); }
  .bk-food, .bk-water, .bk-sleep, .bk-bike { border-left: 5px solid var(--bk-c); }
  .bk-food { --bk-c: var(--l2); }
  .bk-water { --bk-c: var(--l3); }
  .bk-sleep { --bk-c: var(--l4); }
  .bk-bike { --bk-c: var(--l1); }
  h2 { margin: 0 0 var(--sp-2); font-size: var(--fs-h3); }
  .bk-food h2 { color: var(--ink); }
  .bk-hint { color: var(--ink-3); font-weight: 400; font-size: var(--fs-small); }
  .bk-kmrow { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .bk-in { width: 6.5rem; min-height: var(--tap); padding: 0 var(--sp-2); border: 1px solid var(--line-strong); border-radius: var(--r-2); background: var(--card); color: var(--ink); font: inherit; font-size: var(--fs-section); font-weight: 700; box-sizing: border-box; }
  .bk-unit { color: var(--ink-3); }
  .bk-range { width: 100%; margin: var(--sp-3) 0 var(--sp-2); }
  .bk-where { margin: var(--sp-2) 0; color: var(--ink-3); font-size: var(--fs-small); }
  .bk-field { display: grid; gap: 4px; margin: var(--sp-2) 0; font-size: var(--fs-body); }
  .bk-field select { min-height: var(--tap); padding: 0 var(--sp-2); border: 1px solid var(--line-strong); border-radius: var(--r-2); background: var(--card); color: var(--ink); font: inherit; max-width: 100%; }
  .bk-check { display: flex; align-items: flex-start; gap: var(--sp-2); font-size: var(--fs-small); }
  .bk-list { margin: 0; padding: 0; list-style: none; }
  .bk-warn { margin: var(--sp-2) 0; padding: var(--sp-2) var(--sp-3); border: 1px solid var(--warn); border-radius: var(--r-2); background: var(--warn-soft); color: var(--ink); font-size: var(--fs-small); }
  .bk-note { margin: var(--sp-2) 0 0; color: var(--ink-3); font-size: var(--fs-small); }
</style>
