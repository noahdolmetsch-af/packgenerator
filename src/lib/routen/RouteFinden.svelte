<script>
  /**
   * «Find a route» (Noah 30.11.2026 «1a», «2a»): the first question of a tour. One window with three ways to a route:
   * your own routes (from your trips), the suggestions of the app, and a new one (komoot, Ride with GPS, SchweizMobil, a GPX file).
   * Every row says in a short line why it fits you (form, free time, pace, new for you, journey, weather); a tap on «Plan as a trip»
   * asks name, day and bike and makes the trip with the route. «Without a route» closes the window: the trip is made as before.
   * The reasons come from whyOf() of the tour suggestions; nothing is stored here but the new trip.
   */
  import { onMount } from 'svelte';
  import { X, MapPin, ExternalLink, Upload, Mountain, CalendarPlus, ChevronRight, Check, TriangleAlert } from '@lucide/svelte';
  import '../trip/trip.css';
  import { db } from '../db.js';
  import { PACE_KEY, paceOf } from '../pace.js';
  import { HOME_PLACE } from '../know.js';
  import { heatLines } from '../heat/heat.js';
  import { AGENDA_KEY, prefsOf } from '../agenda.js';
  import { ITEMS_KEY } from '../woche.js';
  import { loadForm } from '../form-data.js';
  import { dayAnswer } from '../flow/form/tagesantwort.js';
  import { loadCore } from '../wetter/kern.js';
  import { loadWetter, bestDay } from '../vorschlaege/wetter.js';
  import { whyOf, filterTours, splitNow, gridOf, COND_STD, TECH_STD } from '../vorschlaege/regeln.js';
  import { freeToday } from '../vorschlaege/passt.js';
  import { routeOfTour, planDefaults, bikesForTour } from '../vorschlaege/planen.js';
  import { komootFindUrl, komootSport, tripFromKomoot } from '../komoot.js';
  import { schweizMobilUrl } from '../sk/links.js';
  import { readRouteFile, splitRoute, routeFromGpx } from '../route/fromgpx.js';
  import RwgpsLink from '../sources/RwgpsLink.svelte';
  import PlanSheet from '../dreams/PlanSheet.svelte';
  import { backClose } from '../ui/backclose.js';
  import { switchTrip } from '../nav.js';
  import { localDay } from '../localday.js';
  import { dateOfChoice } from '../vorschlaege/wetter.js';
  import { t, locale, lang } from '../i18n.svelte.js';
  import { ownRoutes, routeCopy, reasonChips, MAX_APP } from './finden.js';

  let { trips = [], bikes = [], onclose, onmade = null } = $props();

  let dialog;
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  const today = localDay();
  const month = Number(today.slice(5, 7));
  let from = $state('all'); // all | own | app
  let apps = $state(null); // the suggestions load only when the window opens (the data is big)
  let ctx = $state(null); // what the reasons need; the rows show without it first
  let wx = $state(null);
  let plan = $state.raw(null); // { route, name, start, days, why }
  let msg = $state('');

  const own = $derived(ownRoutes(trips));

  onMount(async () => {
    const load = async () => {
      const [a, b, d, o] = await Promise.all([import('../vorschlaege/data/netz.js'), import('../vorschlaege/data/netz-mehr.js'), import('../vorschlaege/tage.js'), import('../vorschlaege/data/osm.js')]);
      const stages = [...a.default, ...b.default];
      return [...stages, ...(o?.default ?? []), ...d.daysOf(stages)];
    };
    const all = await load().catch(() => []);
    const [paceS, homeS, bikesR, form, rides, set2, evs, hiddenS] = await Promise.all([
      db.settings.get(PACE_KEY),
      db.settings.get(HOME_PLACE),
      db.bikes.toArray().catch(() => []),
      loadForm(today).catch(() => null),
      Promise.all([db.activities ? db.activities.toArray() : [], db.rides.toArray(), db.tracks ? db.tracks.where('kind').equals('rec').toArray() : []]).catch(() => [[], [], []]),
      db.settings.bulkGet([AGENDA_KEY, ITEMS_KEY]),
      db.gEvents.where('day').aboveOrEqual(today).limit(300).toArray().catch(() => []),
      db.settings.get('tourvorschlaege'),
    ]);
    const pace = paceOf(paceS?.value ?? null);
    const home = homeS?.value?.lat != null ? homeS.value : null;
    const [activities, ridesT, tracks] = rides;
    const grid = gridOf(heatLines({ activities, rides: ridesT, tracks, today }).filter((l) => l.kind === 'bike').map((l) => l.pts));
    const core = home ? await loadCore(db, home).catch(() => null) : null;
    const calOn = prefsOf(set2?.[0]?.value).calendar;
    const win = core ? freeToday(core, calOn ? evs : [], Array.isArray(set2?.[1]?.value) ? set2[1].value : []) : null;
    ctx = { month, pace, grid, home, mode: 'pt', win, form: dayAnswer(form?.ready)?.level ?? null, bikes: bikesR };
    const hidden = Array.isArray(hiddenS?.value?.hidden) ? hiddenS.value.hidden : [];
    // the first suggestions as the list of «Tour suggestions» shows them without your filters (the page keeps those)
    apps = splitNow(filterTours(all, { conds: COND_STD, techs: TECH_STD, home, hidden, pace }), month).fits.slice(0, MAX_APP);
    wx = await loadWetter(db, [...apps, ...own]).catch(() => null);
  });

  const hoursText = (h) => {
    // minutes in steps of ten, like the riding time on the tour page («14 h 10», not «14 h 5»)
    const total = Math.max(10, Math.round((h * 60) / 10) * 10);
    const hh = Math.floor(total / 60);
    const min = total % 60;
    if (!hh) return t('{min} min', { min });
    return min ? t('{h} h {min}', { h: hh, min }) : t('{h} h|tour', { h: hh });
  };
  const dayText = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'long' });
  const chipsOf = (r) => (ctx ? reasonChips(whyOf(r, ctx), { t, hoursText, best: wx ? bestDay(r, wx, today) : null, dayText }) : []);
  const rows = $derived([
    ...(from !== 'app' ? own.slice(0, from === 'own' ? 30 : 6).map((r) => ({ ...r, src: 'own' })) : []),
    ...(from !== 'own' ? (apps ?? []).slice(0, from === 'app' ? MAX_APP : 4).map((r) => ({ ...r, src: 'app' })) : []),
  ]);
  const nf = (n) => Math.round(n).toLocaleString('de-CH');
  const meta = (r) => `${nf(r.km)} km · ${nf(r.up)} Hm`;

  // ---- plan as a trip
  function planRow(r) {
    if (r.src === 'own') {
      const d = dateOfChoice('weekend', today);
      plan = { route: routeCopy(r), name: r.title, start: d, days: r.days, why: null };
    } else {
      const base = planDefaults(r, wx, today);
      plan = { route: routeOfTour(r), ...base };
    }
  }
  async function makeTrip({ name, start, days, bike }) {
    const all = await db.trips.toArray();
    const its = await db.items.toArray();
    const paceS = await db.settings.get(PACE_KEY);
    const trip = tripFromKomoot(plan.route, { title: name, startDate: start || null, bike, days, start: '', link: null, list: 'suggest' }, all, its, paceOf(paceS?.value ?? null));
    await db.trips.put(trip);
    onmade?.(trip);
    dialog?.close();
    switchTrip(trip.id, '#/pack');
  }

  // ---- a new route: a GPX file, or a Ride with GPS link
  async function pickGpx(e) {
    msg = '';
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    try {
      useGpx(await readRouteFile(file));
    } catch (err) {
      msg = err?.message || t('This file could not be read.');
    }
  }
  const fromLink = (text, file) => ((msg = ''), useGpx(routeFromGpx(text, file)));
  function useGpx(r) {
    if (!r) return;
    const { route } = splitRoute(r);
    plan = { route, name: route.name || '', start: dateOfChoice('weekend', today), days: 1, why: null };
  }
  const komoot = $derived(komootFindUrl(null, komootSport('bikepacking')));
  const sm = $derived(schweizMobilUrl(lang.v));
