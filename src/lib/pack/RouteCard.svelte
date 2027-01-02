<script>
  /**
   * v0.102.0 Design-Refresh P4 «Touren» (T3 «Strecke», approved 12.10.2026 «Touren T1–T6 freigegeben»):
   * the route of a trip on Plan: the map with the start, the places of the nights and the finish, the
   * height profile, and one line «184 km · 2 Nächte · Biel → Chasseral → Delémont». «GPX ersetzen» or,
   * without a route, «GPX-Strecke hinzufügen» reads a file on the device (route.js), as in the trip
   * conditions; nothing is sent anywhere. onchange(fn): the trip change of Pack (with Undo).
   * Under the map: «Brunnen und Velo-Werkstätten an der Strecke» (route/RoutePois.svelte), only on a tap.
   * «Tour planen mit GPX» (20.10.2026): the simple profile became the fine, zoomable one with every climb
   * (route/RouteClimbs.svelte).
   */
  import { readRouteFile, routeFromGpx, splitRoute } from '../route/fromgpx.js'; // «Neue Quellen» 20.10.2026: with the GPX waypoints
  import { rwgpsSource } from '../route/quelle.js';
  import PasstHier from '../ui/PasstHier.svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import LinkRow from '../ui/LinkRow.svelte';
  import RouteCheck from '../route/RouteCheck.svelte';
  import FlugKnopf from '../flug/FlugKnopf.svelte';
  import RouteKnown from '../route/RouteKnown.svelte'; // S3 «Route kennt deine Erfahrung»
  import RwgpsLink from '../sources/RwgpsLink.svelte';
  import { stagePlan, hasStages } from '../stages.js';
  import StaticMap from '../ui/StaticMap.svelte';
  import RoutePois from '../route/RoutePois.svelte';
  import { t, tn, num } from '../i18n.svelte.js';
  import { phone } from '../media.svelte.js';
  import { hoursText } from '../komoot.js';
  import { tourPace } from './tourpace.js'; // the same riding time as the line «Riding hours» (Noah 30.11.2026 «1a»)
  import { liveQuery } from 'dexie';
  import { PACE_KEY } from '../pace.js';
  import { loadWerte } from '../review/actdata.js';
  import { db } from '../db.js';
  import { minOf, climbMarks, planClimbs } from '../route/routeclimbs.js';
  import { distKm } from '../route.js';
  import { kmPoints, spotAt, stretchOf, stopsOf, STOP_NAMES } from '../map/profilkarte.js';
  import { readPois, fitsRoute } from '../route/pois.js';
  import { readRoute } from '../orte/strecke.js';
  import { tick } from 'svelte';
  import { ChevronRight, Upload, Maximize2 } from '@lucide/svelte';

  // onplan: opens «Plan the stages» (the window lives in CalmPack and is shared with the card of the stages)
  let { trip, onchange, onplan = null } = $props();
  // «Karte soll anklickbar und vergrössbar werden» (Noah 18.12.2026): a tap on the map opens it big (zoom, move, nights, climbs)
  let bigMap = $state(false);

  const route = $derived(trip.route ?? null);
  const plan = $derived(hasStages(trip) ? stagePlan(trip) : []);
  const nights = $derived(plan.filter((s) => s.night).length);
  const names = $derived([plan[0]?.from, ...plan.map((s) => s.to)].filter(Boolean));
  // the climbs of the list under the map (RouteClimbs tells which ones it shows): one numbered dot each, a tap opens it
  let climbList = $state.raw([]);
  // «Höhenprofil und Karte gemeinsam bewegen» (Noah 20.12.2026): the mouse or the finger in the profile moves a dot on the map, a zoomed stretch shows on the map too
  let profKm = $state(null);
  let profView = $state.raw(null);
  const kmPts = $derived(route?.line?.length > 1 ? kmPoints(route) : []);
  const mapCursor = $derived(spotAt(kmPts, profKm));
  const mapPart = $derived(stretchOf(kmPts, profView));
  // Schritt 2: the stops of the tour (planned places to eat, the fuel plan, fountains and bike shops) in the profile and on the map;
  // the one near the cursor, or the row under the mouse, lights up on the map; a tap on a row's sign jumps there
  let pois = $state.raw(null);
  let shut = $state.raw(null); // the places closed when you get there (route/RoutePois.svelte → the map and the profile mark them)
  let gaps = $state.raw(null); // the stretches without water, shop or petrol station (route/RoutePois.svelte → the profile colours them)
  // Noah 29.12.2026 «3a»: the ground along the route (asked with the fountains), a strip under the profile
  let ground = $state(null);
  let places = $state.raw([]);
  let hotStop = $state.raw(null);
  let jump = $state.raw(null);
  let mapEl = $state();
  $effect(() => {
    const mine = trip;
    const id = mine?.id;
    if (!id) return;
    readPois(db, id)
      .then((c) => mine === trip && ((pois = fitsRoute(c, mine) ? c.items : null), (ground = fitsRoute(c, mine) ? (c.ground ?? null) : null)))
      .catch(() => ((pois = null), (ground = null)));
    readRoute(id).then((l) => mine === trip && (places = l)).catch(() => (places = []));
  });
  const stopLabel = (kind, name) => [t(STOP_NAMES[kind] ?? STOP_NAMES.food), name].filter(Boolean).join(' · ');
  const stops = $derived(
    route?.line?.length > 1
      ? stopsOf({ pois, places, label: stopLabel }).map((s) => {
          if (s.planned) return { ...s, label: t('{what} (planned)', { what: s.label }) };
          return shut?.has(String(s.id).replace(/^poi-/, '')) ? { ...s, shut: true, label: `${s.label} · ${t('closed when you arrive')}` } : s;
        })
      : [],
  );
  const stopMarks = $derived(stops.map((s) => ({ lat: s.lat, lon: s.lon, kind: 'stop', key: s.id, group: s.kind, planned: s.planned, shut: !!s.shut, hot: hotStop?.id === s.id })));
  async function pickPoi(p, how) {
    const s = stops.find((x) => x.id === `poi-${p.id}`);
    if (!s) return;
    hotStop = s;
    jump = { km: s.km, at: Date.now() };
    if (how === 'tap') {
      await tick();
      mapEl?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    }
  }
  let climbTap = $state(null);
  const marks = $derived.by(() => {
    if (!route) return [];
    const out = climbMarks(route.line, climbList, route.km);
    // Noah 29.11.2026: «Start» and «Ziel» are written on the map, with the place names when the stages have them
    // a round trip ends where it starts: one dot, one label «Start and finish» (two labels would lie on top of each other)
    const loop = !!route.start && !!route.end && distKm(route.start, route.end) < 1;
    if (route.start) out.push({ ...route.start, kind: 'start', label: loop ? t('Start and finish') : plan[0]?.from || t('Start') });
    for (const s of plan) if (s.night && s.end) out.push({ ...s.end, kind: 'camp', label: s.to });
    if (route.end && !loop) out.push({ ...route.end, kind: 'end', label: plan.at(-1)?.to || t('Finish') });
    return out;
  });
  // Touren impeccable 4b (Noah 24.11.2026 «1-5a»): the four numbers of the route like the page of a suggestion
  // (distance, ascent, climbs, riding time); the line under the map keeps only the night stops and the places
  const paceQ = liveQuery(() => db.settings.get(PACE_KEY));
  const werteQ = liveQuery(() => loadWerte(db));
  // Klicktest A2: a ski tour is no bike ride: its time is the climb time of the guide (SAC), and the bike-only helpers stay out
  const isSki = $derived(trip.domain === 'ski');
  const tp = $derived(route && !isSki ? tourPace({ trip, paceValue: $paceQ?.value, werte: $werteQ }) : null);
  const rideMin = $derived(route ? (isSki ? Number(trip.ski?.plan?.timeMin) || null : tp.minutes) : null);
  const hasProfile = $derived(!!route && (route.profile?.length > 1 || !!route.profileFine));
  const climbN = $derived(route && hasProfile ? planClimbs({ route, minGain: minOf(trip) }).length : null);
  const nums = $derived(
    route
      ? [
          { key: 'km', value: `${num(Math.round(route.km))}`, unit: 'km', name: t('Distance') },
          route.gainM ? { key: 'gain', value: num(Math.round(route.gainM)), unit: 'Hm', name: t('Ascent') } : null,
          climbN != null ? { key: 'climbs', value: num(climbN), unit: '', name: t('Climbs|race') } : null,
          rideMin ? { key: 'time', value: hoursText(rideMin), unit: '', name: isSki ? t('Climb time|guide') : t('Riding time') } : null,
        ].filter(Boolean)
      : [],
  );
  // Impeccable Packen (Noah 02.01.2027 «alles a», 1a): with a route the card is ONE closed line «Route · 291 km · 14 989 Hm · 13 Anstiege ›», so the packing
  // list stands about three screens higher; a tap opens map, profile, climbs and places, and this device remembers that it was opened (the setting of the look, not of the trip)
  const OPEN_KEY = 'pack.routeOpen';
  const wasOpen = () => {
    try {
      const v = localStorage.getItem(OPEN_KEY);
      return v == null ? globalThis.__pgRouteOpen === true : v === '1'; // a browser test may ask for it open (__pgRouteOpen, like __pgPackView)
    } catch {
      return globalThis.__pgRouteOpen === true;
    }
  };
  let open = $state(wasOpen());
  const remember = () => {
    try {
      localStorage.setItem(OPEN_KEY, open ? '1' : '0');
    } catch {
      /* this device keeps no notes: the card simply stays closed next time */
    }
  };
  const sumLine = $derived(
    route
      ? [
          `${num(Math.round(route.km))} km`,
          route.gainM ? `${num(Math.round(route.gainM))} Hm` : '',
          climbN ? `${num(climbN)} ${t('Climbs|race')}` : '',
        ]
          .filter(Boolean)
          .join(' · ')
      : '',
  );
  const sub = $derived(route ? (nights ? tn(nights, '{n} night stop', '{n} night stops') : '') : t('No route yet'));
  const foot = $derived(route ? names.join(' → ') : '');

  let msg = $state('');
  let fileEl = $state(null); // the file field of «Add GPX route»; the button in the empty state opens it
  async function pick(event) {
    const file = event.currentTarget.files[0];
    event.currentTarget.value = '';
    if (!file) return;
    try {
      const r = await readRouteFile(file);
      msg = '';
      offer(r);
    } catch (err) {
      msg = err?.message || t('This file could not be read.');
    }
  }
  // as in the trip conditions: the start of the route becomes the weather place when there is none
  const useRoute = (r) => onchange((tr) => ({ route: r, ...(tr.place ? {} : { place: { name: r.name ? t('Start of {name}', { name: r.name }) : t('Route start'), ...r.start } }) }));
  // Touren-Ideen 41 «Route prüfen»: jumps, loops or missing heights → the hints first, the person decides
  let pending = $state.raw(null); // { route, check }
  function offer(r) {
    const p = splitRoute(r);
    if (p.check && !p.check.ok) pending = p;
    else ((pending = null), useRoute(p.route));
  }
  // «Route ändern» (Noah «1 2 4 5» 16.12.2026): the window plans a way over a tapped place; the trip takes the new route (Undo on the page of the trip)
  let aendernOpen = $state(false);
  const useChanged = (r) => onchange((tr) => ({ route: r }));
  const usePending = () => (pending && useRoute(pending.route), (pending = null));
  // «Neue Quellen» 20.10.2026: the GPX of a Ride with GPS link, read like a file
  const fromLink = (text, file, ref) => ((msg = ''), offer(routeFromGpx(text, file, rwgpsSource(ref))));
