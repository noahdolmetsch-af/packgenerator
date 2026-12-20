<script>
  /**
   * «Etappen planen» (Noah «1-5a» 18.12.2026, `docs/decisions/etappen-karte-schlafen.md`): one window for the days of a tour.
   * - the number of days with − and +; the app shares the route out by riding time at your own pace (etappen.js), so a day with a big climb gets fewer km;
   * - a map with one colour per day, and for every day its km, climbing and riding time;
   * - at the end of each day the beds along the route (hotel, hut, camp site, bivouac; the same free sources as «Where to sleep» of the tour suggestions);
   *   a tap on a bed makes it the place of that night; the nights (N1, N2 …) and the beds are dots on the map of the window, a tap on a night shows its day;
   * - about when each day ends: your start time (a field of the window, not stored) plus the riding time plus the stops (etappen.js PAUSE_PCT);
   * - «Use this plan» writes days and stages in one step (the page of the trip offers Undo). Nothing is stored before.
   * Props: trip, onchange(fn) (the page's change of the trip), focus (a night number: its day is shown when the window opens, e.g. from a tap on the big map), onclose.
   */
  import { untrack } from 'svelte';
  import { liveQuery } from 'dexie';
  import { X, Minus, Plus, Tent, Search, Check, Info, TriangleAlert, RotateCw, Bed, House, Hotel, Mountain, Sparkles } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, num } from '../i18n.svelte.js';
  import { backClose } from '../ui/backclose.js';
  import { hoursText } from '../komoot.js';
  import { distKm } from '../route.js';
  import { stageDays, stageCuts, ownStages, cleanStages } from '../stages.js';
  import { PACE_KEY } from '../pace.js';
  import { loadWerte } from '../review/actdata.js';
  import { tourPace } from '../pack/tourpace.js';
  import { suggestCuts, dayFacts, dayLines, arriveMin, minOf, clockOf, PAUSE_PCT, MAX_DAYS } from './etappen.js';
  import { anchorsOf, loadStays, hutStays, mergeStays, staysAt, routeOf, groupOf, AROUND_M, WIDE_M } from '../vorschlaege/unterkunft.js';
  import '../bikes/velo-dlg.css';

  let { trip, onchange = null, focus = null, onclose = null } = $props();

  let dialog = $state();
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
  });

  const route = $derived(trip.route ?? null);
  const paceQ = liveQuery(() => db.settings.get(PACE_KEY));
  const werteQ = liveQuery(() => loadWerte(db));
  const pace = $derived(route ? tourPace({ trip, paceValue: $paceQ?.value, werte: $werteQ }).pace : null);
  const loop = $derived(!!route?.start && !!route?.end && distKm(route.start, route.end) < 1);

  // the plan: days, the km where each day but the last ends, and the place names chosen for the nights (the last one is the finish)
  const was = untrack(() => ({ days: stageDays(trip), own: ownStages(trip), names: trip.stages?.days?.map((d) => d?.name ?? '') ?? [] }));
  let days = $state(was.days);
  let cuts = $state.raw(
    untrack(() => (was.days < 2 || !route?.km ? [] : was.own ? stageCuts(trip).slice(0, -1) : suggestCuts(route, was.days, pace))),
  );
  let names = $state(untrack(() => (was.own ? [...was.names] : [])));
  const init = untrack(() => ({ days, cuts: was.own || was.days < 2 ? JSON.stringify(cuts) : '__even__', names: JSON.stringify(names) })); // an even split is not a plan of the person: the suggestion can always be used

  const facts = $derived(dayFacts(route, cuts, pace));
  // about when a day ends: the start of the day is a field of the window (not stored), the stops are the standard of the race plan
  let startHm = $state('08:00');
  const startMin = $derived(minOf(startHm));
  const arrive = (f) => {
    const m = arriveMin(startMin, f.hours);
    return m == null ? '' : clockOf(m);
  };
  const suggestion = $derived(suggestCuts(route, days, pace));
  const sameAsSuggestion = $derived(cuts.length === suggestion.length && cuts.every((c, i) => c === suggestion[i]));
  const lines = $derived(dayLines(route, cuts));
  const changed = $derived(days !== init.days || JSON.stringify(cuts) !== init.cuts || JSON.stringify(names) !== init.names);

  function setDays(n) {
    const next = Math.min(MAX_DAYS, Math.max(1, n));
    if (next === days) return;
    days = next;
    cuts = suggestCuts(route, next, pace);
    names = [];
    stays = null;
  }
  function recalc() {
    cuts = suggestCuts(route, days, pace);
    names = [];
    stays = null;
  }

  // the map of the days: the points where a night is spent (diamonds with the name), loaded only with the window
  const nightSpots = $derived.by(() => {
    const out = [];
    const line = route?.line ?? [];
    for (let i = 0; i < cuts.length; i++) {
      const end = lines[i]?.pts?.at(-1);
      if (end) out.push({ id: `night-${i + 1}`, kind: 'pass', lat: end[0], lon: end[1], name: names[i]?.trim() || t('Night {n}', { n: i + 1 }), alt: null, fresh: false });
    }
    return line.length ? out : [];
  });

  // the beds: only after a tap (the places around the ends of the days come from the free OpenStreetMap servers, only coordinates go there)
  let stays = $state.raw(null); // { items, error?, stale? } | null
  let huts = $state.raw([]);
  let busy = $state(false);
  let asked = $state(''); // the cuts the answer belongs to
  let wide = $state(false);
  const tourLike = $derived({ id: `etappen-${trip.id}`, line: route?.line ?? [], km: route?.km ?? 0, cuts, kind: loop ? 'loop' : 'line', days, ele: [] });
  const nowKey = $derived(JSON.stringify(cuts));
  const staleAnswer = $derived(stays !== null && asked !== nowKey);
  async function search(more = false) {
    busy = true;
    wide = more || wide;
    asked = nowKey;
    try {
      const [{ default: hutData }, found] = await Promise.all([import('../neuland/data/huts.js'), loadStays(db, untrack(() => tourLike), { force: false, around: wide ? WIDE_M : AROUND_M })]);
      huts = hutStays(hutData);
      stays = found;
    } catch {
      stays = { items: null, error: 'failed' };
    } finally {
      busy = false;
    }
  }
  const merged = $derived(mergeStays(stays?.items ?? [], huts));
  const around = $derived(wide ? WIDE_M : AROUND_M);
  const nightsAt = $derived(
    stays && !staleAnswer
      ? anchorsOf(tourLike)
          .filter((a) => a.key.startsWith('stage-'))
          .map((a) => ({ ...a, night: Number(a.key.split('-')[1]), stays: staysAt([a], merged, { all: true, around })[0].stays.slice(0, 4).map((s) => ({ ...s, route: routeOf(tourLike, s) })) }))
      : [],
  );
  const errText = $derived(stays?.error === 'busy' ? t('The free map servers are busy right now.') : stays?.error === 'net' ? t('No internet: only the huts of the app are shown.') : t('The places could not be loaded.'));
  const ICON = { hotel: Hotel, guest_house: Bed, hostel: Bed, holiday: House, hut: House, camp: Tent, bivouac: Mountain };
  const KIND = { hotel: 'Hotel|poi', guest_house: 'Guest house', hostel: 'Hostel', holiday: 'Holiday flat', hut: 'Mountain hut|poi', camp: 'Campsite', bivouac: 'Bivouac' };
  const SUBTEXT = (s) => (s.route.off === null ? '' : s.route.detour ? t('{km} km detour', { km: num(s.route.detour.km) }) : s.route.off < 50 ? t('on the route|ue') : t('{m} m from the route', { m: num(Math.round(s.route.off / 10) * 10) }));

  const choose = (night, s) => {
    const next = [...names];
    while (next.length < night) next.push('');
    next[night - 1] = next[night - 1] === s.name ? '' : s.name;
    names = next;
  };

  // the dots of the map: the nights (N1, N2 …) and, after the search, the beds around them; a tap on a night shows its day, a tap on a bed chooses it
  let lit = $state(0);
  let listEl = $state();
  function showDay(n) {
    lit = n;
    listEl?.querySelector(`[data-etf-day="${n}"]`)?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }
  const mapPoints = $derived([
    ...nightSpots.map((s, i) => ({ id: `night-${i + 1}`, pos: [s.lat, s.lon], kind: 'night', n: `N${i + 1}`, text: s.name, night: i + 1 })),
    ...nightsAt.flatMap((a) => a.stays.map((s) => ({ id: `bed-${a.night}-${s.id}`, pos: [s.lat, s.lon], kind: 'bed', cls: names[a.night - 1] === s.name ? 'on' : '', n: 'B', text: s.name, night: a.night, stay: s }))),
  ]);
  function pickPoint(p) {
    if (p?.kind === 'night') showDay(p.night);
    else if (p?.kind === 'bed') {
      choose(p.night, p.stay);
      showDay(p.night);
    }
  }
  // opened from the big map with a night: show its day
  let focused = false;
  $effect(() => {
    const n = untrack(() => focus);
    if (!focused && Number.isFinite(n) && n > 0 && listEl) {
      focused = true;
      untrack(() => showDay(n));
    }
  });

  async function apply() {
    const base = { ...trip, days, nonstop: false };
    const form = { start: trip.stages?.start ?? '', days: [...cuts.map((km, i) => ({ km, name: names[i] ?? '' })), { km: null, name: names[cuts.length] ?? '' }] };
    const stages = days > 1 ? cleanStages($state.snapshot(form), base) : null;
    await onchange?.(() => ({ ...(days !== was.days ? { days } : {}), stages }));
    dialog?.close();
  }
  const hText = (h) => hoursText(Math.max(10, Math.round((h * 60) / 10) * 10));
