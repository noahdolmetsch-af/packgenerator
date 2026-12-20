<script>
  /**
   * «Ersatzplan» (Noah «1a 2a 3a 4b 5b» 20.12.2026, `docs/decisions/ersatzplan-nacht.md`): a closed box under «Hotels for tonight» that opens by itself when no hotel is in reach.
   * 1 · look further: the known places around the evening target and a live search around your position; 2 · the train: the nearest station with the next train home;
   * 3 · the last resort: a search of beds on Booking.com or Google Maps in the browser. The app books nothing; a link sends your position (about 100 m exact) only on a tap.
   * Props: ctx (the race), target ({ km, at }), km (your km), now, open (opens by default).
   */
  import { Phone, TrainFront, Search, ExternalLink, Info, Tent, Bed, House, Hotel, Mountain } from '@lucide/svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../../db.js';
  import { t, tn, num } from '../../i18n.svelte.js';
  import { pointAt } from '../race.js';
  import { telOf } from '../sleep.js';
  import { nextTrain } from '../outside.js';
  import { localDay } from '../../localday.js';
  import KlappZeile from '../../ui/KlappZeile.svelte';
  import { bedsAround, nearestStation, liveBeds, bookingUrl, mapsUrl, LIVE_M } from '../ersatz.js';

  let { ctx, target, km = 0, now = Date.now(), open = false } = $props();

  // the box owns its open state: `open` only opens it when it turns true (no hotel in reach), a tap of the person is never undone by the clock's tick
  let isOpen = $state(false);
  let wasWanted = false;
  $effect(() => {
    const want = !!open;
    if (want && !wasWanted) isOpen = true;
    wasWanted = want;
  });

  const here = $derived(ctx.pts?.length > 1 ? pointAt(ctx.pts, km) : null);
  const wide = $derived(bedsAround({ pois: ctx.pois ?? [], target, km }));
  const station = $derived(nearestStation(ctx.pois ?? [], km));
  const homeQ = liveQuery(() => db.settings.get('homePlace'));
  const home = $derived.by(() => {
    const v = $homeQ?.value;
    return v && v.name && Number.isFinite(Number(v.lat)) ? v : null;
  });

  const KIND = { hotel: 'Hotel|poi', guest_house: 'Guest house', hostel: 'Hostel', holiday: 'Holiday flat', hut: 'Mountain hut|poi', camp: 'Campsite', bivouac: 'Bivouac' };
  const ICON = { hotel: Hotel, guest_house: Bed, hostel: Bed, holiday: House, hut: House, camp: Tent, bivouac: Mountain };
  const knownKind = (p) => (['camp_site', 'campground', 'caravan_site'].includes(p.sub) ? 'camp' : p.sub === 'guest_house' ? 'guest_house' : p.sub === 'hostel' ? 'hostel' : 'hotel');
  const awayText = (a) => (a === 0 ? t('at the evening target') : a < 0 ? t('{km} km before the evening target', { km: num(Math.round(-a)) }) : t('{km} km after the evening target', { km: num(Math.round(a)) }));

  // 1 · the live search
  let live = $state.raw(null); // { items } | { error }
  let busy = $state(false);
  async function search() {
    if (!here) return;
    busy = true;
    try {
      live = { items: await liveBeds(here) };
    } catch (err) {
      live = { error: err?.why === 'busy' ? t('The free map servers are busy right now.') : err?.why === 'net' ? t('No internet: the live search needs a connection.') : t('The places could not be loaded.') };
    } finally {
      busy = false;
    }
  }

  // 2 · the train
  let train = $state.raw(null); // { busy } | { r } | { none } | { err }
  async function ask() {
    if (!home || !station) return;
    train = { busy: true };
    try {
      const r = await nextTrain(station.name, home.name);
      train = r ? { r } : { none: true };
    } catch {
      train = { err: t('The connections could not be loaded.') };
    }
  }

  // 3 · the links
  const day = $derived(localDay(new Date(now)));
  const bookHref = $derived(here ? bookingUrl({ ...here, day }) : null);
  const mapsHref = $derived(here ? mapsUrl(here) : null);
</script>