</script>

<!-- «Tour planen mit GPX» (Noah 20.10.2026 «3a und b»): the fine profile coloured by gradient and every
     climb, loaded on first use (the race code: map/ProfileStrip.svelte, race/climbs-lib.js) -->
{#snippet figures()}
  {#if nums.length}
    <ul class="nums" data-route-nums>
      {#each nums as n (n.key)}
        <li data-route-num={n.key}><b class="num">{n.value}{#if n.unit}{' '}<small>{n.unit}</small>{/if}</b><span>{n.name}</span></li>
      {/each}
    </ul>
  {/if}
{/snippet}

{#snippet climbs()}
  {#if route.profile?.length > 1 || route.profileFine}
    {#await import('../route/RouteClimbs.svelte') then m}<m.default {trip} pick={climbTap} onclimbs={(l) => (climbList = l)} oncursor={route?.line?.length > 1 ? (k) => (profKm = k) : null} onstretch={(v) => (profView = v)} {stops} {gaps} onstop={(st) => (hotStop = st)} {jump} pace={tp?.pace ?? null} {ground} peek={route?.line?.length > 1 ? { line: route.line, km: route.km, el: mapEl } : null} />{:catch}<p class="foot">{t('The profile could not be loaded. Online again, open the trip once more.')}</p>{/await}
  {/if}
{/snippet}

{#snippet inner()}
    {#if route?.line?.length > 1}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <div class="mapbox" bind:this={mapEl} data-route-map onclick={(e) => !e.target.closest('.mk, button, a') && (bigMap = true)}>
        <StaticMap line={route.line} marks={[...stopMarks, ...marks]} cursor={mapCursor} part={mapPart} h={phone.matches ? 400 : 280} fit onmark={(m) => (climbTap = { key: m.key, at: Date.now() })} label={t('Map of {name}', { name: route.name || trip.title })} />
        <button type="button" class="big btn icon" aria-label={t('Open the map big')} onclick={() => (bigMap = true)} data-route-map-big><Maximize2 size={16} aria-hidden="true" /></button>
      </div>
      {@render figures()}
      {#if foot}<p class="foot">{foot}</p>{/if}
      <RouteKnown {route} />
      {@render climbs()}
      {#if !isSki}<RoutePois {trip} onitems={(l) => (pois = l)} onground={(g) => (ground = g)} ongaps={(g) => (gaps = g)} onshut={(x) => (shut = x)} onpick={pickPoi} />{/if}
      <!-- Verpflegung (Noah 19.10.2026 «1a»): the food and water plan of this trip -->
      <!-- «Meine Route wie ein Vorschlag» (Noah «1 2 4 5» 16.12.2026): the page of a suggestion for this route (start by weather, light, places to eat, doable day) -->
      <LinkRow data-route-links>
        <FlugKnopf line={route.line} name={route.name || trip.title} ski={isSki} />
        {#if isSki}
          <a class="btn btn-link" href={`#/ski/plan/${encodeURIComponent(trip.id)}`} data-ski-plan-link>{t('Plan the tour')}</a>
          <a class="btn btn-link" href={`#/ski/check/${encodeURIComponent(trip.id)}`} data-ski-check-link>{t('Backpack check')}</a>
        {:else}
          <a class="btn btn-link" href={`#/trips/fuel?trip=${encodeURIComponent(trip.id)}`} data-fuel-link>{t('Food and water plan')}</a>
          <a class="btn btn-link" href={`#/trips/vorschlaege/own-${trip.id}`} data-route-own>{t('Weather, light and places to eat')}</a>
          {#if onchange}<button type="button" class="btn btn-link" onclick={() => (aendernOpen = true)} data-route-aendern-open>{t('Change the route')}</button>{/if}
        {/if}
      </LinkRow>
    {:else if route}
      {@render figures()}
      {#if foot}<p class="foot">{foot}</p>{/if}
      {@render climbs()}
    {:else}
      {#if onchange}
        <p class="none"><Upload size={20} aria-hidden="true" /><span>{t('From Komoot, Garmin or Strava: distance, climbing and a guess of the riding hours.')}{' '}<button type="button" class="btn btn-link sm" onclick={() => fileEl?.click()} data-route-pick>{t('Choose a GPX file')}</button></span></p>
      {:else}
        <!-- a finished tour is read-only: it says so instead of inviting to an upload that is not there (Noah 21.12.2026 «ich kann kein gpx hochladen. oder?») -->
        <p class="none" data-route-locked><Upload size={20} aria-hidden="true" /><span>{t('This tour is finished, so no route can be added. To add one, open it again with «Change debrief».')}</span></p>
      {/if}
      <!-- Wegweiser 5: no GPX yet → draw the line on the map and save it as GPX -->
      {#if onchange}<PasstHier place="route" />{/if}
    {/if}
    {#if onchange && !isSki}<RwgpsLink onload={fromLink} label={route ? t('Other route from Ride with GPS') : ''} />{/if}
    {#if pending}<RouteCheck check={pending.check} name={pending.route.name} onuse={usePending} oncancel={() => (pending = null)} />{/if}
    {#if msg}<p class="warn" role="alert">{msg}</p>{/if}
    {#if bigMap && route?.line?.length > 1}{#await import('../route/KarteGross.svelte') then m}<m.default {trip} climbs={marks} onclimb={(key) => (climbTap = { key, at: Date.now() })} onplan={onchange && onplan ? onplan : null} onclose={() => (bigMap = false)} />{:catch}{/await}{/if}
    {#if aendernOpen && route?.line?.length > 1}{#await import('../route/RouteAendern.svelte') then m}<m.default {route} tripBikeId={trip.bikeId ?? null} onapply={useChanged} onclose={() => (aendernOpen = false)} />{:catch}{/await}{/if}
    {#await import('../wetter/TourWetter.svelte') then m}<m.default {trip} />{:catch}{/await}
{/snippet}

<section class="rc" aria-labelledby="rc-h">
  {#if route}
    <h2 id="rc-h" class="sr">{t('Route|map')}</h2>
    <details class="card fold" bind:open ontoggle={remember} data-rc-fold>
      <KlappZeile data-rc-toggle>{t('Route|map')}<small class="num rc-sum">{sumLine}</small></KlappZeile>
      {#if open}
        <div class="hd in">
          {#if sub}<p class="sub num">{sub}</p>{/if}
          {#if onchange}<label class="lk">{route ? t('Replace GPX') : t('Add GPX route')}<ChevronRight size={16} aria-hidden="true" /><input type="file" accept=".gpx,application/gpx+xml" onchange={pick} class="sr" bind:this={fileEl} /></label>{/if}
        </div>
        <div class="body in">{@render inner()}</div>
      {/if}
    </details>
  {:else}
  <div class="hd">
    <div>
      <h2 id="rc-h">{t('Route|map')}</h2>
      {#if sub}<p class="sub num">{sub}</p>{/if}
    </div>
    {#if onchange}<label class="lk">{route ? t('Replace GPX') : t('Add GPX route')}<ChevronRight size={16} aria-hidden="true" /><input type="file" accept=".gpx,application/gpx+xml" onchange={pick} class="sr" bind:this={fileEl} /></label>{/if}
  </div>
    <div class="card body">{@render inner()}</div>
  {/if}
</section>

<style>
  .rc {
    min-width: 0;
    position: relative; /* the hidden heading of a closed card sits at its top (the jump mark focuses it) */
    width: 100%; /* a global .rc (margin auto in a flex column) let the closed line shrink to its words */
  }
  .mapbox {
    position: relative;
    cursor: zoom-in;
  }
  .mapbox .big {
    position: absolute;
    top: 8px;
    right: 8px;
    background: var(--paper);
    border: 1px solid var(--line-strong);
  }
  .hd {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 4px 12px;
    flex-wrap: wrap;
    margin: 0 0 8px;
  }
  h2 {
    margin: 0;
    font: 600 var(--fs-sub) / 1.3 var(--font-body);
  }
  .sub {
    margin: 2px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .lk {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: var(--tap);
    color: var(--ink);
    font: 500 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  .lk:focus-within {
    outline: var(--focus-ring);
    outline-offset: 2px;
  }
  .body {
    display: grid;
    gap: 10px;
  }
  /* the closed line of a planned route: «Route  291 km · 14 989 Hm · 13 Anstiege ›» (the card's padding stays around it) */
  .fold > :global(summary) {
    cursor: pointer;
  }
  .rc-sum {
    color: var(--ink-2);
    font: 500 var(--fs-small) var(--font-body);
  }
  .hd.in {
    margin: 4px 0 8px;
    justify-content: flex-end;
  }
  .hd.in .sub {
    margin: 0 auto 0 0;
  }
  .body.in {
    padding-top: 4px;
  }
  /* the key figures large, without boxes (as on the page of a tour, Tour.svelte .kpis) */
  .nums {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(72px, 1fr));
    gap: 10px 0;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .nums li {
    display: grid;
    align-content: start;
    gap: 2px;
    padding: 2px 16px;
    border-left: 1px solid var(--card-line);
  }
  .nums li:first-child {
    padding-left: 0;
    border-left: 0;
  }
  .nums b {
    font: 700 var(--fs-sub) / 1.1 var(--font-body);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .nums b small {
    color: var(--ink-3);
    font-size: var(--fs-small);
    font-weight: 500;
  }
  .nums span {
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  @media (max-width: 700px) {
    .nums {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px 0;
    }
    .nums li {
      padding: 2px 16px;
    }
    .nums li:nth-child(odd) {
      padding-left: 0;
      border-left: 0;
    }
  }
  .foot {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-tiny);
    overflow-wrap: break-word;
  }
  .none {
    display: flex;
    gap: 10px;
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .none :global(svg) {
    flex: none;
  }
  .warn {
    margin: 0;
    color: var(--bad);
    font-size: var(--fs-small);
  }
</style>
