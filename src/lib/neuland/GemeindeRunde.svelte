<script>
  /**
   * «Eine Runde für dich» on Neue Gemeinden (Noah 27.11.2026 «2b 3a», Paket 3): the app picks open municipalities around home that fit the time
   * (jagd-runde.js), asks the free bike router once for the real way (one request per tap, never in the background) and counts the new
   * municipalities on the line it gets back. «Plan as a trip» makes a trip with the round, «GPX for the Garmin» gives it to the Garmin,
   * «Another round» takes the next best plan. Everything is a suggestion; your rides and Neuland are only read.
   * items: the municipalities; visited: Map; home: { lat, lon }; fromName: place name or null; sportKey: 'mtb' | 'gravel' | 'road'; windowKey: 'half' | 'day'.
   */
  import { liveQuery } from 'dexie';
  import { tick } from 'svelte';
  import { Route, Download, RefreshCw, Sparkles, MapPin } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn, num } from '../i18n.svelte.js';
  import { sortBikes } from '../bikes.js';
  import { quickStart } from '../quickstart.js';
  import { freeTitle } from '../dayride.js';
  import { routeStats } from '../route.js';
  import { gpxString, saveGpx } from '../gpxout.js';
  import { switchTrip } from '../nav.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { homeForecast } from '../home-weather.js';
  import { gpxOfRound } from '../ueberraschung.js';
  import { routerMsg } from '../reroute.js';
  import RouterNote from '../live/RouterNote.svelte';
  import ReserveNote from '../live/ReserveNote.svelte';
  import { budgetKm, sportOf, openPoints, planRounds, planGemeindeRunde } from './jagd-runde.js';
  import { gridFor } from './jagd.js';

  let { items = [], visited = new Map(), home, fromName = null, sportKey = 'mtb', windowKey = 'day' } = $props();
  const tripsQ = liveQuery(() => db.trips.toArray());

  const km = $derived(budgetKm(sportKey, windowKey));
  let plans = $state(null); // the plans of this sport, time and state of your rides; made on the first tap
  let idx = $state(0);
  let busy = $state(false);
  let err = $state('');
  let round = $state(null);
  // another sport, another time or a new state of your rides: start again
  const stamp = $derived(`${sportKey}|${windowKey}|${visited.size}|${home?.lat}|${home?.lon}`);
  $effect(() => {
    stamp;
    plans = null;
    idx = 0;
    round = null;
    err = '';
  });

  const timeOf = (min) => (min >= 60 ? t('{h} h {m} min', { h: Math.floor(min / 60), m: String(min % 60).padStart(2, '0') }) : t('{m} min', { m: min }));
  const title = $derived(round ? t('Round for new municipalities: +{n}', { n: round.fresh.length }) : '');
  const NAMES = 6;
  const namesOf = (fresh) => {
    const list = fresh.slice(0, NAMES).map((m) => m.name);
    return fresh.length > NAMES ? t('{names} and {n} more', { names: list.join(', '), n: fresh.length - NAMES }) : list.join(', ');
  };

  async function ask(next = false) {
    if (busy || !km) return;
    busy = true;
    err = '';
    try {
      await tick(); // the button shows «Looking for a round…» before the plan is worked out
      if (!plans) plans = planRounds(openPoints(items, visited), home, km, { max: 4 });
      if (!plans.length) throw new Error('noroute');
      const i = next ? (idx + 1) % plans.length : idx;
      round = await planGemeindeRunde(home, plans[i], sportKey, items, visited, { grid: gridFor(items) });
      idx = i;
    } catch (e) {
      err = t(routerMsg(e, { round: true, noroute: 'No round with new municipalities fits here. Try another time or sport.' }));
    } finally {
      busy = false;
    }
  }

  async function gpx() {
    await saveGpx(gpxString({ name: title, line: round.line }), title);
  }

  async function plan() {
    if (!round || busy) return;
    busy = true;
    try {
      const trips = ($tripsQ ?? []).map((x) => ({ ...x }));
      const bikes = sortBikes((await db.bikes.toArray()).map((b) => ({ ...b })));
      const its = await db.items.toArray();
      const forecast = navigator.onLine ? await homeForecast(db).catch(() => null) : null;
      const trip = await quickStart(db, { trips, bikes, items: its, forecast });
      if (!trip) {
        err = t('First add a bike: Bikes › «Add bike».');
        return;
      }
      const gpxData = gpxOfRound(round, title);
      const route = gpxData ? { ...routeStats(gpxData, 'neue-gemeinden-runde.gpx'), wpts: [] } : null;
      const hours = Math.max(1, Math.round((round.min / 60) * 2) / 2);
      await db.trips.update(trip.id, { title: freeTitle(title, trips), hours, ...(route ? { route } : {}) });
      switchTrip(trip.id, '#/pack');
      offerDone(t('Round planned: {km} km. Undo deletes the trip.', { km: num(Math.round(round.km)) }), () => db.trips.delete(trip.id));
    } finally {
      busy = false;
    }
  }
