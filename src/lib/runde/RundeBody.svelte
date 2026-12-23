<script>
  /**
   * «Runde für mich» (Noah «1 alles jetzt 2a 3a 4b 5a» 14.12.2026): the part of the surprise window that builds rounds from home.
   * You choose the length, how hilly and the day; one tap builds up to six loops one after the other (etappen.js, short legs with
   * pauses), measures them on this device and shows the three best that are clearly different. Every card shows length, climb, the
   * kind of way, the forest share (counted by itself, labelled «roughly»), light and weather of the day, and the places for a bite.
   * «Als Tour planen» makes a Quick start trip with the round, «GPX für den Edge» gives it to the Garmin.
   * Nothing runs in the background: it all starts with a tap. Everything stays on the device.
   */
  import { onDestroy, onMount } from 'svelte';
  import { Route, Download, RefreshCw, LocateFixed, House, Trees, Utensils, Droplet, Sunset, TriangleAlert, Mountain, TrainFront } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn, num } from '../i18n.svelte.js';
  import { gpxString, saveGpx } from '../gpxout.js';
  import { planRound } from './planen.js';
  import { localDay } from '../localday.js';
  import { SECTORS } from '../ueberraschung.js';
  import { sortBikes } from '../bikes.js';
  import { suggestProfile } from '../live/wiefaehrst.js';
  import { routerMsg } from '../reroute.js';
  import { CHOICES, cellOf, dateOfChoice, loadWetter } from '../vorschlaege/wetter.js';
  import EdgeKurs from '../route/EdgeKurs.svelte';
  import RouterNote from '../live/RouterNote.svelte';
  import ReserveNote from '../live/ReserveNote.svelte';
  import { KMS, KM_STD } from './kandidaten.js';
  import { buildRounds, MAX_TRIES } from './bauen.js';
  import { stockRounds } from './bestand.js';
  import { loadWald, waldKeyOf } from './wald.js';
  import { climbsOfRound } from './anstiege.js';
  import { dayLines } from './winter.js';
  import { loadPlaces, placesOf, stopsOf, remember } from './orte.js';
  import { loadPeaks } from './gipfel.js';
  import { loadStations, trainTo } from './bahnhof.js';
  import { HEIM_KEY } from '../vorschlaege/fahrplan.js';

  let { home, trips = [], close } = $props();

  const CHOICE_NAME = { today: 'Today|runde', tomorrow: 'Tomorrow|runde', dayafter: 'Day after tomorrow|runde', weekend: 'Weekend|runde' };
  const HILLS = [
    { key: 0, name: 'Any|runde' },
    { key: 1000, name: 'Up to 1000 m' },
    { key: 1500, name: 'Up to 1500 m' },
    { key: 2000, name: 'Up to 2000 m' },
  ];

  let ride = $state('gravel'); // the router profile: 'gravel' | 'mtb' | 'fastbike' (road bike, Noah 23.12.2026)
  let target = $state('any'); // 'any' | 'peak'
  let looking = $state(false);
  let lookKind = $state('peaks'); // what the app looks for before it builds: 'peaks' | 'stations'
  let km = $state(KM_STD);
  let hills = $state(0);
  let choice = $state('tomorrow');
  let from = $state('home');
  let here = $state(null);
  let busy = $state(false);
  let progress = $state(null);
  let err = $state('');
  let cards = $state([]);
  let shown = $state([]);
  let source = $state(''); // '' | 'reserve' | 'stock'
  let withPlaces = $state(false);
  let run = 0;
  let ctrl = null;

  // the choice starts with the bike you rode last: a mountain bike asks for trails, any other bike for gravel
  onMount(async () => {
    const bikes = sortBikes((await db.bikes.toArray().catch(() => [])).map((b) => ({ ...b })));
    const p = suggestProfile(bikes[0]);
    if (p === 'mtb' || p === 'fastbike') ride = p;
  });

  onDestroy(() => {
    run++;
    ctrl?.abort();
  });

  const timeOf = (min) => (min >= 60 ? t('{h} h {m} min', { h: Math.floor(min / 60), m: String(min % 60).padStart(2, '0') }) : t('{m} min', { m: min }));
  const pct = (x) => num(Math.round(x * 100));
  const day = $derived(dateOfChoice(choice, localDay()));

  function locate() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject(new Error('nolocation'));
      navigator.geolocation.getCurrentPosition((p) => resolve({ lat: p.coords.latitude, lon: p.coords.longitude }), () => reject(new Error('nolocation')), { timeout: 12000, maximumAge: 60000 });
    });
  }

  /** The light and the weather of the day on every card, then the forest share and the places, one card after the other. */
  async function enrich(list, place, mine) {
    const tour = { line: [[place.lat, place.lon]] };
    const wx = await loadWetter(db, [tour]).catch(() => null);
    if (mine !== run) return;
    const cell = wx?.[cellOf(tour)] ?? null;
    for (const c of list) c.lines = dayLines({ place, day, wx: cell, round: c.round, measure: c.measure });
    // «Train out, bike home»: the first trains from your home station to the station where the ride starts (names only go to the timetable)
    if (list.some((c) => c.plan?.station)) {
      const heim = (await db.settings.get(HEIM_KEY).catch(() => null))?.value?.name ?? null;
      for (const c of list) {
        if (!c.plan?.station) continue;
        const r = heim ? await trainTo(heim, c.plan.station.name, day) : { connections: null };
        if (mine !== run) return;
        c.train = { heim, connections: r.connections };
      }
    }
    for (const c of list) {
      if (mine !== run) return;
      c.wald = 'load';
      c.places = 'load';
      const [w, p] = await Promise.all([loadWald(db, c.round).catch(() => ({ share: null })), loadPlaces(db, c.round).catch(() => ({ items: null }))]);
      if (mine !== run) return;
      c.wald = w;
      c.places = p?.items ? placesOf(p.items, c.round.km) : null;
      c.items = p?.items ?? null;
      await remember(db, c.round, { waldKey: waldKeyOf(c.round) }).catch(() => {});
    }
  }

  /** The climbs of a round, once per card (the line does not change): the one line of numbers or null. */
  const climbsKept = new WeakMap();
  function climbsOf(round) {
    if (!climbsKept.has(round)) climbsKept.set(round, climbsOfRound(round).sum);
    return climbsKept.get(round);
  }

  async function go(again = false) {
    if (busy) return;
    busy = true;
    err = '';
    source = '';
    ctrl?.abort();
    ctrl = new AbortController();
    const mine = ++run;
    progress = { done: 0, total: MAX_TRIES };
    let place = home;
    try {
      if (from === 'here') {
        here = here ?? (await locate());
        place = here;
      }
      let peaks = null;
      let stations = null;
      if (from === 'train') {
        lookKind = 'stations';
        looking = true;
        const found = await loadStations(db, place, km);
        looking = false;
        if (mine !== run) return;
        if (!found.stations) throw new Error('nostations');
        stations = found.stations;
      } else if (target === 'peak') {
        lookKind = 'peaks';
        looking = true;
        const found = await loadPeaks(db, place, km);
        looking = false;
        if (mine !== run) return;
        if (!found.peaks) throw new Error('nopeaks');
        peaks = found.peaks;
      }
      const res = await buildRounds({ home: place, km, maxGain: hills || null, trips, profile: ride, peaks, stations, skip: again ? shown : [], signal: ctrl.signal, onProgress: (p) => (progress = p) });
      if (mine !== run) return;
      shown = [...shown, ...res.rounds.map((b) => b.plan.id)];
      source = res.reserve ? 'reserve' : '';
      cards = res.rounds.map((b) => ({ round: b.round, measure: b.measure, plan: b.plan, road: ride === 'fastbike', lines: [], wald: null, places: null, items: null }));
      busy = false;
      await enrich(cards, place, mine);
    } catch (e) {
      if (mine !== run) return;
      looking = false;
      if (e?.message === 'nolocation') err = t('Your position is not available. Allow the location, or start from home.');
      else if (e?.message === 'nopeaks') err = t('The peaks around here are not available right now (map data). Choose «Anywhere» or try again.');
      else if (e?.message === 'nostations') err = t('The stations around here are not available right now (map data). Choose «From home» or try again.');
      else if (e?.message === 'nostation') err = t('No station around here fits this length. Choose another length or «From home».');
      else if (e?.message === 'nopeak') err = t('No peak around here fits this length. Choose another length or «Anywhere».');
      else {
        const stock = from === 'train' ? [] : stockRounds(trips, place, km);
        if (stock.length) {
          source = 'stock';
          cards = stock.map((r) => ({ round: r, measure: { km: r.km, gainM: r.gainM, maxEle: null, track: null, paved: null, reserve: false }, plan: null, lines: [], wald: null, places: null, items: null }));
          busy = false;
          await enrich(cards, place, mine);
        } else {
          cards = [];
          err = t(routerMsg(e, { round: true, noroute: 'The bike router found no round there. Tap «Other rounds».' }));
        }
      }
    } finally {
      if (mine === run) {
        busy = false;
        progress = null;
      }
    }
  }

  const nameOf = (c) => {
    if (c.plan?.station) return t('From {name} home', { name: c.plan.station.name });
    if (c.plan?.peak) return c.plan.peak.ele ? t('Peak {name}, {m} m', { name: c.plan.peak.name, m: num(c.plan.peak.ele) }) : t('Peak {name}', { name: c.plan.peak.name });
    return c.plan ? t('Towards the {dir}', { dir: t(SECTORS[c.plan.sector]) }) : c.round.name || t('A round you rode');
  };

  async function gpx(c) {
    const stops = withPlaces && c.items ? stopsOf(c.items) : [];
    await saveGpx(gpxString({ name: nameOf(c), line: c.round.line, stops }), `runde-${Math.round(c.round.km)}-km`);
  }

  async function plan(c, to = 'pack') {
    if (busy) return;
    busy = true;
    try {
      const res = await planRound(db, c.round, { trips, name: t('Round for me'), note: t('Round planned: {km} km. Undo deletes the trip.', { km: num(Math.round(c.round.km)) }), to });
      if (res === 'nobike') err = t('First add a bike: Bikes › «Add bike».');
      else close?.();
    } finally {
      busy = false;
    }
  }
