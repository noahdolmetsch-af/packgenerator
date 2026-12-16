<script>
  /**
   * «Route ändern» (Noah «1 2 4 5» 16.12.2026, Idee 2): the window to change the route of a trip. Tap the map where the route should pass;
   * the bike router plans the way over that place (a little before and after the nearest place of the route, aendern.js) and the
   * window shows the new line with what it changes (km and climb). «Use this route» hands the new route to the trip (onapply, the
   * trip change with Undo of the Pack page); the window stays open for the next change. Nothing is asked without a tap.
   */
  import { untrack } from 'svelte';
  import { liveQuery } from 'dexie';
  import { Route, X, RotateCcw } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, num } from '../i18n.svelte.js';
  import { backClose } from '../ui/backclose.js';
  import { bikeFor, LIVE_BIKE_KEY } from '../live/saveride.js';
  import { suggestProfile } from '../live/wiefaehrst.js';
  import { askRouter, routerMsg, PROFILES, PROFILE_STD } from '../reroute.js';
  import { WAYS_KEY, cleanMemory, nearBadWays, circlesOf } from '../live/wegegedaechtnis.js';
  import ReserveNote from '../live/ReserveNote.svelte';
  import { windowOf, wayOf, spliceRoute, deltaOf, FAR_KM } from './aendern.js';
  import '../bikes/velo-dlg.css';

  /** route: the route of the trip; tripBikeId: its bike (the way of riding is suggested from it); onapply(route): the new route; onclose */
  let { route, tripBikeId = null, onapply, onclose } = $props();
  let dialog = $state();
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  // «Wie fährst du?» and «Wege-Gedächtnis»: as in the window «Neu planen zu …» of the live map
  const bikesQ = liveQuery(() => db.bikes.toArray());
  const lastBikeQ = liveQuery(() => db.settings.get(LIVE_BIKE_KEY));
  const bike = $derived(bikeFor(tripBikeId ? { bikeId: tripBikeId } : null, $bikesQ ?? [], $lastBikeQ?.value ?? null));
  const suggested = $derived(suggestProfile(bike));
  const memQ = liveQuery(() => db.settings.get(WAYS_KEY));
  const avoid = $derived(cleanMemory($memQ?.value).ways.filter((w) => w.rating === 'down'));
  let chosen = $state(null);
  const profile = $derived(chosen ?? suggested ?? PROFILE_STD);

  let current = $state.raw(untrack(() => route)); // the route as it is now (it changes with every «Use this route»)
  let via = $state(null); // [lat, lon] of the tapped place
  let busy = $state(false);
  let err = $state('');
  let result = $state.raw(null); // { route, delta, reserve }
  let applied = $state(0);

  const win = $derived(via ? windowOf(current.line, via) : null);
  const problem = $derived.by(() => {
    if (!via || win) return '';
    return nearOnRoute ? t('The route already passes here. Tap a place farther away.') : t('That place is too far from the route for a detour (more than {km} km).', { km: FAR_KM });
  });
  // a tapped place on the route is «near», one far away is «far»: windowOf says null for both, the text tells them apart
  const nearOnRoute = $derived.by(() => {
    if (!via) return false;
    let best = Infinity;
    for (const p of current.line) best = Math.min(best, Math.hypot((p[0] - via[0]) * 111.2, (p[1] - via[1]) * 75.7));
    return best * 1000 <= 120;
  });
  const lines = $derived([{ id: 'old', pts: current.line, n: 1, src: 'gpx' }, ...(result ? [{ id: 'new', pts: result.route.line, n: 2, src: 'gpx' }] : [])]);

  function tap(p) {
    if (busy) return;
    via = p;
    result = null;
    err = '';
  }
  async function plan() {
    if (!win || busy) return;
    busy = true;
    err = '';
    result = null;
    try {
      const way = wayOf(current.line, win, via);
      const near = avoid.length ? nearBadWays(avoid, way) : [];
      const nogos = circlesOf(near);
      let r;
      try {
        r = await askRouter(way, profile, fetch, 0, nogos.length ? { nogos } : {});
      } catch (e) {
        if (!nogos.length || e?.message !== 'noroute') throw e;
        r = await askRouter(way, profile, fetch, 0);
      }
      const next = spliceRoute(current, win, r);
      result = { route: next, delta: deltaOf(current, next), reserve: !!r.via };
    } catch (e) {
      err = t(routerMsg(e));
    } finally {
      busy = false;
    }
  }
  function take() {
    if (!result) return;
    onapply?.(result.route);
    current = result.route;
    applied += 1;
    via = null;
    result = null;
  }
  const sign = (v) => (v > 0 ? '+' : v < 0 ? '−' : '±');
  const numTxt = (v) => num(Math.abs(Math.round(v * 10) / 10));
  const deltaText = $derived.by(() => {
    if (!result) return '';
    const d = result.delta;
    const base = t('{km} km ({d} km)', { km: num(Math.round(result.route.km * 10) / 10), d: `${sign(d.km)}${numTxt(d.km)}` });
    return d.gainM == null || !result.route.gainM ? base : `${base} · ${t('{up} m up ({du} m)', { up: num(Math.round(result.route.gainM)), du: `${sign(d.gainM)}${num(Math.abs(d.gainM))}` })}`;
  });
