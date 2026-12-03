<script>
  /**
   * Tour-Seite › Gepäck (Noah 01.12.2026 «3a»): the bike with its bags and what each bag weighs, the drawing of
   * the packing list, here read-only above the lines of the gear. A tap on a bag opens the packing list of the
   * tour. Only a trip with a bike and a setup (trip.setup) shows it; nothing else changes on the page.
   * d: the tour (tourdata.js loadTour).
   */
  import { liveQuery } from 'dexie';
  import { db } from '../../db.js';
  import { tripStats } from '../../trips.js';
  import { openTrip } from '../../nav.js';
  import TripBike from '../../pack/TripBike.svelte';

  let { d } = $props();

  const trip = $derived(d.kind === 't' ? d.trip : null);
  const bike = $derived((d.bikes ?? []).find((b) => b.id === trip?.bikeId) ?? null);
  const containersQ = liveQuery(() => db.containers.toArray());
  const stats = $derived(trip && bike ? tripStats(trip, d.items ?? [], $containersQ ?? [], bike, 0) : null);
</script>

{#if trip && bike && stats && Object.values(trip.setup ?? {}).some(Boolean)}
  <div class="tbk" data-tour-bike>
    <TripBike {trip} {stats} {bike} items={d.items ?? []} readonly onbag={() => openTrip(trip.id)} />
  </div>
{/if}

<style>
  .tbk {
    margin: 0 0 12px;
    min-width: 0;
  }
</style>