</script>

<fieldset class="rb-set">
  <legend>{t('How do you ride?')}</legend>
  <div class="rb-row">
    <button type="button" class="rb-chip" aria-pressed={ride === 'gravel'} onclick={() => (ride = 'gravel')} data-rb-ride="gravel">{t('Gravel')}</button>
    <button type="button" class="rb-chip" aria-pressed={ride === 'mtb'} onclick={() => (ride = 'mtb')} data-rb-ride="mtb">{t('Mountain bike')}</button>
    <button type="button" class="rb-chip" aria-pressed={ride === 'fastbike'} onclick={() => (ride = 'fastbike')} data-rb-ride="fastbike">{t('Road bike')}</button>
  </div>
</fieldset>
{#if from !== 'train'}
<fieldset class="rb-set">
  <legend>{t('Where to?|runde')}</legend>
  <div class="rb-row">
    <button type="button" class="rb-chip" aria-pressed={target === 'any'} onclick={() => (target = 'any')} data-rb-target="any">{t('Anywhere|runde')}</button>
    <button type="button" class="rb-chip" aria-pressed={target === 'peak'} onclick={() => (target = 'peak')} data-rb-target="peak"><Mountain size={16} aria-hidden="true" /> {t('To a peak|runde')}</button>
  </div>
</fieldset>
{/if}
<fieldset class="rb-set">
  <legend>{t('How long?|runde')}</legend>
  <div class="rb-row">
    {#each KMS as k (k)}
      <button type="button" class="rb-chip" aria-pressed={km === k} onclick={() => (km = k)} data-rb-km={k}>{t('{km} km', { km: num(k) })}</button>
    {/each}
  </div>
</fieldset>
<fieldset class="rb-set">
  <legend>{t('How hilly?')}</legend>
  <div class="rb-row">
    {#each HILLS as h (h.key)}
      <button type="button" class="rb-chip" aria-pressed={hills === h.key} onclick={() => (hills = h.key)} data-rb-hills={h.key}>{t(h.name)}</button>
    {/each}
  </div>
</fieldset>
<fieldset class="rb-set">
  <legend>{t('Which day?')}</legend>
  <div class="rb-row">
    {#each CHOICES as c (c)}
      <button type="button" class="rb-chip" aria-pressed={choice === c} onclick={() => (choice = c)} data-rb-day={c}>{t(CHOICE_NAME[c])}</button>
    {/each}
  </div>
</fieldset>
<fieldset class="rb-set">
  <legend>{t('Start|runde')}</legend>
  <div class="rb-row">
    <button type="button" class="rb-chip" aria-pressed={from === 'home'} onclick={() => (from = 'home')} data-rb-from="home"><House size={16} aria-hidden="true" /> {t('From home')}</button>
    <button type="button" class="rb-chip" aria-pressed={from === 'here'} onclick={() => (from = 'here')} data-rb-from="here"><LocateFixed size={16} aria-hidden="true" /> {t('From here')}</button>
    <button type="button" class="rb-chip" aria-pressed={from === 'train'} onclick={() => (from = 'train')} data-rb-from="train"><TrainFront size={16} aria-hidden="true" /> {t('By train, bike home')}</button>
  </div>
</fieldset>

{#if !cards.length}
  <button type="button" class="btn hi" disabled={busy} onclick={() => go()} data-rb-go><Route size={20} aria-hidden="true" />{busy ? t('Building rounds…') : t('Build rounds')}</button>
  {#if !busy}<RouterNote round cls="rb-note" />{/if}
{/if}

{#if busy && looking}
  <p class="rb-note" role="status" data-rb-looking>{lookKind === 'stations' ? t('Looking for stations around you… this asks the free map servers.') : t('Looking for named peaks around you… this asks the free map servers.')}</p>
{:else if busy && progress}
  <p class="rb-note" role="status" data-rb-progress>{t('Round {n} of {total}… the router answers one loop at a time.', { n: num(Math.min(progress.total, progress.done + 1)), total: num(progress.total) })}</p>
{/if}
{#if err}<p class="rb-note err" role="alert" data-rb-err>{err}</p>{/if}

{#if cards.length}
  {#if source === 'reserve'}<ReserveNote cls="rb-note" />{/if}
  {#if source === 'stock'}<p class="rb-note" role="status" data-rb-stock>{t('The routers did not answer. These are rounds from your own trips that start here.')}</p>{/if}
  <ol class="rb-cards" data-rb-result>
    {#each cards as c, i (c.round.line.length + ':' + c.round.km + ':' + i)}
      <li class="rb-card" data-rb-card={i}>
        <h3>{t('Round {n}', { n: num(i + 1) })} · {nameOf(c)}</h3>
        <p class="rb-main">
          <b>{c.round.gainM == null ? t('{km} km · about {time}', { km: num(Math.round(c.round.km)), time: timeOf(c.round.min) }) : t('{km} km · {up} m up · about {time}', { km: num(Math.round(c.round.km)), up: num(c.round.gainM), time: timeOf(c.round.min) })}</b>
          {#if c.round.maxEle != null}<span>{t('Highest point {m} m', { m: num(c.round.maxEle) })}</span>{/if}
        </p>
        {#if climbsOf(c.round)}
          {@const cl = climbsOf(c.round)}
          <p class="rb-fact" data-rb-climbs>
            <Mountain size={14} aria-hidden="true" />
            {tn(cl.n, '{n} climb · {m} m up in it', '{n} climbs · {m} m up in them', { m: num(cl.gain) })} · {t('longest {km} km, steepest {pct} %', { km: num(Math.round(cl.longestKm * 10) / 10), pct: num(Math.round(cl.steepestMax * 10) / 10) })}
          </p>
        {/if}
        {#if c.plan?.station}
          <p class="rb-fact" data-rb-train>
            <TrainFront size={14} aria-hidden="true" />
            {#if !c.train}{t('Train: looking up the times…')}
            {:else if c.train.connections?.length}{t('Train to {name}: {list}. Check whether bikes may come along.', { name: c.plan.station.name, list: c.train.connections.map((x) => `${x.dep}–${x.arr}`).join(', ') })}
            {:else if c.train.connections}{t('Your home station is the start: no train needed.')}
            {:else if c.train.heim}{t('The timetable did not answer. Take the train to {name}.', { name: c.plan.station.name })}
            {:else}{t('Take the train to {name}. Choose your home station once under «Journey by train» on the page of a tour to see the times.', { name: c.plan.station.name })}{/if}
          </p>
        {/if}
        {#if c.road && c.measure.paved != null}
          <p class="rb-fact" data-rb-belag><Route size={14} aria-hidden="true" /> {t('Surface: asphalt {paved} %|runde', { paved: pct(c.measure.paved) })}</p>
        {:else if c.measure.track != null}
          <p class="rb-fact"><Route size={14} aria-hidden="true" /> {t('Type of way: field and forest {track} % · surface: asphalt {paved} %', { track: pct(c.measure.track), paved: pct(c.measure.paved ?? 0) })}</p>
        {/if}
        {#if !c.road}
        <p class="rb-fact" data-rb-wald>
          <Trees size={14} aria-hidden="true" />
          {#if c.wald === 'load' || c.wald === null}{t('Forest share: counting…')}
          {:else if c.wald?.share != null}{t('Forest and forest edge: roughly {pct} %', { pct: pct(c.wald.share) })}
          {:else}{t('Forest share: not available right now')}{/if}
        </p>
        {/if}
        {#if c.places === 'load' || c.places === null}
          <p class="rb-fact"><Utensils size={14} aria-hidden="true" /> {t('Places for a bite: searching…')}</p>
        {:else if c.places}
          <p class="rb-fact" data-rb-places>
            <Utensils size={14} aria-hidden="true" />
            {#if c.places.picks.length}{t('For a bite: {list}', { list: c.places.picks.map((p) => t('{name} at km {km}', { name: p.name || t('a place'), km: num(p.km) })).join(', ') })}
            {:else}{t('No place for a bite beside the way. Take food along.')}{/if}
          </p>
          {#if c.places.fountains}<p class="rb-fact"><Droplet size={14} aria-hidden="true" /> {tn(c.places.fountains, '{n} fountain beside the way', '{n} fountains beside the way')}</p>{/if}
          {#if c.places.longGap && c.places.bites > 0}<p class="rb-fact warn"><TriangleAlert size={14} aria-hidden="true" /> {t('{km} km without a place for a bite: take food along.', { km: num(c.places.gapKm) })}</p>{/if}
        {/if}
        {#each c.lines as l (l.key)}
          <p class="rb-fact" class:warn={l.level === 'warn'} data-rb-line><Sunset size={14} aria-hidden="true" /> {t(l.key, l.vars)}</p>
        {/each}
        <div class="rb-row rb-act">
          <button type="button" class="btn hi" disabled={busy} onclick={() => plan(c)} data-rb-plan><Route size={20} aria-hidden="true" />{t('Plan as a trip')}</button>
          <button type="button" class="btn" disabled={busy} onclick={() => plan(c, 'route')} data-rb-route><Mountain size={20} aria-hidden="true" />{t('Plan and see the route|runde')}</button>
          <button type="button" class="btn" disabled={busy} onclick={() => gpx(c)} data-rb-gpx><Download size={20} aria-hidden="true" />{t('GPX for the Edge')}</button>
        </div>
        <EdgeKurs line={c.round.line} km={c.round.km} name={nameOf(c)} stops={c.items ? stopsOf(c.items) : []} />
      </li>
    {/each}
  </ol>
  <label class="rb-check"><input type="checkbox" bind:checked={withPlaces} data-rb-wpts /> <span>{t('Put the places for a bite and the fountains into the GPX')}</span></label>
  <button type="button" class="btn" disabled={busy} onclick={() => go(true)} data-rb-again><RefreshCw size={20} aria-hidden="true" />{t('Other rounds')}</button>
{/if}

<style>
  .rb-set {
    border: 0;
    margin: 0 0 12px;
    padding: 0;
  }
  .rb-set legend {
    font-weight: 600;
    margin-bottom: 6px;
  }
  .rb-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .rb-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 8px 12px;
    border: 1px solid var(--line-strong);
    border-radius: 12px;
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .rb-chip[aria-pressed='true'] {
    border-color: var(--hi);
    box-shadow: inset 0 0 0 1px var(--hi);
  }
  .rb-note {
    margin: 8px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .rb-note.err {
    color: var(--warn, var(--ink));
  }
  .rb-cards {
    list-style: none;
    margin: 0 0 12px;
    padding: 0;
    display: grid;
    gap: 12px;
  }
  .rb-card {
    display: grid;
    gap: 6px;
    padding: 10px 12px;
    border-radius: var(--radius-card);
    background: var(--paper-2);
  }
  .rb-card h3 {
    margin: 0;
    font-size: var(--fs-body);
  }
  .rb-main {
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
  }
  .rb-fact {
    margin: 0;
    display: flex;
    gap: 6px;
    align-items: baseline;
    font-size: var(--fs-small);
    color: var(--ink-2, var(--ink));
  }
  .rb-fact :global(svg) {
    flex: none;
    align-self: center;
  }
  .rb-fact.warn {
    color: var(--warn, var(--ink));
  }
  .rb-act {
    margin-top: 4px;
  }
  .rb-check {
    display: flex;
    gap: 8px;
    align-items: center;
    min-height: var(--tap);
    margin: 0 0 8px;
  }
</style>
