<script>
  /**
   * «Antippen zeigt die Haken» (Noah «alle Funde» 29.12.2026, Fund F5; Frage 3a): a tap on a row of the grid in «Haken-Verlauf» shows, right under the row, the
   * ticks of that activity on that day (a week for the week columns), each line like in the list (flow/HakenZeile.svelte, with its ⋯). Only looking: the lines
   * keep the ⋯ of the list, nothing else is changed here. A day that only counts through a tour says so.
   * act: the row's activity; col: the column of the grid ({ from, to, days, week }); title: the heading; log, acts: the page's; tripDays: the days of the tours.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { liteAll } from '../actlite.js';
  import { entriesFor } from '../flow.js';
  import HakenZeile from './HakenZeile.svelte';
  import { listOf, recordedOf } from './hakenliste.js';
  import { stravaNotesOf } from './notiztext.js';
  import { t, tn, num } from '../i18n.svelte.js';

  let { act, col, title, log = [], acts = [], tripDays = [], onclose } = $props();

  const rq = liveQuery(async () => {
    const rows = await liteAll(db);
    return { recorded: recordedOf(rows), stravaNotes: stravaNotesOf(rows) };
  });
  const recorded = $derived($rq?.recorded);
  const stravaNotes = $derived($rq?.stravaNotes);

  const own = $derived(entriesFor(act, log, tripDays).filter((e) => e.day >= col.from && e.day <= col.to));
  const real = $derived(own.filter((e) => e.via !== 'trip'));
  const days = $derived(listOf({ log: real, acts, recorded, stravaNotes, from: col.from, to: col.to }));
  const tours = $derived(own.length - real.length);
  const total = $derived(days.reduce((n, d) => n + d.items.length, 0));
</script>

<div class="pk" role="region" aria-label={title} data-hv-pick data-hv-pick-from={col.from}>
  <div class="ph">
    <b class="pt">{title}</b>
    <span class="pn">{tn(total, '{n} tick', '{n} ticks')}</span>
    <button type="button" class="btn btn-link cl" data-hv-pick-close onclick={onclose}>{t('Close')}</button>
  </div>
  {#if total}
    <ul>
      {#each days as d (d.day)}{#each d.items as item (item.id)}<HakenZeile {item} menu withDay={col.week} />{/each}{/each}
    </ul>
  {/if}
  {#if tours}
    <p class="det" data-hv-pick-tour>{tn(tours, 'A tour on this day counts for it.', '{n} tour days count for it.', { n: num(tours) })}</p>
  {/if}
  {#if !total && !tours}
    <p class="det" data-hv-pick-none>{t('No tick on this day.')}</p>
  {/if}
</div>

<style>
  .pk {
    grid-column: 1 / -1;
    margin: 0 0 var(--sp-2);
    padding: var(--sp-2) var(--sp-3);
    background: var(--paper-2);
    border-radius: var(--r-2, 10px);
    min-width: 0;
  }
  .ph {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
  }
  .pt {
    font-size: var(--fs-small);
    color: var(--ink);
  }
  .pn {
    flex: 1;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .cl {
    min-height: var(--tap);
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .det {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
</style>
