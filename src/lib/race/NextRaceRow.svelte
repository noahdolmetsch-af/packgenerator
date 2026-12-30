<script>
  /**
   * Alles fertig (Versteckte Funktionen, Noah 22.10.2026 «1a»): a race is a trip, so «Your race» stands at the
   * top of Touren as soon as one is planned (the same row as in Training). Nothing shows without a coming race.
   * «Touren-Seite klarer» (Noah 25.11.2026 «3a»): a race that already has a packing card (PackKarten, with its own «Race» link)
   * is not shown a second time here.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { racesQuery } from './store.js';
  import { sumOf } from './planung-lib.js';
  import SumKeeper from './SumKeeper.svelte';
  import { raceTrips, daysBetween } from './race.js';
  import { raceHref } from './parts.js';
  import { localDay } from '../localday.js';
  import { cardIds } from '../pack/packkarten.js';
  import { t, tn } from '../i18n.svelte.js';
  import { Flag, ChevronRight } from '@lucide/svelte';

  const tripsQ = liveQuery(() => db.trips.toArray());
  const racesQ = racesQuery();
  const today = localDay();
  const next = $derived(raceTrips($tripsQ ?? [], $racesQ ?? {}, today).coming.find((r) => r.startDate && r.startDate >= today) ?? null);
  // «Sichtbarkeit» (Noah «3» 10.12.2026): the state of the race planning, as the planning tab kept it (planung-lib.js sumOf)
  const sum = $derived(next ? sumOf($racesQ?.[next.id]) : null);
</script>

{#if next}<SumKeeper id={next.id} />{/if}
{#if next && !cardIds($tripsQ ?? [], today).has(next.id)}
  {@const d = daysBetween(today, next.startDate)}
  <a class="race-top" href={raceHref(next.id)} data-next-race-top>
    <Flag size={20} aria-hidden="true" />
    <span>{sum ? t('Your race: {name} · {when} · planning {a} of {b}', { name: next.title, when: d === 0 ? t('today') : tn(d, 'in {n} day', 'in {n} days'), a: sum.done, b: sum.of }) : t('Your race: {name} · {when}', { name: next.title, when: d === 0 ? t('today') : tn(d, 'in {n} day', 'in {n} days') })}</span>
    <ChevronRight size={16} aria-hidden="true" />
  </a>
{/if}

<style>
  .race-top {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    min-height: var(--tap);
    margin: var(--sp-2) 0;
    padding: var(--sp-2) var(--sp-3);
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--paper);
    color: var(--ink);
    font-weight: 600;
    text-decoration: none;
    overflow-wrap: break-word;
  }
  .race-top span {
    flex: 1;
    min-width: 0;
    overflow-wrap: break-word;
  }
</style>
