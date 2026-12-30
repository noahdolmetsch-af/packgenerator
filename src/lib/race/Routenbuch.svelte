<script>
  /**
   * «Routenbuch» (Noah 12.12.2026, `docs/decisions/routenbuch.md`): the places of this race by kilometre. The same shared
   * list as «Along the route» (`race-poi:<id>`, orte/strecke.js): nothing is kept twice, nothing leaves the device. From a
   * kilometre it shows the next food, water and beds, the next comfort hotels for a tired moment and how dense the supply
   * is. Network only on a tap (the same OpenStreetMap request as «Along the route»).
   */
  import { untrack } from 'svelte';
  import { Phone, MapPin, Utensils, Droplets, BedDouble } from '@lucide/svelte';
  import RaceBox from './RaceBox.svelte';
  import { fetchPois, POI_KIND } from './outside.js';
  import { keepRoute, ALL_KM } from '../orte/strecke.js';
  import { openLabel } from './route-lib.js';
  import RoutenbuchEdge from './RoutenbuchEdge.svelte';
  import BookImport from './book/BookImport.svelte';
  import BookBuild from './book/BookBuild.svelte';
  import StarButton from '../orte/StarButton.svelte';
  import StarEdit from '../orte/StarEdit.svelte';
  import { starsQuery } from '../orte/starstore.js';
  import { raceHref } from './parts.js';
  import { stopsOf, stopsAhead, detourKm, comfortAhead, supplyOf, spaHint } from './routenbuch-lib.js';
  import { t, locale, num } from '../i18n.svelte.js';

  let { ctx } = $props();
  // the page is built anew for every race (RaceDetail keys the part), so the id stays the same here
  const id = untrack(() => ctx.trip.id);

  const starQ = starsQuery();
  const stars = $derived($starQ ?? null);
  const total = $derived(Number(ctx.route?.km) || 0);
  const pois = $derived(ctx.pois ?? []);
  const plan = $derived(ctx.plan);
  let km = $state(Math.max(0, Math.round(Number(untrack(() => ctx.race?.currentKm)) || 0)));
  const food = $derived(stopsOf(pois, 'food'));
  const water = $derived(stopsOf(pois, 'water'));
  const beds = $derived(stopsOf(pois, 'sleep'));
  const comfort = $derived(comfortAhead(pois, km, 4));
  const supply = $derived(pois.length ? supplyOf(pois, total) : null);
  const hasStars = $derived(pois.some((p) => p.sub === 'hotel' && 'stars' in p));

  const fmt = (x) => num(Math.round(x * 10) / 10);
  const age = (iso) => (iso ? new Date(iso).toLocaleString(locale(), { dateStyle: 'short', timeStyle: 'short' }) : '');
  const kindName = (k) => t(POI_KIND[k]?.name ?? 'Other stop');
  const nameOf = (p) => p.name || kindName(p.kind);
  const SUB = { hotel: 'Hotel', guest_house: 'Guest house', hostel: 'Hostel', camp_site: 'Campsite', alpine_hut: 'Mountain hut', motel: 'Motel' };
  const subName = (p) => (SUB[p.sub] ? t(SUB[p.sub]) : kindName(p.kind));
  const setKm = (v) => (km = Math.max(0, Math.min(total, Math.round(v * 10) / 10)));
  const hoursOf = (p) => (plan ? openLabel(p.hours, plan.etaOf(p.km)) : null);
  const detour = (p) => (p.offKm * 1000 <= 60 ? t('right on the route') : p.offKm * 1000 > 600 ? t('{m} m off the route, {d} km there and back', { m: Math.round(p.offKm * 1000), d: fmt(detourKm(p)) }) : t('{m} m off the route', { m: Math.round(p.offKm * 1000) }));
  const call = (p) => String(p.phone ?? '').replace(/[^\d+]/g, '');
  const range = (g) => `km ${Math.round(g.from)}–${Math.round(g.to)}`;

  let busy = $state(false);
  let msg = $state('');
  async function load() {
    if (busy) return;
    busy = true;
    msg = '';
    try {
      if (navigator.onLine === false) throw new Error('offline');
      await keepRoute(id, await fetchPois(ctx.pts), { replaceKm: ALL_KM });
    } catch (err) {
      msg = navigator.onLine === false ? t('You are offline. Try again with internet.') : err?.message === 'busy' ? t('The free service is busy. Try again in a minute.') : t('Could not load. Try again later.');
    } finally {
      busy = false;
    }
  }
</script>