</script>

<dialog use:backClose class="sheet vdlg from-below routefinden" bind:this={dialog} {onclose} aria-labelledby="rf-h" data-route-finden>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="rf-h" class="title">{t('Find a route')}</h2>
      <p class="vd-sub">{t('The app calculates riding time, darkness and weather from the route.')}</p>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  <div class="rf-src" role="group" aria-label={t('Where from')}>
    {#each [['all', 'All|route'], ['own', 'My routes'], ['app', 'Suggestions of the app']] as [k, label] (k)}
      <button type="button" class="tp-chip" aria-pressed={from === k} data-rf-from={k} onclick={() => (from = k)}>{t(label)}</button>
    {/each}
  </div>

  {#if !rows.length}
    <p class="rf-empty" data-rf-empty>
      {#if from === 'own'}{t('You have no route of your own yet. Load a GPX file below, or plan one with komoot.')}
      {:else if apps === null}{t('Loading the suggestions …')}
      {:else}{t('No route found. Plan a new one below.')}{/if}
    </p>
  {/if}
  <ul class="rf-rows">
    {#each rows as r (r.id)}
      <li data-rf-row={r.src} class="rf-row">
        <div class="rf-h">
          <b>{r.title}</b>
          <span class="rf-tag" class:app={r.src === 'app'}>{r.src === 'own' ? t('My route') : t('Suggestion')}</span>
        </div>
        <p class="rf-m num"><Mountain size={14} aria-hidden="true" />{meta(r)}{#if r.src === 'own' && r.date}{' · '}{r.date.slice(0, 4)}{/if}</p>
        {#if ctx}
          {@const chips = chipsOf(r)}
          {#if chips.length}
            <p class="rf-why" data-rf-why><small>{t('Why this fits')}:</small>
              {#each chips as c (c.k)}<span class="rf-chip" class:warn={c.tone !== 'ok'}>{#if c.tone === 'ok'}<Check size={14} aria-hidden="true" />{:else}<TriangleAlert size={14} aria-hidden="true" />{/if}{c.text}</span>{/each}
            </p>
          {/if}
        {/if}
        <div class="rf-a">
          <button type="button" class="btn sm ink" data-rf-plan onclick={() => planRow(r)}><CalendarPlus size={16} aria-hidden="true" />{t('Plan as a trip')}</button>
          {#if r.src === 'app'}<a class="btn sm" href={`#/trips/vorschlaege/${r.id}`} onclick={() => dialog.close()}>{t('Look at it')}<ChevronRight size={14} aria-hidden="true" /></a>{/if}
        </div>
      </li>
    {/each}
  </ul>
  {#if from !== 'own'}<p class="rf-more"><a href="#/trips/vorschlaege" onclick={() => dialog.close()}>{t('All suggestions with filters ›')}</a></p>{/if}

  <section class="rf-new" aria-labelledby="rf-new-h" data-rf-new>
    <h3 id="rf-new-h">{t('Plan a new route')}</h3>
    <ul class="rf-links">
      <li><a class="btn sm" href={komoot} target="_blank" rel="noopener noreferrer"><MapPin size={16} aria-hidden="true" />komoot<ExternalLink size={14} aria-hidden="true" /></a></li>
      <li><a class="btn sm" href="https://ridewithgps.com/routes" target="_blank" rel="noopener noreferrer"><MapPin size={16} aria-hidden="true" />Ride with GPS<ExternalLink size={14} aria-hidden="true" /></a></li>
      <li><a class="btn sm" href={sm} target="_blank" rel="noopener noreferrer"><MapPin size={16} aria-hidden="true" />SchweizMobil<ExternalLink size={14} aria-hidden="true" /></a></li>
      <li><label class="btn sm" data-rf-gpx><Upload size={16} aria-hidden="true" />{t('Load a GPX file')}<input type="file" accept=".gpx,application/gpx+xml" onchange={pickGpx} hidden /></label></li>
    </ul>
    <RwgpsLink onload={fromLink} label={t('Link from Ride with GPS')} />
    <p class="rf-fine">{t('Plan it there, share the route as a GPX file to this app or load it here: the trip with the route is made right away.')}</p>
    {#if msg}<p class="rf-err" role="alert">{msg}</p>{/if}
  </section>

  <div class="vd-foot">
    <button type="button" class="btn" data-rf-without onclick={() => dialog.close()}>{t('Without a route')}</button>
  </div>
</dialog>

{#if plan}
  <PlanSheet title={t('Plan the tour')} sub={plan.why === 'good' ? t('The start is the best weather day of the next days. You can change it.') : t('A trip draft from this route: the route comes with it.')} name={plan.name} start={plan.start} days={plan.days} bikes={bikesForTour(bikes)} onsave={makeTrip} onclose={() => (plan = null)} />
{/if}

<style>
  .routefinden { width: min(560px, calc(100vw - 24px)); }
  .rf-src { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 12px; }
  .rf-src .tp-chip { min-height: var(--tap); }
  .rf-rows { list-style: none; margin: 0; padding: 0; display: grid; gap: 10px; }
  .rf-row { display: grid; gap: 6px; padding: 12px; background: var(--card, var(--paper)); border: 1px solid var(--line); border-radius: var(--radius); }
  .rf-h { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; overflow-wrap: break-word; }
  .rf-tag { flex: none; font-size: var(--fs-small); color: var(--ink-2); border: 1px solid var(--line); border-radius: 999px; padding: 1px 8px; }
  .rf-tag.app { color: var(--hi); border-color: var(--hi); }
  .rf-m { display: flex; align-items: center; gap: 6px; margin: 0; font-size: var(--fs-small); color: var(--ink-2); }
  .rf-why { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; margin: 0; }
  .rf-why small { color: var(--ink-3); font-size: var(--fs-small); }
  .rf-chip { display: inline-flex; align-items: center; gap: 4px; font-size: var(--fs-small); color: var(--ok); background: var(--paper-2); border-radius: 999px; padding: 2px 8px; }
  .rf-chip.warn { color: var(--warn); }
  .rf-a { display: flex; flex-wrap: wrap; gap: 8px; }
  .rf-a .btn { min-height: var(--tap); }
  .rf-empty { margin: 0 0 12px; color: var(--ink-2); }
  .rf-more { margin: 10px 0 0; font-size: var(--fs-small); }
  .rf-new { margin: 18px 0 0; padding-top: 14px; border-top: 1px solid var(--line); display: grid; gap: 10px; }
  .rf-new h3 { margin: 0; font-size: var(--fs-card); }
  .rf-links { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
  .rf-links .btn { min-height: var(--tap); display: inline-flex; align-items: center; gap: 6px; }
  .rf-fine { margin: 0; color: var(--ink-3); font-size: var(--fs-small); }
  .rf-err { margin: 0; color: var(--bad); }
</style>
