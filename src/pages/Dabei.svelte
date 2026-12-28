<script>
  /**
   * «Was war dabei» (Noah 17.12.2026 «danach b»; 18.12.2026 «1b 2a 3a 4a»): the page of one tour, #/dabei/<tripId>: everything that was with
   * you, bag by bag, as a photo for each item. An item without a photo is a small tile with its category symbol and its name, so nothing is
   * missing (3a). A tour with a saved Rückblick shows the list as it was packed, with the tiny photos kept then; every other tour is built
   * from its list and the gear of today and says so (4a). A tap on a tile opens the item in Material. Reads only; no data is changed.
   */
  import SkippedTour from '../lib/trip/SkippedTour.svelte'; // «Abgesagte Tour ruhig» (Noah 27.12.2026 «1a»)
  import { liveQuery } from 'dexie';
  import { db } from '../lib/db.js';
  import { t, tn, nameOf, locale } from '../lib/i18n.svelte.js';
  import { snapOf } from '../lib/dabei/dabei.js';
  import { tripStateInfo } from '../lib/tripstate.js';
  import { localDay } from '../lib/localday.js';
  import { catIcon, catColor } from '../lib/gear/caticon.js';
  import PathHead from '../lib/ui/PathHead.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import { Info } from '@lucide/svelte';

  let { id = '' } = $props();

  const tripsQ = liveQuery(() => db.trips.toArray());
  const debriefsQ = liveQuery(() => db.debriefs.toArray());
  const itemsQ = liveQuery(() => db.items.toArray());
  const bagsQ = liveQuery(() => db.containers.toArray());
  const ridesQ = liveQuery(() => db.rides.toArray());

  const loaded = $derived($tripsQ !== undefined && $debriefsQ !== undefined && $itemsQ !== undefined && $bagsQ !== undefined && $ridesQ !== undefined);
  const trip = $derived(($tripsQ ?? []).find((x) => x.id === id) ?? null);
  const debrief = $derived(($debriefsQ ?? []).find((d) => d.tripId === id && d.status === 'done') ?? null);
  // Widersprüche-Jagd 27.12.2026 (Noah «3b»): a tour that is not ridden yet (ahead, under way, or its date passed and still asking) has no «what was along» yet;
  // the page shows its list as a preview and says so, instead of promising a record
  const preview = $derived(!!trip && !trip.skipped && tripStateInfo(trip, { debrief: ($debriefsQ ?? []).find((d) => d.tripId === id) ?? null, rides: ($ridesQ ?? []).filter((r) => r.tripId === trip.id), today: localDay() }).state === 'plan');
  const snap = $derived(trip ? snapOf(trip, debrief, $itemsQ ?? [], $bagsQ ?? []) : null);

  const fmtDay = (iso) => (iso ? new Date(`${iso}T00:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' }) : '');
  const sub = $derived(
    trip && snap ? [fmtDay(trip.startDate), snap.n ? tn(snap.n, '{n} item', '{n} items') : '', snap.photos ? tn(snap.photos, '{n} photo', '{n} photos') : ''].filter(Boolean).join(' · ') : '',
  );
  const crumbs = $derived(trip ? [{ label: t('Trips|place'), href: '#/trips' }, { label: trip.title || t('Trip'), href: `#/debrief/${encodeURIComponent(trip.id)}` }] : [{ label: t('Trips|place'), href: '#/trips' }]);
</script>

<div class="over dabei-page" data-dabei>
  {#if !loaded}
    <p class="quiet">{t('Loading …')}</p>
  {:else if !trip}
    <PathHead crumbs={[{ label: t('Trips|place'), href: '#/trips' }]} title={t('What was along')} />
    <Empty text={t('This trip is not there any more.')} action={{ label: t('To the trips'), href: '#/trips' }} />
  {:else if trip.skipped}
    <SkippedTour {trip} />
  {:else}
    <PathHead {crumbs} here={preview ? t('What will be along') : t('What was along')} title={preview ? t('What will be along') : t('What was along')} {sub} />
    {#if !snap.n}
      <Empty size="klein" text={t('Nothing is on the list of this trip yet.')} action={{ label: t('Open the trip'), href: `#/debrief/${encodeURIComponent(trip.id)}` }} />
    {:else}
      {#if preview}
        <!-- a preview says so at the top, not after 86 tiles -->
        <p class="note" data-dabei-note="preview"><Info size={16} aria-hidden="true" /><span>{t('Preview: the list of this trip as it is today. It is fixed once the trip is ridden.')}</span></p>
      {/if}
      {#each snap.bags as b (b.slot)}
        <section class="bag" aria-labelledby="dabei-{b.slot}">
          <h2 class="bh" id="dabei-{b.slot}">{t(b.name)}<small>{tn(b.items.length, '{n} item', '{n} items')}</small></h2>
          <ul class="tiles">
            {#each b.items as x (x.id)}
              {@const Icon = catIcon(x.category)}
              <li>
                <a class="tile" class:photo={!!x.photo} href="#/gear?item={encodeURIComponent(x.id)}" data-dabei-tile={x.id} style:--cat={catColor(x.category)} aria-label={nameOf(x) + (x.qty > 1 ? ` × ${x.qty}` : '') + (x.state === 'unused' ? `, ${t('not used')}` : '')}>
                  <span class="pic">{#if x.photo}<img src={x.photo} alt="" decoding="async" />{:else}<Icon size={28} aria-hidden="true" />{/if}</span>
                  <span class="nm">{nameOf(x)}{x.qty > 1 ? ` × ${x.qty}` : ''}</span>
                  {#if x.state === 'unused'}<span class="un">{t('not used')}</span>{/if}
                </a>
              </li>
            {/each}
          </ul>
        </section>
      {/each}
      {#if !preview}
        <p class="note" data-dabei-note={snap.kept ? 'kept' : 'today'}><Info size={16} aria-hidden="true" /><span>{snap.kept ? t('As it was packed. The list stays fixed, also when you change gear or the template later.') : t('Not kept: the list of this trip and your gear as of today.')}</span></p>
      {/if}
    {/if}
  {/if}
</div>

<style>
  .dabei-page {
    display: grid;
    gap: var(--sp-5);
    min-width: 0;
  }
  .note {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .note :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .bag {
    display: grid;
    gap: 10px;
    min-width: 0;
  }
  .bh {
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin: 0;
    font-size: var(--fs-sub);
  }
  .bh small {
    color: var(--ink-3);
    font-weight: 400;
    font-size: var(--fs-small);
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
    gap: 12px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .tile {
    display: grid;
    grid-template-columns: minmax(0, 1fr); /* Gesamttest 23.12.: a long word («Reissverschlusstaschen») widened the tile and pushed the page sideways */
    gap: 6px;
    align-content: start;
    color: var(--ink);
    text-decoration: none;
    min-width: 0;
  }
  .pic {
    display: grid;
    place-items: center;
    aspect-ratio: 1;
    overflow: hidden;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: var(--paper-2);
    color: var(--cat);
  }
  .pic img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .nm {
    font-size: var(--fs-small);
    line-height: 1.25;
    overflow-wrap: break-word;
    hyphens: auto;
  }
  .un {
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
  .tile:hover .pic,
  .tile:focus-visible .pic {
    border-color: var(--line-strong);
  }
</style>
