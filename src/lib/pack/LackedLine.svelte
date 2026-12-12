<script>
  /**
   * «Missing last time» on the packing list of a race (Noah 12.12.2026 «7»): what you wrote down under «What was missing?»
   * after your earlier races, once each, as one line. It reads the races (stored.lacked, race/lacked-lib.js), nothing is
   * kept twice. A trip that is no race, or no earlier race with a note, shows nothing.
   */
  import { liveQuery } from 'dexie';
  import { Lightbulb } from '@lucide/svelte';
  import { db } from '../db.js';
  import { racesQuery } from '../race/store.js';
  import { isRaceTrip } from '../race/race.js';
  import { lackedPast, lackedTexts } from '../race/lacked-lib.js';
  import { raceHref } from '../race/parts.js';
  import { localDay } from '../localday.js';
  import { t } from '../i18n.svelte.js';

  let { trip } = $props();
  const racesQ = racesQuery();
  const tripsQ = liveQuery(() => db.trips.toArray());
  const today = localDay();
  const texts = $derived(trip?.id && isRaceTrip(trip, $racesQ ?? {}) ? lackedTexts(lackedPast({ trip, trips: $tripsQ ?? [], races: $racesQ ?? {}, today })) : []);
  const say = $derived(texts.slice(0, 6).join(', ') + (texts.length > 6 ? ' …' : ''));
</script>

{#if texts.length}
  <p class="lkl" data-lacked-line>
    <Lightbulb size={16} aria-hidden="true" />
    <span>
      <b>{t('Missing last time')}</b>: {say}.
      <a href={raceHref(trip.id, 'planung')}>{t('Open the race planning ›')}</a>
    </span>
  </p>
{/if}

<style>
  .lkl {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin: 0 0 10px;
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .lkl :global(svg) {
    flex: none;
    margin-top: 2px;
  }
  .lkl span {
    min-width: 0;
  }
  .lkl a {
    color: inherit;
  }
</style>