</script>

<dialog class="sheet vdlg" bind:this={dialog} use:backClose onclose={() => onclose?.()} aria-labelledby="ra-h" data-route-aendern>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="ra-h"><Route size={20} aria-hidden="true" /> {t('Change the route')}</h2>
      <p class="vd-sub">{t('Tap the map where the route should pass. The app plans the way over that place and keeps the rest of the route as it is.')}</p>
    </div>
    <button type="button" class="btn icon" aria-label={t('Close')} onclick={() => dialog?.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  <div class="ra-map" data-ra-map>
    {#await import('../spur/TourMap.svelte') then m}<m.default {lines} marker={via} height={300} onmap={tap} label={t('Map of the route: tap where the route should pass')} />{:catch}{/await}
  </div>

  <label class="ra-set">
    <span class="ra-lbl">{t('How do you ride?')}</span>
    <select value={profile} onchange={(e) => (chosen = e.currentTarget.value)} data-ra-profile>
      {#each PROFILES as p (p.key)}<option value={p.key}>{t(p.name)}</option>{/each}
    </select>
  </label>

  {#if !via}
    <p class="ra-note" role="status" data-ra-hint>{t('No place chosen yet.')}</p>
  {:else if problem}
    <p class="ra-note err" role="status" data-ra-problem>{problem}</p>
  {:else if !result}
    <button type="button" class="btn hi" disabled={busy} onclick={plan} data-ra-plan><Route size={20} aria-hidden="true" />{busy ? t('Planning …|route') : t('Plan the way over this place')}</button>
    <p class="ra-note" data-ra-note>{t('To plan the way, the app sends three points (a little before the place, the place and a little after it) to brouter.de (free, no account). The service keeps such requests for two weeks. Nothing else leaves the device.')} {t('If brouter.de does not answer, the app asks once at a reserve router (valhalla1.openstreetmap.de, then routing.openstreetmap.de), which gets the same points.')}</p>
  {:else}
    <div class="ra-out" role="status" data-ra-result>
      {#if result.reserve}<ReserveNote cls="ra-note" />{/if}
      <b class="num">{deltaText}</b>
    </div>
    <div class="ra-row">
      <button type="button" class="btn hi" onclick={take} data-ra-take>{t('Use this route')}</button>
      <button type="button" class="btn" onclick={() => ((via = null), (result = null))} data-ra-other><RotateCcw size={16} aria-hidden="true" />{t('Another place')}</button>
    </div>
  {/if}
  {#if err}<p class="ra-note err" role="alert" data-ra-err>{err}</p>{/if}
  {#if applied}<p class="ra-note" role="status" data-ra-applied>{t('The route of the trip is changed. You can undo it on the page of the trip.')}</p>{/if}
</dialog>

<style>
  .ra-map {
    margin: 0 0 12px;
    border-radius: var(--radius-card);
    overflow: hidden;
  }
  .ra-set {
    display: grid;
    gap: 4px;
    margin: 0 0 12px;
  }
  .ra-lbl {
    font-weight: 600;
  }
  .ra-set select {
    min-height: var(--tap);
    padding: 6px 10px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
  }
  .ra-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .ra-out {
    display: grid;
    gap: 4px;
    padding: 10px 12px;
    margin: 0 0 12px;
    border-radius: var(--radius-card);
    background: var(--paper-2);
  }
  .ra-note {
    margin: 8px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .ra-note.err {
    color: var(--warn, var(--ink));
  }
  h2 :global(svg) {
    vertical-align: -3px;
  }
</style>