<details class="pb" bind:open={isOpen} data-planb>
  <KlappZeile data-planb-sum>{t('Backup plan if there is no bed')}</KlappZeile>
  <div class="pb-body">
    <p class="pb-step"><b>{t('1 · Look further')}</b></p>
    <p class="pb-note">{t('The places to sleep within {km} km of your evening target, also guest houses, hostels and campsites:', { km: 60 })}</p>
    {#if wide.length}
      <ul class="rc-list" data-planb-wide>
        {#each wide as p (p.id ?? p.km)}
          {@const k = knownKind(p)}
          {@const Icon = ICON[k] ?? Bed}
          <li class="rc-row">
            <span class="rc-row-main">
              <b><Icon size={14} aria-hidden="true" /> {p.name || t('Hotel and hostel')}</b>
              <small>{t(KIND[k])} · {t('km {km}', { km: num(Math.round(p.km)) })} · {awayText(p.away)}</small>
            </span>
            {#if p.phone}<a class="rc-icon" href="tel:{telOf(p.phone)}" aria-label={t('Call {name}', { name: p.name })}><Phone size={20} aria-hidden="true" /></a>{/if}
          </li>
        {/each}
      </ul>
    {:else}
      <p class="rc-empty" data-planb-nowide>{t('No place to sleep known around your evening target.')}</p>
    {/if}
    <div class="rc-acts">
      <button type="button" class="btn sm" disabled={busy || !here} onclick={search} data-planb-live><Search size={16} aria-hidden="true" />{busy ? t('Looking for places …') : t('Search within {km} km now (live search)', { km: LIVE_M / 1000 })}</button>
    </div>
    {#if live?.error}<p class="rc-warn" data-planb-live-error>{live.error}</p>{/if}
    {#if live?.items}
      {#if live.items.length}
        <ul class="rc-list" data-planb-live-list>
          {#each live.items as s (s.id)}
            {@const Icon = ICON[s.kind] ?? Bed}
            <li class="rc-row">
              <span class="rc-row-main">
                <b><Icon size={14} aria-hidden="true" /> {s.name}</b>
                <small>{t(KIND[s.kind] ?? 'Hotel|poi')} · {t('{km} km as the crow flies', { km: num(s.km) })}</small>
              </span>
              {#if s.phone}<a class="rc-icon" href="tel:{telOf(s.phone)}" aria-label={t('Call {name}', { name: s.name })}><Phone size={20} aria-hidden="true" /></a>{/if}
            </li>
          {/each}
        </ul>
      {:else}
        <p class="rc-empty" data-planb-live-none>{t('Nothing found within {km} km.', { km: LIVE_M / 1000 })}</p>
      {/if}
    {/if}

    <p class="pb-step"><b>{t('2 · Take the train')}</b></p>
    {#if !station}
      <p class="rc-empty" data-planb-nostation>{(ctx.pois ?? []).length ? t('No station near the route.') : t('No places loaded yet. Load them under «Along the route».')}</p>
    {:else}
      <p class="pb-note" data-planb-station>{t('The nearest station on the route: {name}, km {km} ({d} km from you).', { name: station.name, km: num(Math.round(station.km)), d: num(Math.round(Math.abs(station.off))) })}</p>
      {#if !home}
        <p class="pb-note">{t('Set your home place under «Me» to look up trains home.')} <a href="#/me">{t('To «Me»')}</a></p>
      {:else}
        <div class="rc-acts"><button type="button" class="btn sm" disabled={train?.busy} onclick={ask} data-planb-train><TrainFront size={16} aria-hidden="true" />{t('Next train home')}</button></div>
      {/if}
      {#if train?.r}<p class="rc-ok" data-planb-train-result>{t('{dep} → {arr}', { dep: train.r.dep.slice(11, 16), arr: train.r.arr?.slice(11, 16) ?? '?' })}{#if train.r.transfers}{' · '}{tn(train.r.transfers, '{n} change', '{n} changes')}{/if}</p>{/if}
      {#if train?.none}<p class="rc-warn">{t('No connection found.')}</p>{/if}
      {#if train?.err}<p class="rc-warn">{train.err}</p>{/if}
    {/if}

    <p class="pb-step"><b>{t('3 · The last resort')}</b></p>
    <div class="rc-acts">
      {#if bookHref}<a class="btn sm" href={bookHref} target="_blank" rel="noopener noreferrer" data-planb-booking><ExternalLink size={16} aria-hidden="true" />{t('Search beds on Booking.com')}</a>{/if}
      {#if mapsHref}<a class="btn sm" href={mapsHref} target="_blank" rel="noopener noreferrer" data-planb-maps><ExternalLink size={16} aria-hidden="true" />{t('Hotels nearby on Google Maps')}</a>{/if}
    </div>
    <p class="pb-note"><Info size={14} aria-hidden="true" />{t('The links open your browser with your position (about 100 m exact) and tonight. The app books nothing and sends nothing by itself.')}</p>
    <p class="pb-note" data-planb-rules><Info size={14} aria-hidden="true" />{t('Check whether your race allows outside help: many ultra races ask you to look after yourself.')}</p>
  </div>
</details>

<style>
  .pb {
    border-top: 1px solid var(--line);
    padding-top: 4px;
  }
  .pb-body {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-bottom: 4px;
    min-width: 0;
  }
  .pb-step {
    margin: 8px 0 0;
  }
  .pb-note {
    display: flex;
    gap: 6px;
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
</style>
