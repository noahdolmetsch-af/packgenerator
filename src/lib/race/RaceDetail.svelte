<script>
  import { readLite } from '../actlite.js';
  /**
   * Paket U «Rennen»: one race (#/race/<tripId>/<part>). Builds what every part needs once (the race with
   * its suggestions, the route, the plan, the stops) and shows the five parts as tabs; each part loads on
   * its first visit. Parts get `ctx` = { trip, race, stored, save, route, pts, plan, pois, own, osm,
   * items, bikes, bike, trips, races, today, fromRides, as, sims, sim, fit, way, acts, rides }.
   */
  import { liveQuery } from 'dexie';
  import Crumb from '../flow/kit/Crumb.svelte';
  import LazyPage from '../nav/LazyPage.svelte';
  import { db } from '../db.js';
  import { racesQuery, saveRace, cacheQuery } from './store.js';
  import { raceOf, schedule, lineKm, countdown, promoteDays } from './race.js';
  import { POI_CACHE } from './outside.js';
  import { mergePois } from './more.js';
  import { paceFromRides, loadedBy, assumptionsOf, planFor, simPlan } from './strategy.js';
  import { PARTS, raceHref } from './parts.js';
  import { localDay } from '../localday.js';
  import SampleBar from './SampleBar.svelte';
  import SkippedTour from '../trip/SkippedTour.svelte'; // «Abgesagte Tour ruhig» (Noah 27.12.2026 «1a»): a race that does not take place looks cancelled here too
  import RaceJumps from './RaceJumps.svelte';
  import PlanungSum from './PlanungSum.svelte';
  import { withSampleFine } from './sample.js';
  import { atlasLine } from './atlas.js';
  import { setBox } from './view.js';
  import { bookQuery } from '../routenbuch/bookstore.js';
  import { tabsFit } from './tabsfit.js';
  import { t, tn, num } from '../i18n.svelte.js';
  import './race.css';
  import { FileText } from '@lucide/svelte';

  // `headless` (Noah «alle befunde» 29.12.2026, F1): draws nothing and only keeps the planning count with the race (PlanungSum.svelte), for the race list and Touren
  let { id, part = 'planung', box = '', headless = false } = $props();
  // «Try it» from Plan › All 40 functions: show the box (on again if it was off) and scroll to it
  $effect(() => {
    if (!box || headless) return;
    setBox(box, 'shown');
    let n = 0;
    const timer = setInterval(() => {
      const el = document.querySelector(`[data-race-box="${box}"]`);
      if (el || ++n > 40) clearInterval(timer);
      if (el) {
        el.scrollIntoView({ block: 'start', behavior: 'smooth' });
        el.classList.add('rc-flash');
        setTimeout(() => el.classList.remove('rc-flash'), 2400);
      }
    }, 100);
    return () => clearInterval(timer);
  });
  const LOAD = {
    planung: () => import('./Planung.svelte'),
    plan: () => import('./Plan.svelte'),
    map: () => import('./RaceMap.svelte'),
    climbs: () => import('./Climbs.svelte'),
    strategy: () => import('./Strategie.svelte'),
    prepare: () => import('./Prepare.svelte'),
    route: () => import('./AlongRoute.svelte'),
    routenbuch: () => import('./Routenbuch.svelte'),
    ride: () => import('./RaceMode.svelte'),
    after: () => import('./After.svelte'),
    brief: () => import('./Briefing.svelte'),
    book: () => import('./book/BookPage.svelte'),
  };
  // a trip that does not exist is `null` (not `undefined`): undefined means «still loading», so a missing race would load forever
  const tripQ = liveQuery(async () => (await db.trips.get(id)) ?? null);
  const tripsQ = liveQuery(() => db.trips.toArray());
  const itemsQ = liveQuery(() => db.items.toArray());
  const bikesQ = liveQuery(() => db.bikes.toArray());
  const racesQ = racesQuery();
  const actsQ = liveQuery(() => readLite(db, (T) => T.toArray()));
  const ridesQ = liveQuery(() => db.rides.toArray());
  const osmQ = cacheQuery(POI_CACHE + id);
  // the finished book data of this race (Noah 13.12.2026 «2a»): with it the route book is a page of its own
  const bookQ = bookQuery(id);
  const today = localDay();

  const trip = $derived($tripQ ?? undefined);
  const stored = $derived(($racesQ ?? {})[id] ?? {});
  const race = $derived(trip ? raceOf(stored, trip) : null);
  // an old sample without the fine profile gets it here (Paket U2), without «Reset»
  const route = $derived(withSampleFine(stored).route ?? trip?.route ?? null);
  const pts = $derived(lineKm(route));
  const own = $derived(Array.isArray(stored.pois) ? stored.pois : []);
  const osm = $derived($osmQ?.data ?? []);
  const pois = $derived(mergePois(own, osm));
  // Strategie: your pace (loaded apart from light), the assumptions and the three ways played through
  const fromRides = $derived(paceFromRides($actsQ ?? [], $ridesQ ?? [], loadedBy($tripsQ ?? [], stored.loadedIds ?? [])));
  // the plan inputs of the race in ONE place (planFor): the goal in days of the trip pulls the riding hours a day up when it must
  const planned = $derived(race?.start && route?.km ? planFor({ km: route.km, profile: route.profile, pois, start: race.start, stored, fromRides, goalDays: Number(trip?.days) > 1 ? trip.days : null }) : null);
  const as = $derived(planned?.as ?? assumptionsOf(stored, fromRides));
  const sims = $derived(planned?.sims ?? []);
  const fit = $derived(planned?.fit ?? null);
  const way = $derived(stored.way ?? 'mixed');
  const sim = $derived(sims.find((x) => x?.way === way) ?? null);
  // the time plan of all parts: the stages of your way (they end at the beds), else an even plan
  const plan = $derived(sim?.done ? simPlan(sim, route.km, route.profile) : race && route?.km ? schedule(race, route.km, route.profile) : null);
  const save = (patch) => saveRace(id, patch);
  // the parts wait for the stored race too: a part reads it once when it opens (Anstiege: ?climb=<n>, the minimum gain)
  const ctx = $derived(
    trip && race && $racesQ !== undefined
      ? { trip, race, stored, save, route, pts, plan, pois, own, osm, osmAt: $osmQ?.at ?? null, items: $itemsQ ?? [], bikes: $bikesQ ?? [], bike: ($bikesQ ?? []).find((b) => b.id === trip.bikeId) ?? null, trips: $tripsQ ?? [], races: $racesQ ?? {}, today, fromRides, as, sims, sim, fit, way, acts: $actsQ ?? [], rides: $ridesQ ?? [] }
      : null,
  );
  const cd = $derived(trip?.startDate ? countdown(trip.startDate, today) : null);
  // the goal in days lives on the trip (one source): an old stored goal, or one put back by a scenario, is moved there once
  $effect(() => {
    const p = !headless && trip && $racesQ !== undefined ? promoteDays(stored) : null;
    if (!p) return;
    (async () => {
      if (p.days != null && p.days !== trip.days) await db.trips.update(id, { days: p.days, updatedAt: new Date().toISOString() });
      await saveRace(id, (cur) => {
        const next = { ...cur };
        delete next.targetDays;
        return next;
      });
    })();
  });
