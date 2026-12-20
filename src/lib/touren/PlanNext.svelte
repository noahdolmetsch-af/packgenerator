<script>
  /**
   * «Eine Liste» (Noah «4a» 07.12.2026, Browser-Rundgang Fund 4): the main button of a planned trip in the list «Geplant». It says the
   * next step of the tour (the same words as «My tour» on Heute and the Tour-Pfad: «Go on with Route»), else the step of the packing
   * list that waits («Continue with Clothes», «Start the packing list»), else «Everything is packed». Before this, the same trips stood
   * twice: as cards «Packing» on top and again in «Planned». The rules for the fallback are in pack/packkarten.js.
   */
  import { liveQuery } from 'dexie';
  import { Flag } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { db } from '../db.js';
  import { localDay } from '../localday.js';
  import { openTrip } from '../nav.js';
  import { packCards } from '../pack/packkarten.js';
  import { loadTourNext } from '../tourpfad/naechstes.js';
  import { SETTING, cleanChoice, stepName } from '../pack/schritte.js';
  import { raceHref } from '../race/parts.js';
  import ActionRow from '../ui/ActionRow.svelte';

  let { trip, race = false } = $props();

  const dataQ = liveQuery(async () => {
    const [items, s] = await Promise.all([db.items.toArray(), db.settings.get(SETTING)]);
    return { items, order: cleanChoice(s?.value).order };
  });
  const card = $derived($dataQ && trip ? packCards({ trips: [trip], items: $dataQ.items, order: $dataQ.order, today: localDay(), max: 1 })[0] ?? null : null);

  // undefined: not read yet (the packing step shows as before), null: nothing open
  let nx = $state(undefined);
  $effect(() => {
    const tr = $state.snapshot(trip);
    let live = true;
    if (tr) loadTourNext(tr, localDay()).then((n) => live && (nx = n));
    return () => (live = false);
  });

  /** A tap opens the trip's packing list; with a step that waits, the list opens in Steps at that step. */
  function go(step = null) {
    openTrip(trip.id);
    try {
      if (step) sessionStorage.setItem('pg.packStep', step);
    } catch {
      /* private window: the list opens as it was */
    }
    location.hash = '#/pack';
  }
  /** The tour's next step: the packing list at its step for «Packing», the tour page for a row that lives on it, else the page of the row. */
  function goNext() {
    if (nx.key === 'packen') return go(card?.step ?? null);
    if (nx.onPage) return go();
    openTrip(trip.id);
    location.hash = nx.href;
  }
</script>

{#if trip && card}
  <ActionRow class="pk-acts" data-plan-next>
    {#if nx}
      <button type="button" class="pk-go" onclick={goNext} data-pack-continue data-next-key={nx.key}>{nx.button}</button>
    {:else if card.kind === 'continue'}
      <button type="button" class="pk-go" onclick={() => go(card.step)} data-pack-continue>{t('Continue with {step}', { step: t(stepName(card.step, trip)) })}</button>
    {:else if card.kind === 'start'}
      <button type="button" class="pk-go" onclick={() => go()} data-pack-continue>{t('Start the packing list')}</button>
    {:else}
      <span class="pk-done">{t('Everything is packed.')}</span>
    {/if}
    <button type="button" class="pk-open" onclick={() => go()}>{t('Open|trip')}</button>
    {#if race}<a class="pk-open pk-race" href={raceHref(trip.id)} data-pack-race><Flag size={16} aria-hidden="true" /><span class="pk-txt">{t('Race page')}</span></a>{/if}
  </ActionRow>
{/if}

<style>
  /* the title link of the row covers the whole row (`.whole`); the buttons stand above it */
  :global(.pk-acts) {
    position: relative;
    z-index: 1;
  }
  .pk-go,
  .pk-open {
    min-height: var(--tap);
    padding: 0 16px;
    border-radius: 999px;
    font: 600 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  .pk-go {
    border: 0;
    background: var(--hi);
    color: var(--paper);
  }
  .pk-open {
    border: 1px solid var(--line);
    background: var(--paper);
    color: var(--ink);
  }
  .pk-race {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    text-decoration: none;
  }
  .pk-done {
    color: var(--ink-2);
    font: 600 var(--fs-small) var(--font-body);
  }
  @media (max-width: 700px) {
    /* the title of the row opens the tour, so «Open» is left out on a phone; the race page is an icon */
    :global(.pk-acts) > .pk-open:not(.pk-race) {
      display: none;
    }
    .pk-race {
      flex: none;
      width: var(--tap);
      padding: 0;
      justify-content: center;
    }
    .pk-txt {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
    }
  }
</style>