</script>

<section class="card pad gr" aria-labelledby="gr-h" data-ng-round>
  <h2 id="gr-h"><Sparkles size={20} aria-hidden="true" />{t('A round planned for you')}</h2>
  {#if !km}
    <p class="gr-p" data-ng-round-none>{t('For a weekend there is no round planned for you: it needs two days. The list shows tours of several stages.')}</p>
  {:else}
    <p class="gr-p">{fromName ? t('From {from}: the app picks open municipalities that fit about {km} km and asks the bike router for the real way.', { from: fromName, km: num(km) }) : t('From Zurich main station (set your home place for a round from home): the app picks open municipalities that fit about {km} km and asks the bike router for the real way.', { km: num(km) })}</p>
    <div class="gr-acts">
      <button type="button" class="btn hi" disabled={busy} onclick={() => ask(false)} data-ng-plan><Route size={20} aria-hidden="true" />{busy ? t('Looking for a round…') : round ? t('Plan again') : t('Plan a round')}</button>
    </div>
    {#if round}
      <div class="gr-out" role="status" data-ng-result>
        <span class="gr-new" data-ng-result-fresh={round.fresh.length}><b>+{num(round.fresh.length)}</b> {tn(round.fresh.length, 'new municipality', 'new municipalities')}</span>
        <span class="gr-nums num">{round.gainM == null ? t('{km} km · about {time}', { km: num(Math.round(round.km)), time: timeOf(round.min) }) : t('{km} km · {up} m up · about {time}', { km: num(Math.round(round.km)), up: num(round.gainM), time: timeOf(round.min) })} · {t(sportOf(round.sport).name)}</span>
        <span class="gr-names" data-ng-result-names>{namesOf(round.fresh)}</span>
        <span class="gr-line"><MapPin size={14} aria-hidden="true" />{fromName ? t('From {from} and back, through {n} municipalities.', { from: fromName, n: round.all.length }) : t('From Zurich main station and back, through {n} municipalities.', { n: round.all.length })}</span>
        {#if round.via}<ReserveNote cls="gr-note" />{/if}
      </div>
      <div class="gr-acts">
        <button type="button" class="btn hi" disabled={busy} onclick={plan} data-ng-round-trip><Route size={20} aria-hidden="true" />{t('Plan as a trip')}</button>
        <button type="button" class="btn" disabled={busy} onclick={gpx} data-ng-round-gpx><Download size={20} aria-hidden="true" />{t('GPX for the Garmin')}</button>
        {#if plans?.length > 1}<button type="button" class="btn" disabled={busy} onclick={() => ask(true)} data-ng-round-again><RefreshCw size={20} aria-hidden="true" />{t('Another round')}</button>{/if}
      </div>
    {/if}
    {#if err}
      <p class="gr-note err" role="alert" data-ng-round-err>{err}</p>
      <button type="button" class="btn" disabled={busy} onclick={() => ask(false)} data-ng-round-retry><RefreshCw size={20} aria-hidden="true" />{t('Try again')}</button>
    {/if}
    <RouterNote round cls="gr-note" />
  {/if}
</section>

<style>
  .gr { display: grid; gap: var(--sp-2); min-width: 0; }
  .gr h2 { display: flex; align-items: center; gap: 8px; margin: 0; font-size: var(--fs-sub); }
  .gr-p { margin: 0; color: var(--ink-2); overflow-wrap: break-word; }
  .gr-acts { display: flex; flex-wrap: wrap; gap: 8px; }
  .pad { padding: var(--sp-3); }
  .gr-out { display: grid; gap: 4px; padding: 10px 12px; border-radius: var(--radius-card); background: var(--paper-2); min-width: 0; }
  .gr-new { color: var(--accent-ink); font-size: var(--fs-section); }
  .gr-new b { font-size: var(--fs-page); line-height: 1.1; }
  .gr-nums { color: var(--ink-2); overflow-wrap: break-word; }
  .gr-names { font-weight: 600; overflow-wrap: break-word; }
  .gr-line { display: flex; gap: 6px; align-items: flex-start; color: var(--ink-3); font-size: var(--fs-small); overflow-wrap: break-word; }
  .gr-line :global(svg) { flex: none; margin-top: 3px; }
  .gr :global(.gr-note) { display: block; margin: 0; color: var(--ink-3); font-size: var(--fs-small); overflow-wrap: break-word; }
  .gr :global(.gr-note.err) { color: var(--warn, var(--ink)); }
</style>
