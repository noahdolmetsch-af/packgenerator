<script>
  /**
   * «Zug zum Start und zurück» in «Tour planen» (Noah 17.12.2026 «Idee 3»): the stop nearest to the start of the route, the first trains from your home station
   * and the last one back. Only when the person taps «Look up the timetable»; a tap on «Use as …» puts the time into the plan (Leave) or the start check
   * (Last train back), nothing is filled in alone. The home station is chosen once, here or under Tour suggestions (the same setting; vorschlaege/HeimWahl.svelte).
   * Props: trip, line ([[lat, lon], …] of the route).
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { setPlan, setSki } from './skidb.js';
  import { HEIM_KEY } from '../vorschlaege/fahrplan.js';
  import { loadSkiTrain } from '../skivorschlaege/skifahrplan.js';
  import HeimWahl from '../vorschlaege/HeimWahl.svelte';
  import { t, num } from '../i18n.svelte.js';

  let { trip, line = [] } = $props();
  const homeQ = liveQuery(async () => (await db.settings.get(HEIM_KEY))?.value?.name ?? null);
  const home = $derived($homeQ);
  let rec = $state(null);
  let busy = $state(false);
  let editing = $state(false);

  async function look() {
    busy = true;
    rec = await loadSkiTrain({ home, start: line[0], date: trip.startDate });
    busy = false;
  }
  const lines = (c) => c.lines.join(', ');
  const plan = $derived(trip.ski?.plan ?? {});
  const takeOut = (c) => setPlan(trip.id, { leaveAt: c.dep });
  const takeBack = (c) => setSki(trip.id, { trainAt: c.dep });
</script>

<section class="surf sk-pad box" aria-labelledby="zg-h" data-plan="train">
  <h2 id="zg-h" class="sk-title">{t('Train to the start and back')}</h2>
  {#if !home || editing}
    <!-- Klicktest A4: the choice is made right here (it used to point to a page of the bike suggestions that has no field for it) -->
    <p class="sk-quiet">{t('Choose your home station once, then the timetable can be looked up here.')}</p>
    <HeimWahl onchosen={() => (editing = false)} oncancel={editing ? () => (editing = false) : null} />
  {:else}
    <p class="sk-quiet">{t('The timetable of {home} to the stop at the start. Only the start of the route is sent, never your place.', { home })}</p>
    <button type="button" class="btn" disabled={busy} onclick={look} data-train-look>{busy ? t('Looking up …') : t('Look up the timetable')}</button>
    {#if rec?.error}
      <p class="sk-quiet" data-train-error>{t('The timetable could not be loaded. Try again with the internet.')}</p>
    {:else if rec?.none}
      <p class="sk-quiet">{t('No stop found near the start.')}</p>
    {:else if rec?.stop}
      <p data-train-stop><b>{rec.stop.name}</b>{#if rec.stop.m != null}{' · '}{rec.stop.m >= 1000 ? t('{km} km from the start', { km: num(Math.round(rec.stop.m / 100) / 10) }) : t('{m} m from the start', { m: rec.stop.m })}{/if}</p>
      {#if rec.same}
        <p class="sk-quiet">{t('Your home station is this stop.')}</p>
      {:else}
        <ul class="trains" data-train-out>
          {#each rec.out as c (c.dep)}
            <li>
              <span class="num">{c.dep} → {c.arr}</span><small>{lines(c)}</small>
              <button type="button" class="btn btn-link" aria-pressed={plan.leaveAt === c.dep} onclick={() => takeOut(c)}>{t('Use as «Leave»')}</button>
            </li>
          {/each}
        </ul>
        {#if rec.back}
          <p class="back" data-train-back><span>{t('Last connection back found')}</span> <b class="num">{rec.back.dep} → {rec.back.arr}</b>
            <button type="button" class="btn btn-link" aria-pressed={trip.ski?.trainAt === rec.back.dep} onclick={() => takeBack(rec.back)}>{t('Use as «Last train back»')}</button></p>
        {/if}
        <p class="fine">{t('Numbers of the public timetable (transport.opendata.ch). Check the times again on the day.')}</p>
      {/if}
    {/if}
    <button type="button" class="btn btn-link" onclick={() => (editing = true)} data-home-change>{t('Change home station')}</button>
  {/if}
</section>

<style>
  .box { display: flex; flex-direction: column; gap: 12px; }
  .trains { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
  .trains li { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; }
  .trains small { color: var(--ink-3); }
  .back { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; }
  .fine { margin: 0; color: var(--ink-3); font-size: var(--fs-small); }
</style>
