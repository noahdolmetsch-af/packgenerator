<script>
  /**
   * «Was hattest du an?» (Noah «1-5a» 01.01.2027, docs/decisions/kleider-nach-fahrt.md): the clothes of a ride, noted after the ride,
   * straight from the wardrobe. Part «Gepäck» of the page of a tour.
   *   - «Angehabt»: the worn pieces by place, head to feet; a tap (or «Replace with …» in the menu) swaps a piece for another of
   *     the same place and layer (the window «Swap» of the packing list), «Delete» takes it off the list, each with Undo.
   *   - «In der Tasche dabei»: pieces of the list that were not worn; only these can be «not used» (what you wear you have used).
   *   - The start: the list of the tour, else the clothes of the last ride in similar weather («Fits»: one tap); a ride that is no trip yet
   *     becomes one when you save, like «Enter the gear». «What was missing?» with pieces of the wardrobe stands in TourGear.svelte.
   * d: the tour (tourdata.js loadTour); name: its name.
   */
  import { liveQuery } from 'dexie';
  import { Shirt, Plus, Check, ArrowLeftRight, Backpack } from '@lucide/svelte';
  import { db } from '../../db.js';
  import { t, tn, nameOf } from '../../i18n.svelte.js';
  import { localDay } from '../../localday.js';
  import ItemMenu from '../../ui/ItemMenu.svelte';
  import ActionRow from '../../ui/ActionRow.svelte';
  import SwapSheet from '../../pack/SwapSheet.svelte';
  import KleiderWahl from './KleiderWahl.svelte';
  import { offerDone } from '../../ui/rename.svelte.js';
  import { SWAP_MEMORY, rememberSwap, tripRange, tripRain } from '../../swap.js';
  import { isClothing, tempRange } from '../../wardrobe.js';
  import { clothesOn, byZone, zoneName, similarClothes, withClothes, swapWorn, takeOff, missedChoices, setEntries, restoreEntries } from '../kleider.js';
  import { setMark, packTour, tripFromActs } from '../tourgear.js';
  import { tourHref } from '../tour.js';
  import { dates } from '../../review/fmt.js';

  let { d, name = '' } = $props();
  const today = localDay();

  const trip = $derived(d.kind === 't' ? d.trip : null);
  // a ride that is part of a planned trip keeps its gear with that trip (TourGear says so); a planned trip has «Am Körper» in Pack
  const partTrip = $derived(d.kind !== 't' && d.partOf?.href?.includes('t%3A'));
  const show = $derived(!(d.kind === 't' && d.state === 'plan') && !partTrip && !trip?.skipped);
  const items = $derived(d.items ?? []);
  const byId = $derived(Object.fromEntries(items.map((i) => [i.id, i])));
  const tripsQ = liveQuery(() => db.trips.toArray());
  const memQ = liveQuery(() => db.settings.get(SWAP_MEMORY));

  // the weather of the ride: the trip's own, else the one kept with its activities
  const weather = $derived(d.acts.map((a) => a.weather).find((w) => w?.days?.length) ?? null);
  const target = $derived(trip ?? tripFromActs(d.acts, { name, kind: d.row?.kind ?? 'bike', weather }));
  const range = $derived(tripRange(target));
  const rain = $derived(tripRain(target));
  const weatherLine = $derived(range ? t('trip weather {range}, {rain}', { range: range.min === range.max ? `${range.min}°` : `${range.min}–${range.max}°`, rain: rain === 'wet' ? t('rain') : t('dry') }) : '');

  /* ---- the list: the tour's own once it has worn clothes, else a draft that starts with the suggestion ---- */
  const baseEntries = $derived(trip?.entries ?? []);
  const live = $derived(clothesOn(baseEntries, byId));
  const suggest = $derived(similarClothes(target, $tripsQ ?? [], byId, { self: trip?.id ?? null, today }));
  let draft = $state(null); // { worn, bag }: ids, while the list is not saved
  const drafting = $derived(draft !== null || !live.worn.length);
  const start = $derived(draft ?? { worn: suggest?.worn ?? [], bag: [...new Set([...live.bag.map((r) => r.item.id), ...(suggest?.bag ?? [])])] });
  const rest = $derived(baseEntries.filter((e) => !(byId[e.itemId] && isClothing(byId[e.itemId]))));
  const entries = $derived(drafting ? withClothes(rest, start, byId) : baseEntries);
  const rows = $derived(clothesOn(entries, byId));
  const view = $derived({ ...target, entries });
  const wardrobeHref = $derived(trip ? `#/wardrobe/trip/${encodeURIComponent(trip.id)}` : '#/wardrobe');
  const unusedOf = (id) => d.debrief?.items?.[id] ?? null;
  const offered = $derived(drafting && suggest && draft === null);

  let swapping = $state(null); // a row of rows.worn
  let choosing = $state(null); // 'body' | 'bag'
  const choices = $derived(choosing ? missedChoices(view, items, []) : []);

  async function apply(next, text, extra = null) {
    if (drafting) {
      const c = clothesOn(next, byId);
      draft = { worn: c.worn.map((r) => r.item.id), bag: c.bag.map((r) => r.item.id) };
      return;
    }
    const before = await setEntries(db, trip.id, next);
    offerDone(text, async () => {
      await restoreEntries(db, before);
      await extra?.();
    });
  }
  async function pickSwap(row, to) {
    const mem = (await db.settings.get(SWAP_MEMORY)) ?? null;
    await db.settings.put({ key: SWAP_MEMORY, value: rememberSwap(mem?.value, to, range?.min ?? null) });
    await apply(swapWorn(entries, row.item.id, to), t('{new} instead of {old}', { new: nameOf(byId[to]), old: nameOf(row.item) }), () => (mem ? db.settings.put(mem) : db.settings.delete(SWAP_MEMORY)));
  }
  const off = (row) => apply(takeOff(entries, row.item.id), t('«{name}» is off the list.', { name: nameOf(row.item) }));
  const add = (id) => apply(withClothes(entries, choosing === 'bag' ? { bag: [id] } : { worn: [id] }, byId), t('«{name}» is on the list.', { name: nameOf(byId[id]) }));
  const wear = (row) => apply(withClothes(entries, { worn: [row.item.id] }, byId), t('«{name}» was worn.', { name: nameOf(row.item) }));
  const mark = (row) => trip && setMark(db, trip, row.item.id, unusedOf(row.item.id) === 'unused' ? 'used' : 'unused');

  async function save() {
    const worn = rows.worn.map((r) => r.item.id);
    const bag = rows.bag.map((r) => r.item.id);
    if (trip) {
      const before = await setEntries(db, trip.id, entries);
      draft = null;
      offerDone(t('Clothes saved.'), () => restoreEntries(db, before));
      return;
    }
    const bike = (d.bikes ?? []).find((b) => b.id === d.row?.bikeId) ?? null;
    const res = await packTour(db, d, [...worn, ...bag], { name, bike, kind: d.row?.kind ?? 'bike', km: d.row?.km ?? null, worn, bag });
    draft = null;
    location.hash = tourHref(`t:${res.tripId}`);
    offerDone(t('Clothes saved. The ride is now a trip with a packing list.'), async () => {
      await res.undo();
      location.hash = tourHref(d.key);
    });
  }

  const CLASS = { warm: 'warm|temp', mittel: 'medium|temp', kalt: 'cold|temp' };
  const tr = (s, v) => t(s, v);
  const range0 = (i) => (typeof i.tempMin === 'number' && typeof i.tempMax === 'number' ? `${i.tempMin}–${i.tempMax}°` : tempRange(i.tempMin, i.tempMax, tr) || (i.tempClass ? t(CLASS[i.tempClass] ?? i.tempClass) : ''));
  const LN = { base: 1, mid: 2, outer: 3, accessory: 4 };