</script>

{#if headless}
  {#if ctx}<PlanungSum {ctx} />{/if}
{:else if $tripQ === undefined}
  <p class="rc-note">{t('Loading…')}</p>
{:else if !trip}
  <div class="rc" data-page="race-missing">
    <Crumb path={[{ href: '#/race', label: t('Races') }]} here={t('Race')} />
    <h1 class="rc-h1" tabindex="-1" data-page-title>{t('This race is not here')}</h1>
    <p class="rc-text">{t('Its trip was deleted or is on another device.')}</p>
    <a class="btn" href="#/race">{t('To the races')}</a>
  </div>
{:else if trip.skipped}
  <SkippedTour {trip} />
{:else if part === 'brief'}
  {#if ctx}<LazyPage load={LOAD.brief} {ctx} />{/if}
{:else if part === 'routenbuch' && $bookQ?.data}
  {#if ctx}<LazyPage load={LOAD.book} {ctx} stored={$bookQ} />{/if}
{:else}
  <div class="rc" class:rc-is-sample={!!stored.sample} style:--rc-edit={`"✎ ${t('You can change this')}"`} data-page="race-{part}">
    <Crumb path={[{ href: '#/trips', label: t('Trips|place') }, { href: '#/race', label: t('Races') }]} here={trip.title} />
    <h1 class="rc-h1" tabindex="-1" data-page-title>{trip.title}</h1>
    <p class="rc-intro">
      {#if route?.km}{t('{km} km · {up} m up', { km: Math.round(route.km), up: num(Math.round(route.gainM ?? 0)) })}{:else}{t('No route yet: load it under «Prepare».')}{/if}
      {#if cd && cd.days >= 0}{' '}· {tn(cd.days, 'starts in {n} day', 'starts in {n} days')}{/if}
    </p>
    {#if !route?.km && atlasLine(stored.atlas)}
      {@const al = atlasLine(stored.atlas)}
      <p class="rc-note" data-race-atlas-line>{al.km && al.hm ? t('Your race list says {km} km and {hm} m up.', { km: num(al.km), hm: num(al.hm) }) : al.km ? t('Your race list says {km} km.', { km: num(al.km) }) : t('Your race list says {hm} m up.', { hm: num(al.hm) })}</p>
    {/if}
    {#if stored.sample}<SampleBar {stored} at="top" />{/if}
    <nav class="rc-tabs" aria-label={t('Parts of the race')} use:tabsFit={part}>
      {#each PARTS as p (p.key)}
        <a class="rc-tab" href={raceHref(id, p.key)} aria-current={p.key === part ? 'page' : undefined} data-race-tab={p.key}>{t(p.title)}</a>
      {/each}
    </nav>
    <!-- «Rennen detailliert planen» (Noah 27.10.2026 «1b 2b»): the check of this race on its own page -->
    <!-- Impeccable-Test Rennen F11 (Noah «alle befunde» 29.12.2026): the link stands on top only on «Ready?» (where you prepare); on the other nine tabs it stands quietly at the end, not alone in a row before the content -->
    {#if part === 'planung'}<p class="rc-brieftop"><a class="btn sm" href="#/racecheck/{encodeURIComponent(trip.id)}" data-race-to-check>{t('Race check')} ›</a></p>{/if}
    <RaceJumps {part} />
    {#if part === 'prepare'}
      <!-- Paket «Alles finden» (Noah 22.10.2026 «1a»): the briefing sheet on top, not 9 screens down -->
      <p class="rc-brieftop"><a class="btn" href="#/race/brief/{encodeURIComponent(trip.id)}" data-race-brief-top><FileText size={16} aria-hidden="true" />{t('Briefing sheet')}</a></p>
    {/if}
    {#if ctx}
      {#key part}<LazyPage load={LOAD[part]} {ctx} />{/key}
    {/if}
    {#if part !== 'planung'}<p class="rc-brieftop" data-race-to-check-end><a class="btn sm" href="#/racecheck/{encodeURIComponent(trip.id)}" data-race-to-check>{t('Race check')} ›</a></p>{/if}
    {#if stored.sample}<SampleBar {stored} at="end" />{/if}
  </div>
{/if}

<style>
  .rc-brieftop {
    margin: 0.5rem 0 0;
  }
</style>
