<script>
  /**
   * Paket J #161 (Noah «2a»): the page of the swisstopo map (lazy: this file and Leaflet load only here).
   * #/mountain/map?trip=<id> opens at the trip's start place. Without a trip it opens at your next ski tour,
   * else at your home place, else at Switzerland (Impeccable-Test Skitouren F5/F6, Noah «5a» 29.12.2026).
   */
  import { liveQuery } from 'dexie';
  import { ChevronLeft } from '@lucide/svelte';
  import { db } from '../../lib/db.js';
  import { openTrip } from '../../lib/nav.js';
  import SwissMap from '../../lib/mountain/SwissMap.svelte';
  import { t } from '../../lib/i18n.svelte.js';
  import { nextSkiTrip } from '../../lib/ski.js';
  import { HOME_PLACE } from '../../lib/know.js';
  import { localDay } from '../../lib/localday.js';

  let { tripId = '' } = $props();
  const tripQ = liveQuery(async () => (tripId ? ((await db.trips.get(tripId)) ?? null) : null));
  const trip = $derived($tripQ);
  // without ?trip=: the next ski tour that has a place, else the home place
  const fallbackQ = liveQuery(async () => {
    const next = nextSkiTrip(await db.trips.toArray(), localDay());
    if (next?.upcoming && Number.isFinite(next.trip.place?.lat) && Number.isFinite(next.trip.place?.lon)) return { place: next.trip.place, label: next.trip.place.name || next.trip.title };
    const home = (await db.settings.get(HOME_PLACE))?.value;
    return Number.isFinite(home?.lat) && Number.isFinite(home?.lon) ? { place: home, label: home.name ?? '' } : { place: null, label: '' };
  });
  const fallback = $derived(tripId ? null : $fallbackQ);
  let online = $state(typeof navigator === 'undefined' ? true : navigator.onLine);
</script>

<div class="sk mp">
  <p class="sk-back">{#if trip}<a href="#/pack" onclick={() => openTrip(trip.id)}><ChevronLeft size={16} aria-hidden="true" />{trip.title}</a>{:else}<a href="#/mountain"><ChevronLeft size={16} aria-hidden="true" />{t('Mountain and emergency')}</a>{/if}</p>
  <h1 class="sk-h1" tabindex="-1" data-page-title>{t('Map with steep slopes')}</h1>
  <p class="sk-sub">{t('The national map of swisstopo. Slopes over 30° are coloured: there avalanches can start. The map shows the slope only, not the danger.')}</p>
  {#if !online}<p class="sk-quiet" role="status">{t('Offline: only the parts of the map you looked at before show.')}</p>{/if}
  {#if tripId ? trip !== undefined : fallback !== undefined}
    {#key trip?.id ?? fallback?.label ?? ''}<SwissMap place={trip?.place ?? fallback?.place ?? null} label={trip?.place?.name ?? fallback?.label ?? ''} />{/key}
  {/if}
</div>

<style>
  .mp {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
</style>