</script>

{#if show}
  <section class="card pad kl" id="tour-kleider" aria-labelledby="kl-h" data-tour-kleider data-kl-mode={drafting ? 'draft' : 'live'}>
    <div class="kh">
      <h3 class="h3" id="kl-h"><Shirt size={16} aria-hidden="true" />{t('What did you wear?')}</h3>
      {#if weatherLine}<p class="tp-muted tp-small" data-kl-weather>{weatherLine}</p>{/if}
    </div>
    {#if offered}
      <p class="sg tp-small" data-kl-suggest>{t('Suggestion: the clothes of «{name}» ({day}), in similar weather.', { name: suggest.trip.title || t('Tour'), day: dates(suggest.trip.startDate) })}</p>
    {/if}

    {#if rows.worn.length}
      {#each byZone(rows.worn) as g (g.zone)}
        <h4 class="zl">{t(zoneName(g.zone))}</h4>
        <ul class="kr">
          {#each g.rows as r (r.item.id)}
            {@const was = r.entry.swappedFrom ? byId[r.entry.swappedFrom] : null}
            <li data-kl-worn={r.item.id}>
              <ItemMenu name={nameOf(r.item)} verbs={{ replace: { run: () => (swapping = r), explain: 'Put another piece of the same place and layer in its place' }, remove: { run: () => off(r), explain: 'Take it off the list of this ride, with Undo' } }}>
                <button type="button" class="kb" onclick={() => (swapping = r)} aria-label={t('Swap {name}', { name: nameOf(r.item) })}>
                  <span class="dot" style="background: var(--l{LN[r.layer] ?? 4})" aria-hidden="true"></span>
                  <span class="nm">{nameOf(r.item)}{#if was}<small class="was">{t('instead of {name}', { name: nameOf(was) })}</small>{:else if range0(r.item)}<small class="num">{range0(r.item)}</small>{/if}</span>
                  <ArrowLeftRight size={16} aria-hidden="true" />
                </button>
              </ItemMenu>
            </li>
          {/each}
        </ul>
      {/each}
    {:else}
      <p class="tp-muted" data-kl-empty>{t('Nothing entered yet. «Add a piece» chooses from your wardrobe.')}</p>
    {/if}

    {#if rows.bag.length}
      <h4 class="zl">{t('In the bag|group')}</h4>
      <ul class="kr" data-kl-bag>
        {#each rows.bag as r (r.item.id)}
          {@const st = unusedOf(r.item.id)}
          <li data-kl-bagrow={r.item.id} data-mark={st ?? 'used'}>
            <ItemMenu name={nameOf(r.item)} verbs={{ remove: { run: () => off(r), explain: 'Take it off the list of this ride, with Undo' } }} extra={[{ name: t('I wore it'), explain: t('It was on the body, not in the bag'), icon: Shirt, run: () => wear(r) }]}>
              <span class="kb plain">
                <span class="dot" style="background: var(--l{LN[r.layer] ?? 4})" aria-hidden="true"></span>
                <span class="nm">{nameOf(r.item)}</span>
                {#if !drafting && trip}<button type="button" class="chip" aria-pressed={st === 'unused'} onclick={() => mark(r)} data-kl-unused={r.item.id}>{st === 'broken' ? t('Broken') : t('Not used')}</button>{/if}
              </span>
            </ItemMenu>
          </li>
        {/each}
      </ul>
      {#if !drafting}<p class="tp-muted tp-small">{t('Only what stayed in the bag can be «not used»: what you wear, you have used. It comes back the next time you pack.')}</p>{/if}
    {/if}

    <ActionRow class="ka">
      {#if drafting && rows.worn.length}
        <button type="button" class="btn hi" onclick={save} data-kl-save><Check size={16} aria-hidden="true" />{offered ? t('Fits|suggestion') : t('Save')}</button>
        <button type="button" class="btn" onclick={() => (choosing = 'body')} data-kl-add><Plus size={16} aria-hidden="true" />{t('Add a piece')}</button>
      {:else}
        <button type="button" class="btn" onclick={() => (choosing = 'body')} data-kl-add><Plus size={16} aria-hidden="true" />{t('Add a piece')}</button>
        <button type="button" class="btn" onclick={() => (choosing = 'bag')} data-kl-addbag><Backpack size={16} aria-hidden="true" />{t('In the bag')}</button>
      {/if}
    </ActionRow>
    <p class="tp-small foot">
      {#if drafting && rows.worn.length}<button type="button" class="btn btn-link" onclick={() => (choosing = 'bag')} data-kl-addbag><Backpack size={14} aria-hidden="true" />{t('In the bag')}</button>{/if}
      <a class="btn btn-link" href={wardrobeHref} data-kl-wardrobe>{t('Wardrobe|open')}</a>
    </p>
  </section>

  {#if swapping}
    <SwapSheet trip={view} item={swapping.item} {items} memory={$memQ?.value ?? {}} {range} {rain} {wardrobeHref} places={[]} onpick={(to) => pickSwap(swapping, to)} ontakeoff={() => off(swapping)} onmove={() => {}} onclose={() => (swapping = null)} />
  {/if}
  {#if choosing}
    <KleiderWahl rows={choices} title={choosing === 'bag' ? t('A piece in the bag') : t('A piece you wore')} text={t('From your wardrobe. What fits the weather comes first.')} onpick={add} onclose={() => (choosing = null)} />
  {/if}
{/if}

<style>
  .kl {
    margin: 0 0 12px;
  }
  .kh {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 2px 12px;
  }
  .kh .h3 {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
  }
  .kh p {
    margin: 0;
  }
  .sg {
    margin: 8px 0 0;
    color: var(--ink-2);
  }
  .zl {
    margin: 12px 0 2px;
    color: var(--ink-3);
    font: 600 var(--fs-tiny) / 1.3 var(--font-body);
  }
  .kr {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .kr li {
    border-top: 1px solid var(--line);
  }
  .kr li:first-child {
    border-top: 0;
  }
  .kr :global(.im) {
    display: flex;
    width: 100%;
  }
  .kb {
    display: flex;
    flex: 1;
    align-items: center;
    gap: 10px;
    min-width: 0;
    min-height: var(--row);
    padding: 4px 4px;
    border: 0;
    border-radius: 8px;
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .kb.plain {
    cursor: default;
  }
  @media (hover: hover) {
    .kb:not(.plain):hover {
      background: var(--paper-2);
    }
  }
  .kb:focus-visible {
    outline: 3px solid var(--hi);
    outline-offset: 2px;
  }
  .dot {
    flex: none;
    width: 9px;
    height: 9px;
    border-radius: 50%;
  }
  .nm {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    flex: 1;
    min-width: 0;
    overflow-wrap: break-word;
    font-weight: 500;
  }
  .nm small {
    color: var(--ink-3);
    font-weight: 400;
    font-size: var(--fs-small);
  }
  .nm .was {
    color: var(--badge-ink);
  }
  .chip {
    flex: none;
    min-height: var(--tap);
    padding: 0 12px;
    border: 1px solid var(--line-strong);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    border-color: var(--hi);
    background: var(--hi-soft);
    font-weight: 600;
  }
  :global(.ka) {
    margin-top: 12px;
  }
  .foot {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 14px;
    margin: 6px 0 0;
  }
</style>
