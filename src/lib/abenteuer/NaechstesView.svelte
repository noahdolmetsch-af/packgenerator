<script>
  /**
   * «Abenteuer › Als Nächstes» (Noah 29.11.2026): what to do next. The week in one row (which day is good for what), the day to ride with
   * one «Go», the dreams that wait for a trigger, the goal «all municipalities» and the adventure of the month. The days come from one
   * account per day (tageslage.js): weather, free time of the calendar, light, fog and form. Everything is a suggestion.
   */
  import { onMount } from 'svelte';
  import { liveQuery } from 'dexie';
  import { Tent } from '@lucide/svelte';
  import { db } from '../db.js';
  import { REFRESHED } from '../home/refresh.js';
  import { DREAMS_KEY, storeOf, dreamList } from '../dreams.js';
  import { ADV_KEY, advCfg, adventureFor, monthOf } from '../dreams/monatsabenteuer.js';
  import { localDay } from '../localday.js';
  import { t, locale } from '../i18n.svelte.js';
  import GemeindeZiel from '../neuland/GemeindeZiel.svelte';
  import WocheStreifen from './WocheStreifen.svelte';
  import LosKarte from './LosKarte.svelte';
  import TraumAusloeser from './TraumAusloeser.svelte';
  import { ladeLagen } from './laden.js';
  import { strip } from './passt.js';
  import { SNAP_KEY, makeSnap } from './snapshot.js';

  const today = localDay();
  let loaded = $state(null);
  let picked = $state(null);
  let traum = $state(null);
  let neuland = $state.raw(null);

  async function load() {
    try {
      loaded = await ladeLagen(db);
    } catch (err) {
      console.error(err);
      loaded = { home: null, lagen: [] };
    }
  }
  onMount(() => {
    load();
    const again = () => load();
    globalThis.addEventListener(REFRESHED, again);
    // the municipalities load map data: after the first paint, as on «New municipalities»
    const idle = globalThis.requestIdleCallback ?? ((fn) => setTimeout(fn, 400));
    idle(() =>
      import('../neuland/store.js')
        .then((m) => m.computeNeuland(db, { only: ['municipalities'] }))
        .then((r) => (neuland = r))
        .catch((err) => console.error(err)),
    );
    return () => globalThis.removeEventListener(REFRESHED, again);
  });

  const dreamsQ = liveQuery(async () => (await db.settings.get(DREAMS_KEY))?.value ?? null);
  const dreams = $derived(dreamList(storeOf($dreamsQ).dreams).filter((d) => !d.tripId));
  const advQ = liveQuery(async () => (await db.settings.get(ADV_KEY))?.value ?? null);
  const adv = $derived($advQ !== undefined ? adventureFor(advCfg($advQ), monthOf(today)) : null);
  const days = $derived(loaded ? strip(loaded.lagen) : []);
  // no weather for any day (offline and nothing kept): the week would be seven dashes and «Go» would say no day fits, which is not true: the weather is missing
  const noWx = $derived(!!loaded?.home && loaded.lagen.length > 0 && loaded.lagen.every((l) => !l.wx));
  const day = $derived(days.find((d) => d.day === picked) ?? days.find((d) => d.best) ?? null);
  // Heute reads the small answer kept here (abenteuer/snapshot.js): it is made again when the days or the triggers change
  $effect(() => {
    if (!loaded?.lagen.length || $dreamsQ === undefined) return;
    db.meta.put({ key: SNAP_KEY, value: makeSnap($state.snapshot(dreams), loaded.lagen, Date.now()) }).catch((err) => console.error(err));
  });
  const month = new Date(`${today}T12:00:00Z`).toLocaleDateString(locale(), { month: 'long', timeZone: 'UTC' });
</script>

<div class="nv" data-abenteuer-naechstes>
  {#if !loaded}
    <p class="load" role="status">{t('Looking at the days…')}</p>
  {:else}
    {#if loaded.home}
      <section class="card pad" aria-labelledby="nv-week" data-woche>
        <h2 id="nv-week" class="h">{t('This week fits')}</h2>
        {#if noWx}
          <p class="nowx" role="status" data-woche-ohne-wetter>{t('The weather is missing. The week needs the internet once.')}</p>
        {:else}
          <WocheStreifen {days} picked={day?.day ?? null} onpick={(d) => { picked = d; traum = null; }} />
        {/if}
      </section>
    {/if}
    {#if !noWx}<LosKarte day={day} {traum} home={!!loaded.home} />{/if}
    <TraumAusloeser {dreams} lagen={loaded.lagen} onlos={(d, l) => { traum = d; picked = l.day; }} />
  {/if}
  {#if neuland}<GemeindeZiel result={neuland} year={today.slice(0, 4)} />{/if}
  {#if adv}
    <a class="adv" href="#/trips/dreams" data-abenteuer-monat><Tent size={20} aria-hidden="true" /><span class="tx"><b>{t('Adventure of the month: {name}', { name: adv.own ? adv.text : t(adv.text) })}</b><small>{t('One small adventure in {month}. A tap opens your dreams.', { month })}</small></span></a>
  {/if}
</div>

<style>
  .nv { display: grid; gap: var(--sp-3); min-width: 0; }
  .pad { padding: var(--sp-3); }
  .h { margin: 0 0 var(--sp-2); font-size: var(--fs-section); font-weight: 700; }
  .load { color: var(--ink-3); margin: 0; }
  .nowx { margin: 0; color: var(--ink-2); }
  .adv { display: flex; gap: 10px; align-items: center; min-height: var(--tap-m); padding: 10px 14px; border-radius: 12px; background: var(--paper-2); color: var(--ink); text-decoration: none; }
  .adv :global(svg) { flex: none; }
  .tx { display: grid; min-width: 0; }
  .tx b { overflow-wrap: break-word; }
  .tx small { color: var(--ink-3); }
</style>
