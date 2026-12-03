<script>
  /**
   * «Abenteuer festhalten» (Abenteuer › Erlebt): your last rides with one button, «Keep». The window (FesthaltenSheet) takes name,
   * photo, a line and «Would you do it again?». A ride that is kept is no longer offered. «Keep another» starts from nothing.
   * Rides are only read; what is kept lives in the setting 'abenteuer' (festhalten.js).
   */
  import { liveQuery } from 'dexie';
  import { BookmarkPlus, Plus } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, num, locale } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { askDelete, deleteWithUndo } from '../ui/ask.js';
  import Empty from '../ui/Empty.svelte';
  import FesthaltenSheet from './FesthaltenSheet.svelte';
  import { lastRides, addItem, updateItem, removeItem } from './festhalten.js';

  /** items: the kept adventures; open: a kept one to change (set by the album) */
  let { value = null, open = null, onopened = null } = $props();
  const today = localDay();
  const ridesQ = liveQuery(() => db.rides.toArray());
  const rides = $derived(lastRides($ridesQ ?? [], value, today));
  let editing = $state(null);
  $effect(() => {
    if (open) {
      editing = open;
      onopened?.();
    }
  });
  const dayText = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

  async function save(fields) {
    if (editing.id) {
      const r = await updateItem(db, editing.id, fields);
      offerDone(t('Adventure saved.'), r.undo);
    } else {
      const r = await addItem(db, { ...fields, rideId: editing.rideId ?? null });
      if (r) offerDone(t('Adventure kept: {name}', { name: r.item.name }), r.undo);
    }
  }
  async function remove(item) {
    if ((await askDelete({ title: t('Delete the adventure "{text}"?', { text: item.name }), text: t('The ride and your photos in the app stay. You can bring it back for 8 seconds afterwards.') })) !== 'delete') return false;
    return deleteWithUndo({ run: async () => (await removeItem(db, item.id)).undo, undo: (back) => back(), text: t('"{name}" deleted.', { name: item.name }), name: item.name, trash: false });
  }
</script>

<section class="card pad fk" aria-labelledby="fk-h" data-festhalten-karte>
  <h2 id="fk-h"><BookmarkPlus size={20} aria-hidden="true" />{t('Keep an adventure')}</h2>
  {#if rides.length}
    <ul class="rows">
      {#each rides as r (r.id)}
        <li>
          <span class="tx"><b>{r.name || t('Ride')}</b><small>{dayText(r.date)} · {num(Math.round(r.km))} km</small></span>
          <button type="button" class="btn hi sm" onclick={() => (editing = { name: r.name ?? '', day: r.date, km: Math.round(r.km), rideId: r.id })} data-festhalten-ride={r.id}>{t('Keep it|abenteuer')}</button>
        </li>
      {/each}
    </ul>
  {:else}
    <Empty size="klein" text={t('No ride of the last two weeks to keep. A long ride shows up here by itself.')} action={{ label: t('Keep one by hand'), onclick: () => (editing = { name: '', day: today }) }} />
  {/if}
  {#if rides.length}<button type="button" class="more" onclick={() => (editing = { name: '', day: today })} data-festhalten-new><Plus size={16} aria-hidden="true" />{t('Keep another one')}</button>{/if}
</section>

{#if editing}
  <FesthaltenSheet item={editing} onsave={save} onremove={editing.id ? remove : null} onclose={() => (editing = null)} />
{/if}

<style>
  .pad { padding: var(--sp-3); }
  .fk { display: grid; gap: var(--sp-2); }
  h2 { display: flex; gap: 8px; align-items: center; margin: 0; font-size: var(--fs-section); font-weight: 700; }
  h2 :global(svg) { flex: none; color: var(--accent-ink); }
  .rows { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
  .rows li { display: flex; gap: 8px; align-items: center; min-width: 0; }
  .tx { display: grid; flex: 1; min-width: 0; }
  .tx b { overflow-wrap: break-word; }
  .tx small { color: var(--ink-3); }
  .more { justify-self: start; display: inline-flex; gap: 6px; align-items: center; min-height: var(--tap); background: none; border: 0; color: var(--accent-ink); font: inherit; font-weight: 600; cursor: pointer; padding: 0; }
</style>