</script>

<dialog class="sheet vdlg etf" bind:this={dialog} use:backClose onclose={() => onclose?.()} aria-labelledby="etf-h" data-etappen-fenster>
  <div class="vd-head">
    <div class="vd-t">
      <h2 id="etf-h"><Tent size={20} aria-hidden="true" /> {t('Plan the stages')}</h2>
      <p class="vd-sub">{t('The app shares the route out by riding time at your own pace: a day with a big climb gets fewer km.')}</p>
    </div>
    <button type="button" class="btn icon" aria-label={t('Close')} onclick={() => dialog?.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  {#if !route?.km}
    <p class="note" data-etf-noroute><Info size={14} aria-hidden="true" />{t('This tour has no route yet. Add a GPX route first, then the app can plan the days.')}</p>
  {:else}
    <div class="stepper" role="group" aria-label={t('Number of days')} data-etf-days>
      <span class="dl">{t('Days')}</span>
      <button type="button" class="btn icon" aria-label={t('One day less')} disabled={days <= 1} onclick={() => setDays(days - 1)} data-etf-minus><Minus size={20} aria-hidden="true" /></button>
      <b class="n num" aria-live="polite" data-etf-n>{days}</b>
      <button type="button" class="btn icon" aria-label={t('One day more')} disabled={days >= MAX_DAYS} onclick={() => setDays(days + 1)} data-etf-plus><Plus size={20} aria-hidden="true" /></button>
    </div>

    {#if days >= 2}
      <label class="start"><span class="dl">{t('Every day starts at')}</span><input class="inp num" type="time" bind:value={startHm} data-etf-start /></label>
    {/if}

    {#if days < 2}
      <p class="note" data-etf-one><Info size={14} aria-hidden="true" />{t('One day: the whole route in one go. With «+» you share it out over several days.')}</p>
    {:else}
      <div class="map" data-etf-map>
        {#await import('../spur/TourMap.svelte') then m}<m.default {lines} points={mapPoints} onpick={pickPoint} height={220} label={t('Map of the days: every day has its own colour')} />{:catch}{/await}
      </div>

      <ol class="days" data-etf-list bind:this={listEl}>
        {#each facts as f (f.day)}
          <li data-etf-day={f.day + 1} class:lit={lit === f.day + 1}>
            <p class="dh"><b>{t('Day {n}', { n: f.day + 1 })}</b><span class="num">{num(Math.round(f.km))} km{#if f.gainM != null}{' · '}{num(f.gainM)} {t('m up|short')}{/if}{' · '}{t('about {h}', { h: hText(f.hours) })}{#if arrive(f)}{' · '}{t('arrive about {time}', { time: arrive(f) })}{/if}</span></p>
            {#if f.day < facts.length - 1}
              <p class="night"><Tent size={14} aria-hidden="true" />{names[f.day]?.trim() ? t('Night {n}: {place}', { n: f.day + 1, place: names[f.day] }) : t('Night {n}: place still open', { n: f.day + 1 })}<span class="num soft"> · km {num(Math.round(f.toKm))}</span></p>
              {#each nightsAt.filter((x) => x.night === f.day + 1) as a (a.key)}
                {#if a.stays.length}
                  <ul class="beds" data-etf-beds={f.day + 1}>
                    {#each a.stays as s (s.id)}
                      {@const Icon = ICON[s.kind] ?? Bed}
                      <li>
                        <button type="button" class="bed" aria-pressed={names[f.day] === s.name} onclick={() => choose(f.day + 1, s)} data-etf-bed={s.id}>
                          <Icon size={16} aria-hidden="true" />
                          <span class="bt"><b>{s.name}</b><small>{s.sac ? t('SAC hut') : t(KIND[s.kind] ?? 'Hotel|poi')}{#if SUBTEXT(s)}{' · '}{SUBTEXT(s)}{/if}{#if s.away != null}{' · '}{t('{km} km from the end of the day', { km: num(s.away) })}{/if}</small></span>
                          {#if names[f.day] === s.name}<Check size={16} aria-hidden="true" />{/if}
                        </button>
                      </li>
                    {/each}
                  </ul>
                {:else}
                  <p class="soft sm" data-etf-nobed><TriangleAlert size={14} aria-hidden="true" />{stays?.error ? errText : wide ? t('No place to sleep known within 10 km.') : t('No place to sleep known within 3 km.')}</p>
                {/if}
              {/each}
            {:else}
              <p class="night"><Tent size={14} aria-hidden="true" />{names[f.day]?.trim() ? t('Finish: {place}', { place: names[f.day] }) : t('Finish')}<span class="num soft"> · km {num(Math.round(f.toKm))}</span></p>
            {/if}
          </li>
        {/each}
      </ol>

      <div class="acts">
        {#if stays === null || staleAnswer}
          <button type="button" class="btn sm" disabled={busy} onclick={() => search(false)} data-etf-search><Search size={16} aria-hidden="true" />{busy ? t('Looking for places to sleep …') : staleAnswer ? t('The days changed: search the beds again') : t('Search beds at the end of each day')}</button>
        {:else if !wide && !stays.error}
          <button type="button" class="btn sm" disabled={busy} onclick={() => search(true)} data-etf-wide><Search size={16} aria-hidden="true" />{t('Search up to 10 km')}</button>
        {:else if stays.error}
          <button type="button" class="btn sm" disabled={busy} onclick={() => search(false)} data-etf-retry><RotateCw size={16} aria-hidden="true" />{t('Search again')}</button>
        {/if}
        {#if !sameAsSuggestion}
          <button type="button" class="btn sm" onclick={recalc} data-etf-recalc><Sparkles size={16} aria-hidden="true" />{t('Share out again by my pace')}</button>
        {/if}
      </div>
      <p class="note" data-etf-arrive><Info size={14} aria-hidden="true" />{t('Arrival: your start plus the riding time at your pace plus {pct} % for stops. A rough guide, not a promise.', { pct: PAUSE_PCT })}</p>
      <p class="note" data-etf-note><Info size={14} aria-hidden="true" />{t('Beds come from OpenStreetMap and the SAC huts of the app. Only the places where the days end go to the free map servers, and only after your tap. The app books nothing and shows no prices.')}</p>
    {/if}
  {/if}

  <div class="vd-foot">
    <button type="button" class="btn" onclick={() => dialog?.close()} data-etf-cancel>{t('Cancel')}</button>
    {#if route?.km && onchange}<button type="button" class="btn hi" disabled={!changed} onclick={apply} data-etf-apply>{days < 2 ? t('Use one day') : t('Use this plan')}</button>{/if}
  </div>
</dialog>

<style>
  .stepper {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0 0 12px;
  }
  .dl {
    font-weight: 600;
  }
  .start {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0 0 12px;
  }
  .start .inp {
    width: auto;
    max-width: 9em;
  }
  .days li.lit {
    border-left: 3px solid var(--brand);
    padding-left: 8px;
  }
  .n {
    min-width: 2ch;
    text-align: center;
    font-size: var(--fs-section);
  }
  .map {
    margin: 0 0 12px;
    border-radius: var(--radius-card);
    overflow: hidden;
  }
  .days {
    display: grid;
    gap: 12px;
    margin: 0 0 12px;
    padding: 0;
    list-style: none;
  }
  .days li {
    display: grid;
    gap: 4px;
    padding-top: 10px;
    border-top: 1px solid var(--line);
  }
  .days li:first-child {
    padding-top: 0;
    border-top: 0;
  }
  .dh {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 10px;
    margin: 0;
  }
  .night {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    color: var(--ink-2);
  }
  .soft {
    color: var(--ink-3);
  }
  .sm {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0;
    font-size: var(--fs-small);
  }
  .beds {
    display: grid;
    gap: 6px;
    margin: 4px 0 0;
    padding: 0;
    list-style: none;
  }
  .bed {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: var(--tap);
    padding: 6px 10px;
    border: 1px solid var(--line-strong);
    border-radius: var(--radius);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .bed[aria-pressed='true'] {
    border-color: var(--brand);
    background: var(--paper-2);
  }
  .bt {
    display: grid;
    flex: 1;
    min-width: 0;
  }
  .bt small {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0 0 8px;
  }
  .note {
    display: flex;
    gap: 6px;
    margin: 8px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .etf .vd-foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
  }
</style>
