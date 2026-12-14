<script>
  /**
   * «Daraus folgt» (Noah 13.12.2026, Navigationstest, Vorschlag 10 «Wetter führt weiter»): under today's weather on the part «Jetzt» up to three quiet rows
   * say what the weather asks of you and take you there: the rain things of the next tour on its packing list, the chain after rain, a unit inside
   * for a wet tomorrow. The rules are in folgt.js; the card is not there while nothing follows. It only looks and points: nothing is packed or planned from here.
   * core: the saved forecast; now: the page's clock; trip: the next tour still to come (or null).
   */
  import { liveQuery } from 'dexie';
  import { ChevronRight } from '@lucide/svelte';
  import { db } from '../db.js';
  import { daraufFolgt } from './folgt.js';
  import { rainGear } from './zurtour.js';
  import { PACK_HREF } from '../touren.js';
  import { switchTrip } from '../nav.js';
  import { bikesHash } from '../bikes.js';
  import { activeBikes } from '../bikeretire.js';
  import { t, locale } from '../i18n.svelte.js';

  let { core = null, now = Date.now(), trip = null } = $props();
  const itemsQ = liveQuery(() => db.items.toArray());
  const bikesQ = liveQuery(() => db.bikes.toArray());

  const rows = $derived(
    core
      ? daraufFolgt({
          core,
          now,
          trip,
          gear: rainGear(trip, $itemsQ ?? []),
          bikes: activeBikes($bikesQ ?? []).map((b) => ({ id: b.id, name: b.name ?? '' })),
        })
      : [],
  );
  const dayName = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'long' });

  const title = (r) =>
    r.key === 'pack'
      ? r.ahead === 0 ? t('Rain today') : r.ahead === 1 ? t('Rain tomorrow') : t('Rain on {day}', { day: dayName(r.day) })
      : r.key === 'chain'
        ? r.why === 'wet' ? t('Wet roads') : r.why === 'rained' ? t('It rained in the last 24 hours') : t('Rain in the next 24 hours')
        : t('Tomorrow rather inside');
  const text = (r) =>
    r.key === 'pack'
      ? r.n === 0
        ? t('Rain jacket onto the packing list for «{trip}»', { trip: r.trip.title })
        : t('{done} of {n} rain things packed for «{trip}»', { done: r.packed, n: r.n, trip: r.trip.title })
      : r.key === 'chain'
        ? r.bikeName ? t('Chain after rain: {bike}', { bike: r.bikeName }) : t('Chain after rain: dry it and oil it')
        : t('In the week plan, choose a unit inside, for example indoor cycling');
  const href = (r) => (r.key === 'pack' ? PACK_HREF : r.key === 'chain' ? bikesHash({ tab: 'care', view: 'wear', bike: r.bikeId }) : '#/week');
  const go = (e, r) => {
    if (r.key !== 'pack') return;
    e.preventDefault();
    switchTrip(r.trip.id, PACK_HREF);
  };
</script>

{#if rows.length}
  <section class="card df" aria-labelledby="df-h" data-wx-folgt>
    <h2 id="df-h" class="df-h">{t('What follows from this')}</h2>
    <ul class="df-list">
      {#each rows as r (r.key)}
        <li>
          <a class="df-row" href={href(r)} onclick={(e) => go(e, r)} data-wx-folgt-row={r.key}>
            <span class="df-m"><b>{title(r)}</b><small>{text(r)}</small></span>
            <ChevronRight size={16} aria-hidden="true" />
          </a>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  .df {
    padding: 12px;
    display: grid;
    gap: 4px;
  }
  .df-h {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .df-list {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .df-list li + li {
    border-top: 1px solid var(--line);
  }
  .df-row {
    display: flex;
    align-items: center;
    gap: var(--sp-2, 8px);
    min-height: var(--row-m);
    padding: 6px 0;
    color: var(--ink);
    text-decoration: none;
  }
  .df-m {
    display: grid;
    flex: 1 1 auto;
    min-width: 0;
  }
  .df-m b,
  .df-m small {
    overflow-wrap: break-word;
  }
  .df-m small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .df-row :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
</style>
