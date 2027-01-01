<script>
  /**
   * «Fürs nächste Mal» (Impeccable Notizen Idee A, Noah «alle drei» 01.01.2027): the notes marked for next time, as one quiet card
   * where they help: in the packing list of a similar tour (trip) and in the care of a bike (bike). Nothing shows without such a note.
   * A note opens in Notes; «Done for now» takes it off the list (with Undo); the note itself stays.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { t, tn } from '../i18n.svelte.js';
  import { noteTitle, notePreview } from '../notebook.js';
  import { nextForTrip, nextForBike } from './nexttime.js';
  import { tickOff } from './nexttimewrite.js';
  import { CalendarClock, Check } from '@lucide/svelte';

  let { trip = null, bike = null } = $props();
  const notesQ = liveQuery(() => db.notes.toArray());
  const tripsQ = liveQuery(() => db.trips.toArray());
  const rows = $derived(trip ? nextForTrip($notesQ ?? [], trip, $tripsQ ?? []) : nextForBike($notesQ ?? [], bike, $tripsQ ?? []));
</script>

{#if rows.length}
  <section class="nx" aria-labelledby="nx-h" data-next-time>
    <h2 id="nx-h"><CalendarClock size={16} aria-hidden="true" />{t('For next time')} · <span class="num">{rows.length}</span></h2>
    <p class="nx-s">{trip ? t('Notes you kept for a tour like this one.') : t('Notes you kept for this bike.')}</p>
    <ul>
      {#each rows as n (n.id)}
        <li data-next-row={n.id}>
          <a class="nx-m" href={`#/notes?open=${encodeURIComponent(n.id)}`}><b>{noteTitle(n) || t('Note')}</b>{#if notePreview(n)}<small>{notePreview(n)}</small>{/if}</a>
          <button type="button" class="btn sm" aria-label={t('Done for now: {name}', { name: noteTitle(n) || t('Note') })} onclick={() => tickOff(n)} title={t('Done for now')} data-next-done><Check size={16} aria-hidden="true" /><span class="dn">{t('Done for now')}</span></button>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<style>
  .nx {
    margin: var(--sp-3) 0;
    padding: var(--sp-3) var(--sp-4);
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--paper);
  }
  h2 {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    font-size: var(--fs-body);
    font-weight: 700;
  }
  .nx-s {
    margin: 2px 0 6px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  ul {
    display: grid;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 10px;
  }
  .nx-m {
    flex: 1 1 8em;
    display: grid;
    min-width: 0;
    color: inherit;
    text-decoration: none;
  }
  @media (max-width: 520px) {
    .dn {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
    li .btn {
      min-width: var(--tap-sq);
      padding-inline: 0;
      justify-content: center;
    }
  }
  .nx-m b {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 500;
  }
  .nx-m small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
</style>
