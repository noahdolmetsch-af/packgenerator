<script>
  /**
   * Paket N idea 5 (Noah 19.10.2026 «1-5 a»): what the dreams and races bring to a week, for «Woche
   * planen» (package F, src/pages/Woche.svelte). Registration deadlines of the week and up to two dreams
   * that fit this month, with the Saturday to plan them. Races with a date are trips and stand in the
   * days already. Shows nothing when there is nothing; «Hide» hides it (Touren › Träume brings it back).
   * «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «1a 2b 3b»): «Plan» opens the window «Plan the tour» right here with the proposed Saturday;
   * you change the day, the days and the bike, and the trip stands in the week at once (Undo takes it back). No trip is made without that window.
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { DREAMS_KEY, WEEK_HIDE_KEY, weekDreams, storeOf } from '../dreams.js';
  import { newTrip } from '../trips.js';
  import { sortBikes } from '../bikes.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import PlanSheet from './PlanSheet.svelte';
  import { t, locale } from '../i18n.svelte.js';
  import { Sparkles, Flag } from '@lucide/svelte';

  let { monday, today } = $props();

  const q = liveQuery(async () => {
    const [store, hidden, trips] = await Promise.all([db.settings.get(DREAMS_KEY), db.settings.get(WEEK_HIDE_KEY), db.trips.toArray()]);
    return { store: store?.value ?? null, hidden: hidden?.value === true, trips };
  });
  const w = $derived($q && !$q.hidden ? weekDreams({ store: $q.store, trips: $q.trips, monday, today }) : null);
  const dayText = (d) => new Date(`${d}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short' });
  const hide = () => db.settings.put({ key: WEEK_HIDE_KEY, value: true });

  // «Plan» opens the window with the proposed day; «Plan the tour» in the window makes the trip (as on Touren › Träume) and the dream knows it is planned
  const bq = liveQuery(() => db.bikes.toArray());
  const bikes = $derived(sortBikes($bq ?? []));
  let planning = $state(null); // { id, title, day } while the window is open (it opens when the bikes are read: the first bike is the preset one)
  const dreamOf = (id) => storeOf($q?.store).dreams.find((d) => d.id === id);
  const putStore = (value) => db.settings.put({ key: DREAMS_KEY, value: JSON.parse(JSON.stringify(value)) });
  async function makeTrip({ name, start, days, bike }) {
    const store = storeOf($q?.store);
    const dream = store.dreams.find((d) => d.id === planning.id);
    if (!dream) return;
    const [all, items] = await Promise.all([db.trips.toArray(), db.items.toArray()]);
    const trip = { ...newTrip({ title: name, startDate: start, days, bike }, all, items), idea: !start, fromDream: dream.id, ...(dream.url ? { note: `${dream.title} ${dream.url}` } : {}) };
    await db.trips.put(trip);
    await putStore({ dreams: store.dreams.map((d) => (d.id === dream.id ? { ...d, tripId: trip.id } : d)), kinds: store.kinds });
    offerDone(start ? t('«{name}» planned for {day}.', { name: trip.title, day: dayText(start) }) : t('Planned as a trip'), async () => {
      await db.trips.delete(trip.id);
      await putStore({ dreams: store.dreams, kinds: store.kinds });
    });
  }
</script>

{#if w && (w.deadlines.length || w.dreams.length)}
  <section class="wd" aria-labelledby="wd-h" data-week-dreams>
    <h2 id="wd-h">{t('Dreams and races')}</h2>
    <ul>
      {#each w.deadlines as x (x.tripId)}
        <li data-wd="deadline"><Flag size={16} aria-hidden="true" /><span><b>{t('Sign up: {trip}', { trip: x.title })}</b><small>{t('Registration closes {day}', { day: dayText(x.day) })}</small></span><a class="btn sm" href="#/trips/dreams">{t('Open')}</a></li>
      {/each}
      {#each w.dreams as x (x.id)}
        <li data-wd="dream"><Sparkles size={16} aria-hidden="true" /><span><b>{x.title}</b><small>{t('Fits now · for example {day}', { day: dayText(x.day) })}</small></span><button type="button" class="btn sm" data-wd-plan onclick={() => (planning = x)}>{t('Plan|dream')}</button></li>
      {/each}
    </ul>
    <button type="button" class="btn btn-link" onclick={hide}>{t('Hide|week')}</button>
  </section>
{/if}
{#if planning && $bq}
  <PlanSheet title={t('Plan the tour')} sub={t('A trip draft from your dream')} name={planning.title} start={planning.day} days={dreamOf(planning.id)?.days || 2} {bikes} onsave={makeTrip} onclose={() => (planning = null)} />
{/if}

<style>
  .wd {
    background: var(--paper-2);
    border: 1px solid var(--line);
    border-radius: 12px;
    padding: 14px 16px;
  }
  h2 {
    font-size: var(--fs-section); font-weight: 700;
    margin: 0 0 8px;
  }
  ul {
    list-style: none;
    margin: 0 0 4px;
    padding: 0;
    display: grid;
    gap: 10px;
  }
  li {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  li > span {
    flex: 1 1 auto;
    min-width: 0;
    display: grid;
  }
  b {
    overflow-wrap: break-word;
  }
  small {
    color: var(--ink-3);
  }
</style>
