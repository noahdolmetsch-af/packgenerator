<script>
  /**
   * «Pflege nach der Fahrt» (Noah 06.12.2026 «1a 2a 3a 4a 5a»): one quiet line on the page of a finished tour, inside the overview, never above
   * the numbers. It says what the bike could use after a wet, dirty or long ride, offers «Done» (writes what Today's buttons write: a service
   * of the chain, a wash after a dirty ride; Undo for 8 seconds) and one tap «It was dirty» (only you know it; tap again to take it back).
   * Shown for a tour of the last two weeks while the chain has had no service since. Rules and texts: afterride.js.
   * day, endDay: the days of the tour; km, movingS: its values (movingS in seconds); tripBikeId: the bike of the trip, if any.
   */
  import { liveQuery } from 'dexie';
  import { Wrench } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, num } from '../i18n.svelte.js';
  import { localDay } from '../localday.js';
  import { PREFS_KEY } from '../griff.js';
  import { changeSetting } from '../griffdb.js';
  import { wetOf } from '../inspect/rain.js';
  import { INSPECT_RAIN } from '../inspect/inspect.js';
  import { quickLog } from '../quickcare.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { DIRTY_KEY, REASON_LINE, bikeOfTour, careRate, dirtyOf, doneKinds, longOf, markDirty, inLookWindow, caredSince, tourNeeds } from './afterride.js';

  let { day, endDay = null, km = null, movingS = null, tripBikeId = null } = $props();
  const today = localDay();
  const to = $derived(endDay ?? day);

  const q = liveQuery(async () => {
    const [bikes, rides, prefs, dirty, rain] = await Promise.all([db.bikes.toArray(), db.kmBook.toArray().catch(() => []), db.settings.get(PREFS_KEY), db.settings.get(DIRTY_KEY), db.meta.get(INSPECT_RAIN)]);
    return { bikes, rides, prefs: prefs?.value, dirty: dirty?.value, isWet: wetOf(rain) };
  });

  const bikeId = $derived($q ? bikeOfTour($q.rides, day, to, tripBikeId) : null);
  const bike = $derived(bikeId && $q ? ($q.bikes.find((b) => b.id === bikeId) ?? null) : null);
  const lim = $derived(longOf($q?.prefs));
  const needs = $derived(bike && $q ? tourNeeds({ entries: $q.rides, bikeId, from: day, to, km, movingS, isWet: $q.isWet, dirty: $q.dirty, ...lim }) : null);
  const inWin = $derived(inLookWindow(to, today));
  const cared = $derived(bike ? caredSince(bike, to) : false);
  const rate = $derived(bike && $q ? careRate(bike, $q.rides, today, { isWet: $q.isWet, dirty: $q.dirty, longKm: lim.longKm }) : null);
  const isDirty = $derived(!!needs?.dirty);
  let busy = $state(false);

  async function toggleDirty() {
    if (busy || !bike) return;
    busy = true;
    try {
      const on = !isDirty;
      // one mark per tour: the first day of the tour (taking it back clears every day of the tour)
      await changeSetting(DIRTY_KEY, {}, (old) => {
        let rec = dirtyOf(old);
        for (let d = day; d <= to; d = nextDay(d)) rec = markDirty(rec, bike.id, d, false, today);
        return on ? markDirty(rec, bike.id, day, true, today) : rec;
      });
    } finally {
      busy = false;
    }
  }
  const nextDay = (d) => new Date(Date.parse(`${d}T00:00:00Z`) + 864e5).toISOString().slice(0, 10);

  async function done() {
    if (busy || !bike || !needs?.any) return;
    busy = true;
    try {
      const stored = await db.bikes.get(bike.id);
      if (!stored) return;
      const before = { parts: stored.parts ?? [], washes: stored.washes ?? [] };
      let changes = {};
      let cur = stored;
      for (const kind of doneKinds(needs)) {
        const r = quickLog(cur, kind, { today });
        if (!r) continue;
        changes = { ...changes, ...r.changes };
        cur = { ...cur, ...r.changes };
      }
      await db.bikes.update(bike.id, changes);
      offerDone(t('Chain care saved in Bike care.'), () => db.bikes.update(bike.id, { parts: JSON.parse(JSON.stringify(before.parts)), washes: JSON.parse(JSON.stringify(before.washes)) }));
    } finally {
      busy = false;
    }
  }
</script>

{#if bike && needs && km != null && inWin && (!cared || needs.any)}
  <section class="after" aria-labelledby="after-h" data-after-ride>
    <p id="after-h" class="head"><Wrench size={16} aria-hidden="true" /> <b>{t('For the bike afterwards')}</b> <span class="quiet">· {bike.name}</span></p>
    {#if cared}
      <p class="quiet" data-after-cared>{t('The chain has been cared for since this ride.')}</p>
    {:else if needs.any}
      <ul class="why" data-after-reasons>
        {#if needs.wet}<li data-after-reason="wet">{t(REASON_LINE.wet)}</li>{/if}
        {#if needs.dirty}<li data-after-reason="dirty">{t(REASON_LINE.dirty)}</li>{/if}
        {#if needs.long}<li data-after-reason="long">{t(REASON_LINE.long)}</li>{/if}
      </ul>
    {:else}
      <p class="quiet" data-after-none>{t('Dry and short: nothing needed.')}</p>
    {/if}
    {#if !cared}
    <div class="acts">
      {#if needs.any}<button type="button" class="btn hi sm" onclick={done} disabled={busy} data-after-done>{t('Done: bike cared for')}</button>{/if}
      <button type="button" class="btn sm" aria-pressed={isDirty} onclick={toggleDirty} disabled={busy} data-after-dirty>{isDirty ? t('It was dirty: take back') : t('It was dirty')}</button>
    </div>
    {/if}
    {#if rate}
      <p class="quiet rate" data-after-rate>{t('After {n} of {m} rides that called for care you cared for the chain.', { n: num(rate.cared), m: num(rate.of) })}</p>
    {/if}
  </section>
{/if}

<style>
  .after {
    display: grid;
    gap: 8px;
    margin: 12px 0 0;
    padding: 10px 12px;
    border: 1px solid var(--line);
    border-radius: var(--radius-card);
    background: var(--paper-2);
  }
  .head {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0;
  }
  .quiet {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .why {
    margin: 0;
    padding-left: 18px;
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
</style>