{#snippet bookFile()}
  {#if total}
    <section class="rc-box rc-soft" data-bk-make-box>
      <h2 class="rc-h2">{t('Make the route book|buch')}</h2>
      <p class="rc-text">{t('One tap makes the book of this race from its route: height, climbs and time plan at once, then the places along the way from OpenStreetMap, part by part. It stays on this device and works without internet afterwards.|buch')}</p>
      <BookBuild {ctx} />
    </section>
  {/if}
  <section class="rc-box rc-soft" data-bk-offer>
    <h2 class="rc-h2">{total ? t('Or a finished book file|buch') : t('The finished book|buch')}</h2>
    <p class="rc-text">{t('Have a finished route book as a file? Choose it once. The book then opens as a page of its own, with the distance, climb and opening hours of every place. It stays on this device.|buch')}</p>
    <BookImport {id} />
  </section>
{/snippet}

{#if !total}
  <section class="rc-box rc-soft" data-race-noroute>
    <h2 class="rc-h2">{t('Load the route first')}</h2>
    <p class="rc-text">{t('The route book is made from the route: load the GPX file under «Prepare». Then mark places with «Star at places» and send them to the bike computer.')}</p>
    <a class="btn hi" href={raceHref(id, 'prepare')}>{t('To «Prepare»')}</a>
  </section>
  {@render bookFile()}
{:else}
  <!-- Impeccable-Test Rennen F5 (Noah «alle befunde» 29.12.2026): without places the one button «Make the route book» comes first; «Only the places» and the finished file follow quietly -->
  {#if !pois.length}{@render bookFile()}{/if}
  <div class="rc-grid rb-grid">
    <RaceBox id="rb-status" title={pois.length ? t('Route book') : t('Only the places|buch')} what="Makes a book by kilometre from the route of this race." why="At every kilometre you see what comes next: food, water, a bed and a comfort hotel." from="The places of «Along the route» (OpenStreetMap); they stay on this device.">
      {#if pois.length}
        <p class="rc-text" data-rb-state>{t('{n} places along {km} km.', { n: num(pois.length), km: Math.round(total) })} {ctx.osmAt ? t('Places from {at}', { at: age(ctx.osmAt) }) : ''}</p>
        {#if !hasStars}<p class="rc-note">{t('For stars and spa of the hotels, load the places once more.')}</p>{/if}
      {:else}
        <p class="rc-empty">{t('No places loaded yet. Load them once, then the book works without internet, and you can mark places with «Star at places».')}</p>
      {/if}
      <div class="rc-acts">
        <button type="button" class="btn" onclick={load} disabled={busy} data-rb-load><MapPin size={20} aria-hidden="true" /> {busy ? t('Loading…') : pois.length ? t('Load places again') : t('Load places from OpenStreetMap')}</button>
      </div>
      {#if msg}<p class="rc-warn" role="status" data-rb-msg>{msg}</p>{/if}
    </RaceBox>

    {#if pois.length}
      <RaceBox id="rb-where" title={t('Where am I?')} what="Type the kilometre and see the next food, water and beds with distance and detour." why="In the race you do not have to search." from="The same places, no internet needed.">
        <div class="rb-km" data-rb-km>
          <button type="button" class="btn sm" onclick={() => setKm(km - 10)}>−10</button>
          <button type="button" class="btn sm" onclick={() => setKm(km - 1)}>−1</button>
          <input class="rb-in" type="number" inputmode="decimal" step="0.1" min="0" max={total} value={km} aria-label={t('Kilometre')} onchange={(e) => setKm(Number(e.currentTarget.value) || 0)} />
          <button type="button" class="btn sm" onclick={() => setKm(km + 1)}>+1</button>
          <button type="button" class="btn sm" onclick={() => setKm(km + 10)}>+10</button>
          <span class="rc-note">km</span>
        </div>
        <input class="rb-range" type="range" min="0" max={total} step="0.1" value={km} oninput={(e) => setKm(Number(e.currentTarget.value))} aria-label={t('Kilometre')} />
        {#each [{ key: 'food', list: food, n: 5, title: t('Food: next 5'), Icon: Utensils }, { key: 'water', list: water, n: 3, title: t('Water: next 3'), Icon: Droplets }, { key: 'sleep', list: beds, n: 3, title: t('Beds: next 3'), Icon: BedDouble }] as g (g.key)}
          {@const next = stopsAhead(g.list, km, g.n)}
          <h3 class="rb-h"><g.Icon size={16} aria-hidden="true" /> {g.title}</h3>
          {#if next.length === 0}
            <p class="rc-warn">{t('Nothing more until the end of the route.')}</p>
          {:else}
            {#if next[0].km - km > 10}<p class="rc-warn" data-rb-far={g.key}>{t('The next one is {d} km away. Take supplies.', { d: fmt(next[0].km - km) })}</p>{/if}
            <ul class="rc-list">
              {#each next as s (s.km + s.lead.id)}
                {@const h = g.key === 'food' ? hoursOf(s.lead) : null}
                <li class="rc-row" data-rb-stop={g.key}>
                  <div class="rb-d">+{fmt(s.km - km)} km</div>
                  <div class="rc-row-main">
                    <b>{nameOf(s.lead)}</b>
                    <small>{subName(s.lead)} · {detour(s.lead)}{s.m.length > 1 ? ` · ${t('+{n} more here', { n: s.m.length - 1 })}` : ''}</small>
                    {#if h && h.key !== 'Hours unknown'}<small class:rc-ok={h.tone === 'ok'} class:rc-warn={h.tone === 'warn'}>{t(h.key, h.vars)}</small>{/if}
                    <StarEdit place={s.lead} value={stars} />
                  </div>
                  {#if g.key === 'sleep' && call(s.lead)}<a class="rc-icon" href="tel:{call(s.lead)}" aria-label={t('Call {name}', { name: nameOf(s.lead) })}><Phone size={20} aria-hidden="true" /></a>{/if}
                  <StarButton place={s.lead} value={stars} />
                </li>
              {/each}
            </ul>
          {/if}
        {/each}
      </RaceBox>

      <RaceBox id="rb-comfort" title={t('Too tired? Comfort hotels')} what="Shows the next hotels with more comfort: stars, spa or their own website." why="When you want to give up, you see where a real bed waits." from="OpenStreetMap; stars only where someone entered them there.">
        {#if comfort.length === 0}
          <p class="rc-empty">{t('No hotel in reach until the end of the route.')}</p>
        {:else}
          <ul class="rc-list">
            {#each comfort as p (p.id)}
              <li class="rc-row" data-rb-comfort={p.tier}>
                <div class="rb-d">+{fmt(p.km - km)} km</div>
                <div class="rc-row-main">
                  <b>{nameOf(p)}</b>
                  <small>
                    {p.tier === 3 ? t('Luxury suspected') : p.tier === 2 ? t('Comfort') : t('Simpler, only a bed')}{#if p.stars}{' '}· {'★'.repeat(p.stars)}{/if}{#if spaHint(p)}{' '}· {t('Spa or wellness (name or tag)')}{/if} · {detour(p)}
                  </small>
                  <StarEdit place={p} value={stars} />
                </div>
                {#if call(p)}<a class="rc-icon" href="tel:{call(p)}" aria-label={t('Call {name}', { name: nameOf(p) })}><Phone size={20} aria-hidden="true" /></a>{/if}
                {#if p.web}<a class="btn sm" href={/^https?:/.test(p.web) ? p.web : `https://${p.web}`} target="_blank" rel="noopener noreferrer">{t('Website')}</a>{/if}
                <StarButton place={p} value={stars} />
              </li>
            {/each}
          </ul>
        {/if}
        <p class="rc-note">{t('The rating is a hint from OpenStreetMap, not a verdict. Whether a room is free, a call tells you.')}</p>
      </RaceBox>

      <RoutenbuchEdge {ctx} value={stars} {food} {water} {total} />

      {#if supply}
        <RaceBox id="rb-supply" title={t('Supply at a glance')} what="Shows for how much of the route the next stop is within 10 km." why="You see where you need supplies." from="The same places.">
          <ul class="rc-list" data-rb-supply>
            <li class="rc-row"><div class="rc-row-main"><b>{t('Food: {p} %', { p: supply.food })}</b><small>{t('next stop within 10 km')}</small></div></li>
            <li class="rc-row"><div class="rc-row-main"><b>{t('Water: {p} %', { p: supply.water })}</b><small>{t('next water within 10 km')}</small></div></li>
            <li class="rc-row"><div class="rc-row-main"><b>{t('Beds: {p} %', { p: supply.sleep })}</b><small>{t('next bed within 10 km')}</small></div></li>
            <li class="rc-row"><div class="rc-row-main"><b>{t('Comfort hotels: {p} %', { p: supply.comfort })}</b><small>{t('at least 3 within 50 km')}</small></div></li>
          </ul>
          {#if supply.foodGaps.length}<p class="rc-warn">{t('Longest stretches without food: {list}. Take supplies there.', { list: supply.foodGaps.map(range).join(', ') })}</p>{/if}
          {#if supply.waterGaps.length}<p class="rc-warn">{t('Longest stretches without water: {list}.', { list: supply.waterGaps.map(range).join(', ') })}</p>{/if}
          {#if supply.comfortGaps.length}<p class="rc-note">{t('No comfort hotel on: {list}.', { list: supply.comfortGaps.map(range).join(', ') })}</p>{/if}
        </RaceBox>
      {/if}
    {/if}
  </div>
  {#if pois.length}{@render bookFile()}{/if}
{/if}

<style>
  .rb-grid {
    align-items: start;
  }
  .rb-km {
    display: flex;
    gap: 0.35rem;
    align-items: center;
    flex-wrap: wrap;
  }
  .rb-in {
    width: 5.5rem;
    padding: 0.4rem;
    border: 1px solid var(--line-strong);
    border-radius: 8px;
    font: inherit;
    text-align: center;
  }
  .rb-range {
    width: 100%;
    margin: 0.5rem 0;
  }
  .rb-h {
    display: flex;
    gap: 0.35rem;
    align-items: center;
    font-size: var(--fs-body);
    margin: 0.8rem 0 0.2rem;
  }
  .rb-d {
    min-width: 4.2rem;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
</style>
