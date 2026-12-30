<script>
  import KlappZeile from '../ui/KlappZeile.svelte';
  /**
   * «Skitouren-Vorschläge» (Noah 01.12.2026 «1a 2a 3a 4a 5a», Steckbrief steckbrief-skitouren-vorschlaege.md): the ski side of Touren › Träume ›
   * Tourenvorschläge. The suggestion of the day, groups of ideas, and one page for a route (#/trips/vorschlaege/sk-<id>).
   * Routes: «Skirouten» of swisstopo and the Swiss Alpine Club SAC (data/routen.js, loads only here). The rules are in regeln.js (pure).
   * The page never rates avalanche danger, the terrain or the weather: no traffic light, no «good» or «safe»; weather is numbers only.
   * Your own data is only read (home place, summit book, ski tours); «Not for me» and the filters stay on this device.
   */
  import { onMount } from 'svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { HOME_PLACE } from '../know.js';
  import { GB_KEY, bookOf } from '../gipfelbuch.js';
  import { skiQuery, updSkiSetting } from '../ski/skidb.js';
  import { inSeason } from '../ski.js';
  import { newPackTrip, readyKey } from '../domains.js';
  import { touched } from '../trips.js';
  import { dateOfChoice } from '../vorschlaege/wetter.js';
  import SkiTagSheet from './SkiTagSheet.svelte';
  import { sunTimes, offsetFor } from '../blockplan.js';
  import { gpxString, saveGpx } from '../gpxout.js';
  import { localDay } from '../localday.js';
  import { deleteWithUndo } from '../ui/ask.js';
  import { offerDone } from '../ui/rename.svelte.js';
  import { deleteTrip } from '../touren/loeschen.js';
  import Empty from '../ui/Empty.svelte';
  import VeloHead from '../bikes/VeloHead.svelte';
  import { t, locale, lang } from '../i18n.svelte.js';
  import { Check, ChevronRight, Download, ExternalLink, EyeOff, Info, Mountain, Shuffle, SlidersHorizontal, Sparkles, TriangleAlert, Car, TrainFront, Sun, Snowflake, Wind } from '@lucide/svelte';
  import KartenVorschau from './KartenVorschau.svelte';
  import Stimmen from '../vorschlaege/Stimmen.svelte';
  import AnstiegProfil from './AnstiegProfil.svelte';
  import SkiSteil from './SkiSteil.svelte';
  import SkiTempoSteil from './SkiTempoSteil.svelte'; // your time with the steepness of the route
  import Tourenblatt from './blatt/Tourenblatt.svelte'; // everything the free sources know about the route (Noah 19.12.2026)
  import { preload } from './blatt/lade.js';
  import LinkRow from '../ui/LinkRow.svelte';
  import FlugKnopf from '../flug/FlugKnopf.svelte'; // the 3D flight over the route
  import { HUT_URL } from '../sk/links.js';
  import HomePlaceSheet from '../ich/HomePlaceSheet.svelte';
  import { lawinenLinks } from './lawinenlinks.js';
  import SportWahl from './SportWahl.svelte';
    import { paceOf, myMinOf, bodyOf, directionsOf, freezeAgainst } from './genauer.js';
  import { routesOf, gradeName, GRADES, GROUPS, HMS, HM_MINS, AWAYS, groupKeyOf, FILTER_KEY, HIDDEN_KEY, cleanFilter, isStd, filterRoutes, groupsOf, groupAll, heroOf, reasonsOf, visitedOf, pastOf, usualHm, wayOf, wishOf, addRouteWish, sacUrl, BULLETIN_URL, tripFromRoute, plannedOf, hm as hmParts, gpxName, shortName } from './regeln.js';
  import { loadWetter, numbersOf } from './wetter.js';
  import { WISHES_KEY } from '../skiplan.js';

  let { sport = 'ski', onpick = null, openId = null } = $props();

  const today = localDay();
  let routes = $state.raw(null); // the data loads with the page (raw: no proxies, a route goes into IndexedDB as it is)
  onMount(async () => {
    routes = routesOf((await import('./data/routen.js')).default);
  });

  // ---- filters (kept on this device)
  const readFilter = () => {
    try {
      return cleanFilter(JSON.parse(localStorage.getItem(FILTER_KEY) || 'null'));
    } catch {
      return cleanFilter(null);
    }
  };
  let flt = $state(readFilter());
  $effect(() => {
    const v = $state.snapshot(flt);
    try {
      localStorage.setItem(FILTER_KEY, JSON.stringify(v));
    } catch {
      /* private window: the filters are just not kept */
    }
  });
  const toggleRegion = (k) => (flt.regions = flt.regions.includes(k) ? flt.regions.filter((x) => x !== k) : [...flt.regions, k]);

  // ---- «Another suggestion»: the same day gives the same suggestions until you ask for another one
  const SHUF = 'skivorschlaege.shuffle';
  const readShuffle = () => {
    try {
      const v = JSON.parse(localStorage.getItem(SHUF) || 'null');
      return v?.day === today ? Number(v.n) || 0 : 0;
    } catch {
      return 0;
    }
  };
  let shuffle = $state(readShuffle());
  const another = () => {
    shuffle += 1;
    try {
      localStorage.setItem(SHUF, JSON.stringify({ day: today, n: shuffle }));
    } catch {
      /* private window */
    }
  };

  // ---- your data (only read)
  const skiQ = skiQuery();
  const homeQ = liveQuery(async () => (await db.settings.get(HOME_PLACE))?.value ?? null);
  const hiddenQ = liveQuery(async () => (await db.settings.get(HIDDEN_KEY))?.value ?? null);
  const bookQ = liveQuery(async () => (await db.settings.get(GB_KEY))?.value ?? null);
  const home = $derived($homeQ?.lat != null ? $homeQ : null);
  let homeOpen = $state(false);
  const hidden = $derived(Array.isArray($hiddenQ?.hidden) ? $hiddenQ.hidden : []);
  const trips = $derived($skiQ?.trips ?? []);
  const wishes = $derived($skiQ?.wishes ?? []);
  const gone = $derived(pastOf(trips, today));
  const visited = $derived(visitedOf(bookOf($bookQ), gone));
  const ctx = $derived({ home, hidden: new Set(hidden), visited, usual: usualHm(gone) });
  const seed = $derived(`${today}|${shuffle}`);
  // «genauer» (Noah 04.12.2026 «2a 3a»): your pace from your last ski tours, your numbers of the last days (read once, from Form und Erholung)
  const pace = $derived(paceOf(trips));
  let body = $state(null);
  onMount(async () => {
    try {
      const f = await (await import('../form-data.js')).loadForm(today);
      body = bodyOf({ ready: f.ready, table: f.table, today });
    } catch {
      /* without the numbers of the body the page stays as it is */
    }
  });

  const hero = $derived(routes ? heroOf(routes, flt, ctx, seed) : null);
  // four cards per group where the cards stand in four columns (a laptop), else three (Noah «5a» 17.12.2026)
  let wideScreen = $state(typeof matchMedia !== 'undefined' && matchMedia('(min-width: 1100px)').matches);
  onMount(() => {
    const mq = matchMedia('(min-width: 1100px)');
    const on = () => (wideScreen = mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  });
  const groups = $derived(routes ? groupsOf(routes, flt, ctx, seed, new Set(hero ? [hero.id] : []), wideScreen ? 4 : 3) : []);
  const found = $derived(routes ? filterRoutes(routes, flt, ctx).length : 0);
  const open = $derived(routes && openId ? routes.find((r) => r.id === openId) ?? null : null);
  const cantons = $derived(routes ? [...new Set(routes.map((r) => r.canton).filter(Boolean))].sort() : []);

  // ---- weather: numbers for the routes on the screen only
  let wx = $state(null);
  const shownRoutes = $derived(open ? [open] : [hero, ...groups.flatMap((g) => g.items)].filter(Boolean));
  const shownKey = $derived(shownRoutes.map((r) => r.id).join(','));
  $effect(() => {
    const list = shownRoutes;
    if (!shownKey) return;
    let live = true;
    loadWetter(db, list).then((w) => live && (wx = w)).catch(() => {});
    return () => (live = false);
  });
  // ---- the map of the suggestions (Noah «3a» 17.12.2026): always open, every route of the filter is a pin; a tap shows its preview under the map
  let SkiKarteC = $state(null); // Leaflet loads when the map comes near the screen
  let mapBox = $state(null);
  $effect(() => {
    if (!mapBox || SkiKarteC) return;
    const load = () => import('./SkiKarte.svelte').then((m) => (SkiKarteC = m.default));
    if (typeof IntersectionObserver === 'undefined') {
      load();
      return;
    }
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && (io.disconnect(), load()), { rootMargin: '300px' });
    io.observe(mapBox);
    return () => io.disconnect();
  });
  const pins = $derived(
    routes
      ? filterRoutes(routes, flt, ctx).map((r) => ({ id: r.id, peak: r.peak, alt: r.alt, lat: r.start[0], lon: r.start[1], group: r.id === hero?.id ? 'hero' : groupKeyOf(r, ctx) }))
      : [],
  );
  let pickedId = $state(null);
  const picked = $derived(pickedId && routes ? routes.find((r) => r.id === pickedId && pins.some((p) => p.id === r.id)) ?? null : null);
  const selected = $derived(picked ? { id: picked.id, line: picked.line, group: picked.id === hero?.id ? 'hero' : groupKeyOf(picked, ctx) } : null);
  const numsOf = (r) => (wx ? numbersOf(wx.data, r, today) : null);
  const ageH = $derived(wx ? Math.floor((Date.now() - wx.at) / 36e5) : 0);

  // ---- texts
  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '’');
  const hText = (min) => {
    const p = hmParts(min);
    return p.m ? t('{h} h {m} min|vs', { h: p.h, m: p.m }) : t('{h} h|vs', { h: p.h });
  };
  const wayText = (m) => (m >= 60 ? t('{h} h {m} min|vs', { h: Math.floor(m / 60), m: m % 60 }) : t('{m} min|vs', { m }));
  const dayText = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'numeric', timeZone: 'UTC' });
  const longDay = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  const GRADE_CHOICES = [4, 5, 7, 10, 13];
  const filterLine = $derived(
    [
      flt.regions.length ? flt.regions.join(', ') : t('All cantons'),
      t('up to {g}', { g: gradeName(flt.maxGrade) }),
      flt.minHm ? t('{a} to {b} m climb', { a: fmt(flt.minHm), b: fmt(flt.maxHm) }) : t('up to {n} m climb', { n: fmt(flt.maxHm) }),
      flt.maxAway ? t('way up to {n} min', { n: flt.maxAway }) : t('Whole Switzerland'),
    ].join(' · '),
  );
  const reasonText = (x) => {
    if (x.key === 'way') return x.fromHome ? t('About {car} by car from your home place, about {pt} by public transport', { car: wayText(x.car), pt: wayText(x.pt) }) : t('About {car} by car from Zurich, about {pt} by public transport', { car: wayText(x.car), pt: wayText(x.pt) });
    if (x.key === 'new') return t('New for you: not in your summit book');
    if (x.key === 'usual') return t('About the same climb as your usual tour ({n} m)', { n: fmt(x.n) });
    if (x.key === 'more') return t('{n} m more climb than your usual tour', { n: fmt(x.n) });
    if (x.key === 'hut') return t('The route starts at a hut: you need a night there.');
    if (x.key === 'road') return t('The start is on a pass: check the road yourself in winter.');
    return t('The start is at a lift: check the times and the price yourself.');
  };
  const DIR_TEXT = { N: 'North|vs', NE: 'Northeast|vs', E: 'East|vs', SE: 'Southeast|vs', S: 'South|vs', SW: 'Southwest|vs', W: 'West|vs', NW: 'Northwest|vs' };
  const dirText = (d) => t(DIR_TEXT[d]);
  const sessionText = (n) => (n === 0 ? t('Today|vs') : n === 1 ? t('Yesterday|vs') : t('{n} days ago|vs', { n }));
  const freezeText = (r, f) => {
    const k = freezeAgainst(r, f);
    if (k === 'above') return t('The freezing level is above the peak ({m} m).', { m: fmt(f) });
    if (k === 'below') return t('The freezing level is below the start ({m} m).', { m: fmt(f) });
    return t('The freezing level is between the start and the peak ({m} m).', { m: fmt(f) });
  };
  const numLine = (n) => (n ? t('Fresh snow in the last 3 days: {cm} cm', { cm: Math.round(n.fresh3) }) : '');

  // ---- actions
  async function setHidden(list) {
    await db.settings.put({ key: HIDDEN_KEY, value: { hidden: list } });
  }
  const hideRoute = (r) =>
    deleteWithUndo({
      name: r.peak,
      text: t('«{name}» is hidden. It will not come back as a suggestion.', { name: r.peak }),
      run: async () => {
        await setHidden([...new Set([...hidden, r.id])]);
        if (openId) location.hash = '#/trips/vorschlaege';
        return r.id;
      },
      undo: async (id) => setHidden(hidden.filter((x) => x !== id)),
    });
  const uid = () => `wish-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  async function wish(r) {
    if (wishOf(wishes, r)) return;
    const id = uid();
    await updSkiSetting(WISHES_KEY, (list) => addRouteWish(list, r, id));
    offerDone(t('«{name}» is on your wish tours.', { name: r.peak }), () => updSkiSetting(WISHES_KEY, (list) => (list ?? []).filter((w) => w.id !== id)));
  }
  const allTrips = liveQuery(() => db.trips.toArray().catch(() => []));
  const planned = (r) => plannedOf($allTrips ?? [], r, today);
  // the sheets of your wish tours and planned tours load in the background, so they are there without a net (at most three, once per visit)
  let preloaded = false;
  $effect(() => {
    if (preloaded || !routes || open || !$allTrips || typeof navigator === 'undefined' || navigator.onLine === false) return;
    preloaded = true;
    const ids = new Set([...wishes.map((w) => w.routeId), ...$allTrips.filter((x) => x.fromRoute && (!x.startDate || x.startDate >= today)).map((x) => x.fromRoute)]);
    const list = routes.filter((r) => ids.has(r.id));
    if (list.length) setTimeout(() => preload(db, list, { lang: lang.v }).catch(() => {}), 1500);
  });
  let busy = false;
  async function plan(r) {
    if (busy) return;
    busy = true;
    try {
      const have = planned(r);
      if (have) {
        location.hash = `#/ski/plan/${have.id}`;
        return;
      }
      /* Skitour-Weg Frage 2a (Noah 19.12.2026 «1-5a»): first the day, in a small window; the tour is made only then */
      dayFor = r;
    } finally {
      busy = false;
    }
  }
  // raw: the route goes into the trip as it is (a $state proxy cannot be stored by IndexedDB)
  let dayFor = $state.raw(null);
  async function makeTrip(r, day) {
    const [items, all, ready] = await Promise.all([db.items.toArray(), db.trips.toArray(), db.settings.get(readyKey('ski'))]);
    const base = newPackTrip({ title: r.peak, startDate: null, days: r.kind === 'hut' ? 2 : 1, domain: 'ski', readyStandard: ready?.value ?? null }, all, items);
    const trip = tripFromRoute(r, base, day);
    await db.trips.put(touched(trip));
    offerDone(t('Tour planned for {day}.', { day: longDay(trip.startDate) }), () => deleteTrip(db, trip.id));
    location.hash = `#/ski/plan/${trip.id}`;
  }
  async function gpx(r) {
    await saveGpx(gpxString({ name: gpxName(r), line: r.line.map((p) => [p[0], p[1]]) }), r.peak);
  }
  const resetFilters = () => (flt = cleanFilter(null));
  const sun = (r) => {
    const day = dateOfChoice('weekend', today);
    const s = sunTimes(day, r.start[0], r.start[1]);
    if (!s) return null;
    const off = offsetFor(day);
    const f = (ms) => new Date(ms + off * 6e4).toISOString().slice(11, 16);
    return { day, rise: f(s.rise), set: f(s.set) };
  };
  const groupInfo = Object.fromEntries(GROUPS.map((g) => [g.key, g]));
  const subOf = (g) => (g.key === 'usual' ? t('About {n} m of climb, like your last ski tours', { n: fmt(Math.round(ctx.usual / 50) * 50) }) : t(groupInfo[g.key].sub));
  const STEP = 24; // «Show all» loads this many more routes with each tap, so every route of the group can be reached
  let all = $state(null); // the group that shows all its routes
  let shown = $state(STEP);
  const openAll = (key) => {
    all = key;
    shown = STEP;
  };
  const allList = $derived(all && routes ? groupAll(routes, all, flt, ctx, seed, new Set(hero ? [hero.id] : [])) : []);
  // the climb filter «from … to …»: a lower end that is not below the upper one lifts the upper one
  const setMinHm = (m) => {
    flt.minHm = m;
    if (flt.maxHm <= m) flt.maxHm = HMS.find((x) => x > m) ?? HMS[HMS.length - 1];
  };
  const nowYear = new Date().getFullYear();
</script>

{#if homeOpen}<HomePlaceSheet current={null} onclose={() => (homeOpen = false)} />{/if}
{#if dayFor}<SkiTagSheet name={dayFor.peak} {today} onsave={(d) => makeTrip(dayFor, d)} onclose={() => (dayFor = null)} />{/if}

{#snippet dayRow(d)}
  <div>
    <b>{dayText(d.date)}</b>
    {#if d.sunH != null}<span><Sun size={14} aria-hidden="true" />{t('{h} h sun', { h: d.sunH })}</span>{/if}
    {#if d.snowCm != null}<span><Snowflake size={14} aria-hidden="true" />{t('{cm} cm fresh snow', { cm: Math.round(d.snowCm) })}</span>{/if}
    {#if d.windKmh != null}<span><Wind size={14} aria-hidden="true" />{t('Wind {n} km/h', { n: Math.round(d.windKmh) })}</span>{/if}
    {#if d.freezeM != null}<span>{t('Freezing level {m} m', { m: fmt(d.freezeM) })}</span>{/if}
    {#if d.topC != null}<span>{t('At the peak about {c} °C', { c: d.topC.toLocaleString(locale(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }) })}</span>{/if}
  </div>
{/snippet}

{#snippet numbers(r, withPast = false)}
  {@const n = numsOf(r)}
  {#if n}
    {#if withPast && n.past?.length}
      <h3 class="pastt" data-sv-past-title>{t('The last three days')}</h3>
      <div class="wx" data-sv-past>
        {#each n.past as d (d.date)}{@render dayRow(d)}{/each}
      </div>
      <h3 class="pastt">{t('The next days')}</h3>
    {/if}
    <div class="wx" data-sv-wx>
      {#each n.days as d (d.date)}{@render dayRow(d)}{/each}
    </div>
    <p class="age" data-sv-age>{numLine(n)} · {ageH >= 3 ? t('Status of {h} hours ago.', { h: ageH }) : t('Numbers of Open-Meteo, a forecast.')}</p>
  {:else if routes}
    <p class="age" data-sv-age>{t('The numbers of the weather are not loaded. Without a connection the routes stay as they are.')}</p>
  {/if}
{/snippet}

{#snippet facts(r)}
  <span class="facts">
    <span>↑ {fmt(r.hm)} m</span>
    <span>{hText(r.min)}</span>
    <span class="badge" title={t('SAC grade|vs')}>{gradeName(r.grade)}</span>
  </span>
{/snippet}

{#snippet card(r)}
  {@const w = wayOf(r, home)}
  {@const nw = ctx.visited.size > 0 && reasonsOf(r, ctx).some((x) => x.key === 'new')}
  {@const mine = myMinOf(r, pace)}
  <li class="rc" data-sv-card={r.id}>
    <a class="rl" href="#/trips/vorschlaege/{r.id}">
      <span class="th"><KartenVorschau line={r.line} pad={22} stroke={3} r={4.6} label={false} /></span>
      <span class="tx">
        <b class="nm">{shortName(r.peak)}</b>
        <small>{fmt(r.alt)} m · {r.name}{r.canton ? ` · ${r.canton}` : ''}</small>
        <span class="up"><b>↑ {fmt(r.hm)} m</b><span class="badge" title={t('SAC grade|vs')}>{gradeName(r.grade)}</span></span>
        <small class="rng">{mine ? t('{t} at your pace|ski', { t: hText(mine) }) : t('{t} after the SAC guide|ski', { t: hText(r.min) })}</small>
        <small class="way">{#if nw}<span class="tagn">{t('New for you|vs')}</span>{/if}<Car size={14} aria-hidden="true" />{t('Car {way}', { way: wayText(w.car) })}{#if r.kind === 'hut'}{' · '}{t('Hut start, one night')}{/if}</small>
      </span>
    </a>
  </li>
{/snippet}

{#if open}
  {@const r = open}
  {@const have = planned(r)}
  {@const sn = sun(r)}
  {@const dirs = directionsOf(r)}
  {@const n0 = numsOf(r)?.days?.[0]}
  {@const cellM = numsOf(r)?.cellM}
  {#snippet wetter()}
    <div data-sv-wx-card>{@render numbers(r, true)}</div>
  {/snippet}
  {#snippet zeit()}
    <div data-sv-time>
      <ul class="tl">
        <li><span>{t('Ascent after the SAC guide (a guide value)')}</span><b>{t('about {t}', { t: hText(r.min) })}</b></li>
        {#if pace}<li data-sv-pace><span>{t('At your pace, moving, up and down')}</span><b>{t('about {t}', { t: hText(myMinOf(r, pace)) })}</b></li>{/if}
        {#if pace && r.line?.length > 1}<SkiTempoSteil {r} {trips} {hText} />{/if}
        {#if sn}<li><span>{t('Sunrise')} · {dayText(sn.day)}</span><b>{sn.rise}</b></li><li><span>{t('Sunset')} · {dayText(sn.day)}</span><b>{sn.set}</b></li>{/if}
      </ul>
      {#if pace}<p class="age">{t('From your last {n} ski tours, up and down. The SAC figure is for the ascent only.', { n: pace.n })}</p>{/if}
      <p class="age">{t('Your turnaround time is your own entry in «Plan a ski tour».')}</p>
    </div>
  {/snippet}
  {#snippet berg()}
    <div data-sv-mtn>
      <ul class="tl">
        <li><span>{t('Start and peak')}</span><b>{fmt(r.startM)} m → {fmt(r.alt)} m</b></li>
        {#if dirs}<li data-sv-dir><span>{t('Direction of the climb')}</span><b>{dirText(dirs.climb)}</b></li><li><span>{t('Last stretch to the summit')}</span><b>{dirText(dirs.summit)}</b></li>{/if}
        {#if n0?.freezeM != null}<li data-sv-freeze><span>{freezeText(r, n0.freezeM)}</span></li>{/if}
        {#if n0?.snowDepthCm != null}<li data-sv-depth><span>{t('Snow depth in the model')}</span><b>{t('{cm} cm at {m} m', { cm: n0.snowDepthCm, m: fmt(cellM ?? 0) })}</b></li>{/if}
      </ul>
      <p class="age">{t('The direction is the way the route runs, from the start to the peak, not the aspect of the slope. Steepness and aspect are on the swisstopo map. The snow depth is a number of the weather model for its grid cell, not a measurement.')}</p>
    </div>
  {/snippet}
  {#snippet warum()}
    <ul class="whyl">
      {#each reasonsOf(r, ctx) as x (x.key)}<li><Check size={14} aria-hidden="true" />{reasonText(x)}</li>{/each}
    </ul>
  {/snippet}
  {#snippet koerper()}
    <div data-sv-body>
      <ul class="tl">
        {#if body.score != null}<li><span>{t('Readiness today')}</span><b>{t('{n} of 100', { n: body.score })}</b></li>{/if}
        {#if body.hours > 0}<li><span>{t('Time moving, last 7 days')}</span><b>{t('{n} h|vs', { n: body.hours.toLocaleString(locale(), { maximumFractionDigits: 1 }) })}</b></li>{/if}
        {#if body.daysSince != null}<li><span>{t('Last session of 30 minutes or more')}</span><b>{sessionText(body.daysSince)}</b></li>{/if}
      </ul>
      <p class="age">{t('These are your numbers from «Form and recovery». They do not say whether the tour suits you.')}</p>
    </div>
  {/snippet}
  <VeloHead crumbs={[{ label: t('Trips|place'), href: '#/trips' }, { label: t('Ski tours'), href: '#/ski' }, { label: t('Tour suggestions'), href: '#/trips/vorschlaege/ski' }]} title={r.peak} here={r.peak} sub={`${r.name}${r.canton ? ` · ${r.canton}` : ''}`} />
  <div class="rp" data-sv-rp>
  <div class="rcl">
  <!-- Impeccable-Test Skitouren F2 (Noah «1a» 29.12.2026): the buttons that do the next step come first, directly under the title; the map and the numbers follow -->
  <div class="acts">
    <button type="button" class="btn hi" data-sv-plan onclick={() => plan(r)}>{have ? t('Open the ski tour') : t('Plan as a ski tour')}</button>
    <button type="button" class="btn" data-sv-wish disabled={!!wishOf(wishes, r)} onclick={() => wish(r)}>{#if wishOf(wishes, r)}<Check size={16} aria-hidden="true" />{t('On your wish tours')}{:else}<Sparkles size={16} aria-hidden="true" />{t('Wish tour')}{/if}</button>
    <button type="button" class="btn" data-sv-hide onclick={() => hideRoute(r)}><EyeOff size={16} aria-hidden="true" />{t('Not for me')}</button>
  </div>
  <div class="pic big"><KartenVorschau line={r.line} pad={34} stroke={3.6} r={6} /><span class="lab">{fmt(r.startM)} m → {fmt(r.alt)} m</span></div>
  <ul class="tiles card pad" data-sv-tiles>
    <li><b>↑ {fmt(r.hm)} m</b><small>{t('Climb|vs')}</small></li>
    <li><b>{hText(r.min)}</b><small>{t('Ascent after the SAC guide|vs')}</small></li>
    <li><b>{gradeName(r.grade)}</b><small>{t('SAC grade|vs')}</small></li>
    <li><b>{t('about {km} km', { km: r.km })}</b><small>{t('Way on the map|vs')}</small></li>
  </ul>
  <p class="warn" data-sv-warn><TriangleAlert size={16} aria-hidden="true" />{t('This is not an assessment. Read the avalanche bulletin, judge the terrain and the weather on the spot. The decision is yours.')}</p>
  </div>
  <div class="rcr">
  <section class="card pad" aria-labelledby="sv-up" data-sv-up>
    <h2 id="sv-up" class="sh">{t('The climb')}</h2>
    <AnstiegProfil line={r.line} sac={r.hm} />
    <SkiSteil line={r.line} />
    <LinkRow><FlugKnopf line={r.line} name={shortName(r.peak)} ski /></LinkRow>
  </section>
  <Tourenblatt {r} {hText} sunText={sn ? t('Sun {a} to {b}', { a: sn.rise, b: sn.set }) : ''}
    zeitSub={[t('about {t}', { t: hText(r.min) }), sn ? t('Sun {a} to {b}', { a: sn.rise, b: sn.set }) : ''].filter(Boolean).join(' · ')}
    bergSub={`${fmt(r.startM)} m → ${fmt(r.alt)} m`}
    koerperSub={body?.score != null ? t('{n} of 100', { n: body.score }) : ''}
    {wetter} {zeit} {berg} {warum} koerper={body ? koerper : undefined} />
  </div>
  </div>
  <p class="next"><button type="button" class="nextb" data-sv-next onclick={() => plan(r)}><ChevronRight size={14} aria-hidden="true" />{t('Next: plan it as a ski tour, the backpack check follows there.')}</button></p>
  <ul class="links">
    <li><a class="btn" href={BULLETIN_URL} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true" />{t('Avalanche bulletin (SLF)')}</a></li>
    <li><a class="btn" href={have ? `#/mountain/map?trip=${have.id}` : '#/mountain/map'}><Mountain size={16} aria-hidden="true" />{t('Map with steep slopes')}</a></li>
    <li><button type="button" class="btn" data-sv-gpx onclick={() => gpx(r)}><Download size={16} aria-hidden="true" />{t('Save GPX')}</button></li>
    <li><a class="btn" href={sacUrl(r)} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true" />{t('SAC tour portal')}</a></li>
    {#if r.kind === 'hut'}<li><a class="btn" href={HUT_URL} target="_blank" rel="noopener noreferrer" data-sv-hut><ExternalLink size={16} aria-hidden="true" />{t('Book a hut')}</a></li>{/if}
  </ul>
  <LinkRow data-sv-whiterisk>
    {#each lawinenLinks(locale()) as l (l.key)}<a class="btn btn-link" href={l.url} target="_blank" rel="noopener noreferrer">{t(l.name)}</a>{/each}
  </LinkRow>
  <Stimmen tour={r} sport="ski" />
  <p class="src">{t('Ski routes: © swisstopo and Swiss Alpine Club SAC. The route in the terrain depends on the conditions.')}</p>
{:else if openId && routes}
  <VeloHead crumbs={[{ label: t('Trips|place'), href: '#/trips' }]} title={t('Tour suggestions')} sub="" />
  <Empty text={t('This route is not in the list any more.')} action={{ label: t('To the suggestions'), href: '#/trips/vorschlaege/ski' }} />
{:else}
  <VeloHead crumbs={[{ label: t('Trips|place'), href: '#/trips' }, { label: t('Ski tours'), href: '#/ski' }]} title={t('Tour suggestions')} sub={t('Ski tour suggestions from the ski routes of swisstopo and the Swiss Alpine Club')} />
  <SportWahl {sport} {onpick} />
  {#if !inSeason(today)}<p class="quiet" data-sv-season><Info size={14} aria-hidden="true" />{t('The ski season starts in November. The suggestions stay for planning.')}</p>{/if}

  {#if !routes}
    <p class="quiet" role="status">{t('Loading the ski routes …')}</p>
  {:else if !hero && !groups.length}
    <Empty text={t('No route fits. Loosen the way or the grade.')} action={{ label: t('Reset the filters'), onclick: resetFilters }} />
  {:else}
    {#if hero}
      <section class="hero card" aria-labelledby="sv-hero" data-sv-hero>
        <a class="pic" href="#/trips/vorschlaege/{hero.id}" aria-label={hero.peak}><KartenVorschau line={hero.line} pad={26} stroke={3.4} r={5.5} /><span class="lab">{t('Suggestion of the day')}</span></a>
        <div class="hb">
          <div><h2 id="sv-hero"><a href="#/trips/vorschlaege/{hero.id}">{hero.peak} · {fmt(hero.alt)} m</a></h2><p class="sub">{hero.name}{hero.canton ? ` · ${hero.canton}` : ''}</p></div>
          {@render facts(hero)}
          {#if pace}<p class="age" data-sv-pace-hero>{t('At your pace about {t} moving, up and down', { t: hText(myMinOf(hero, pace)) })}</p>{/if}
          <ul class="whyl">
            {#each reasonsOf(hero, ctx).slice(0, 3) as x (x.key)}<li><Check size={14} aria-hidden="true" />{reasonText(x)}</li>{/each}
          </ul>
          {@render numbers(hero)}
          <div class="acts">
            <button type="button" class="btn hi" data-sv-plan onclick={() => plan(hero)}>{planned(hero) ? t('Open the ski tour') : t('Plan as a ski tour')}</button>
            <button type="button" class="btn" data-sv-wish disabled={!!wishOf(wishes, hero)} onclick={() => wish(hero)}>{#if wishOf(wishes, hero)}<Check size={16} aria-hidden="true" />{t('On your wish tours')}{:else}{t('Wish tour')}{/if}</button>
            <button type="button" class="btn quiet-btn" data-sv-other onclick={another}><Shuffle size={16} aria-hidden="true" />{t('Another suggestion')}</button>
            <button type="button" class="btn quiet-btn" data-sv-hide onclick={() => hideRoute(hero)}><EyeOff size={16} aria-hidden="true" />{t('Not for me')}</button>
          </div>
          <p class="age"><a href={BULLETIN_URL} target="_blank" rel="noopener noreferrer">{t('Read the avalanche bulletin')}</a> {t('before you go. This is not an assessment.')}</p>
        </div>
      </section>
    {/if}

    <!-- Klicktest B7: the filter line comes right after the suggestion of the day (it was the last thing of the page); the map is one tap away -->
    <details class="card pad filters" data-sv-filters>
      <KlappZeile><b>{t('Filter|vs')}</b> · <span data-sv-filters-text>{filterLine}</span> <span class="n">{t('{n} routes', { n: found })}</span></KlappZeile>
      <div class="fg" role="group" aria-label={t('Region|tour')}>
        <span class="gl">{t('Region|tour')}</span>
        {#each cantons as k (k)}<button type="button" class="chip" aria-pressed={flt.regions.includes(k)} data-sv-region={k} onclick={() => toggleRegion(k)}>{k}</button>{/each}
      </div>
      <div class="fg" role="group" aria-label={t('Grade|vs')}>
        <span class="gl">{t('Grade|vs')}</span>
        {#each GRADE_CHOICES as g (g)}<button type="button" class="chip" aria-pressed={flt.maxGrade === g} data-sv-grade={g} onclick={() => (flt.maxGrade = g)}>{t('up to {g}', { g: GRADES[g - 1] })}</button>{/each}
      </div>
      <div class="fg" role="group" aria-label={t('Climb from|vs')}>
        <span class="gl">{t('Climb from|vs')}</span>
        {#each HM_MINS as m (m)}<button type="button" class="chip" aria-pressed={flt.minHm === m} data-sv-hm-min={m} onclick={() => setMinHm(m)}>{m ? t('from {n} m', { n: fmt(m) }) : t('Any|vs')}</button>{/each}
      </div>
      <div class="fg" role="group" aria-label={t('Climb|vs')}>
        <span class="gl">{t('Climb|vs')}</span>
        {#each HMS as m (m)}<button type="button" class="chip" aria-pressed={flt.maxHm === m} data-sv-hm={m} onclick={() => (flt.maxHm = m)}>{t('up to {n} m', { n: fmt(m) })}</button>{/each}
      </div>
      <div class="fg" role="group" aria-label={t('Way|vs')}>
        <span class="gl">{t('Way|vs')}</span>
        {#each AWAYS as m (m)}<button type="button" class="chip" aria-pressed={flt.maxAway === m} data-sv-away={m} onclick={() => (flt.maxAway = m)}>{m ? t('up to {n} min', { n: m }) : t('Whole Switzerland')}</button>{/each}
      </div>
      {#if !home}
        <!-- Klicktest A5: without a home place the way is counted from Zurich main station; say so and offer the place, right at the filter -->
        <p class="hint" data-sv-nohome><Info size={14} aria-hidden="true" />{t('The way is counted from Zurich main station, because no home place is set.')} <button type="button" class="btn btn-link" onclick={() => (homeOpen = true)} data-sv-sethome>{t('Set home place')}</button></p>
      {/if}
      <p class="hint"><Info size={14} aria-hidden="true" />{t('Routes that start at a hut are not held back by the way. A grade is never left out, only folded away: change the filter to see more.')}</p>
      {#if !isStd(flt)}<button type="button" class="btn sm" data-sv-reset onclick={resetFilters}>{t('Reset the filters')}</button>{/if}
    </details>
    <p class="mapjump"><button type="button" class="btn btn-link" data-sv-mapjump onclick={() => mapBox?.scrollIntoView({ block: 'start' })}>{t('Map of the suggestions')}</button></p>

    {#each groups as g (g.key)}
      <section class="grp" aria-labelledby="sv-g-{g.key}" data-sv-group={g.key}>
        <h2 id="sv-g-{g.key}">{t(groupInfo[g.key].title)}</h2>
        <p class="sub">{subOf(g)}</p>
        <ul class="cards">{#each g.items as r (r.id)}{@render card(r)}{/each}</ul>
        {#if g.total > g.items.length}
          {#if all === g.key}
            {@const rest = allList.filter((x) => !g.items.some((y) => y.id === x.id))}
            <ul class="cards" data-sv-rest>{#each rest.slice(0, shown) as r (r.id)}{@render card(r)}{/each}</ul>
            <div class="more">
              {#if rest.length > shown}<button type="button" class="btn" data-sv-more onclick={() => (shown += STEP)}>{t('Show {n} more', { n: Math.min(STEP, rest.length - shown) })}</button>{/if}
              <span class="age" data-sv-shown>{t('{a} of {b} shown', { a: Math.min(shown, rest.length) + g.items.length, b: g.total })}</span>
              <button type="button" class="btn btn-link" onclick={() => (all = null)}>{t('Show less')}</button>
            </div>
          {:else}
            <button type="button" class="btn btn-link" data-sv-all={g.key} onclick={() => openAll(g.key)}>{t('Show all {n}', { n: g.total })} ›</button>
          {/if}
        {/if}
      </section>
    {/each}

    <section class="card pad kartebox" data-sv-map bind:this={mapBox} aria-labelledby="sv-map-h">
      <h2 id="sv-map-h" class="sh"><b>{t('Map of the suggestions')}</b> · <span class="n">{t('{n} routes', { n: pins.length })}</span></h2>
      {#if SkiKarteC}<SkiKarteC {pins} {home} {selected} onpick={(id) => (pickedId = id)} />{:else}<div class="mapwait" role="status">{t('Loading the map …')}</div>{/if}
      {#if picked}
        <ul class="cards pick" data-sv-picked>{@render card(picked)}</ul>
      {:else}
        <p class="hint"><Info size={14} aria-hidden="true" />{t('Tap a pin: its preview with the climb shows here.')}</p>
      {/if}
    </section>

    {#if hidden.length}
      <p class="hint"><EyeOff size={14} aria-hidden="true" />{t('{n} hidden.', { n: hidden.length })} <button type="button" class="btn btn-link" data-sv-unhide onclick={() => setHidden([])}>{t('Show all again')}</button></p>
    {/if}
    <p class="src">{t('Ski routes: © swisstopo and Swiss Alpine Club SAC. The route in the terrain depends on the conditions. The avalanche bulletin and your own eyes decide.')}</p>
  {/if}
{/if}

<style>
  .mapjump { margin: 0 0 var(--sp-3); }
  .quiet { display: flex; gap: 6px; align-items: flex-start; margin: 0 0 var(--sp-3); color: var(--ink-3); font-size: var(--fs-small); }
  .quiet :global(svg) { flex: none; margin-top: 3px; }
  .pad { padding: var(--sp-3); }
  .sub { margin: 2px 0 0; color: var(--ink-3); font-size: var(--fs-small); overflow-wrap: break-word; }
  .hero { display: grid; margin-bottom: var(--sp-5); overflow: hidden; padding: 0; }
  .pic { display: block; position: relative; height: 230px; background: var(--paper-2); }
  /* on a computer the map of the day stands beside its text and is as tall as the text (Noah «5a» 17.12.2026) */
  @media (min-width: 900px) { .hero { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); } .hero .pic { height: auto; min-height: 340px; } }
  /* Klicktest B8: on a computer the picture and the numbers stand beside the long cards (the page uses the whole width); on a phone one column as before */
  .rp { display: grid; gap: var(--sp-3); }
  @media (min-width: 1000px) { .rp { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--sp-5); align-items: start; } .rcl { position: sticky; top: var(--sp-4); } .rcl .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .pic.big { height: 300px; overflow: hidden; border-radius: var(--r-card, 12px); margin-bottom: var(--sp-3); }
  .lab { position: absolute; left: 10px; top: 8px; font-size: var(--fs-small); font-weight: 700; color: var(--ink); background: var(--card); box-shadow: var(--shadow-1); padding: 2px 10px; border-radius: var(--r-pill); }
  .hb { display: grid; gap: var(--sp-3); padding: var(--sp-3) var(--sp-4) var(--sp-4); }
  .hb h2 { margin: 0; font-size: var(--fs-card); font-weight: 600; line-height: var(--lh-title); }
  .hb h2 a { color: inherit; text-decoration: none; }
  .facts { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 14px; font-weight: 600; }
  .badge { border: 1px solid var(--ink-2); border-radius: var(--r-pill); padding: 0 10px; font-size: var(--fs-small); font-weight: 700; }
  .whyl { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; color: var(--ink-2); font-size: var(--fs-small); }
  .whyl li { display: flex; gap: 8px; align-items: flex-start; }
  .whyl li :global(svg) { flex: none; margin-top: 3px; color: var(--ok); }
  .wx { display: grid; grid-template-columns: repeat(auto-fit, minmax(12.5em, 1fr)); gap: 8px; }
  .wx > div { background: var(--paper-2); border-radius: var(--r-3); padding: 8px 10px; display: grid; gap: 2px; font-size: var(--fs-small); color: var(--ink-2); }
  .wx b { color: var(--ink); }
  .wx span { display: flex; gap: 4px; align-items: center; }
  .age { margin: 0; color: var(--ink-3); font-size: var(--fs-small); }
  .acts { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: var(--sp-1) 0; }
  .quiet-btn { background: transparent; border-color: transparent; text-decoration: underline; }
  .grp { margin-bottom: var(--sp-5); display: grid; gap: var(--sp-2); }
  .grp h2 { margin: 0; font-size: var(--fs-section); font-weight: 700; }
  .cards { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--sp-2); grid-template-columns: 1fr; }
  /* as many columns as fit (four on a laptop), never fewer than the text needs */
  @media (min-width: 900px) { .cards { grid-template-columns: repeat(auto-fill, minmax(15em, 1fr)); } }
  .more { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; }
  .mapwait { height: min(60vh, 560px); min-height: 300px; display: grid; place-items: center; color: var(--ink-3); background: var(--paper-2); border-radius: var(--r-3, 12px); }
  .kartebox .n { color: var(--ink-3); font-weight: 400; }
  .pick { margin-top: var(--sp-3); }
  .rc { background: var(--card); border: 1px solid var(--card-line, var(--line)); border-radius: var(--radius-card, 12px); min-width: 0; }
  .rl { display: grid; grid-template-columns: 108px 1fr; gap: 12px; align-items: center; padding: 10px; color: inherit; text-decoration: none; min-height: var(--tap); }
  @media (min-width: 900px) { .rl { grid-template-columns: 1fr; } }
  .th { display: block; height: 96px; background: var(--paper-2); border-radius: var(--r-3); overflow: hidden; }
  @media (min-width: 900px) { .th { height: 130px; } }
  .nm { overflow-wrap: break-word; }
  .up { display: flex; align-items: center; gap: 10px; }
  .up b { font-size: var(--fs-card); font-weight: 700; }
  .rng { color: var(--ink-2); }
  .tx { display: grid; gap: 2px; min-width: 0; }
  .tx b { overflow-wrap: break-word; }
  .tx small { color: var(--ink-3); overflow-wrap: break-word; }
  .way { display: flex; gap: 4px; align-items: center; }
  .tagn { justify-self: start; background: var(--ok-soft); color: var(--ok); font-size: var(--fs-tiny); font-weight: 700; padding: 1px 8px; border-radius: var(--r-pill); }
  .kartebox { margin-bottom: var(--sp-3); }
  .filters .n { color: var(--ink-3); margin-left: auto; }
  .fg { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: var(--sp-3); }
  .gl { font-weight: 700; min-width: 6.5em; color: var(--ink-2); }
  .chip { min-height: var(--tap); padding: 0 var(--sp-3); border: 1px solid var(--line); border-radius: var(--r-pill); background: var(--card); color: var(--ink); font: inherit; font-weight: 600; cursor: pointer; }
  .chip[aria-pressed='true'] { background: var(--accent-soft); color: var(--accent-ink); border-color: var(--accent); }
  .hint { display: flex; gap: 6px; align-items: flex-start; margin: var(--sp-3) 0 0; color: var(--ink-3); font-size: var(--fs-small); }
  .hint :global(svg) { flex: none; margin-top: 3px; }
  .src { margin: var(--sp-3) 0; color: var(--ink-3); font-size: var(--fs-small); }
  .tiles { list-style: none; margin: 0 0 var(--sp-3); display: grid; grid-template-columns: repeat(auto-fit, minmax(8em, 1fr)); gap: var(--sp-2); }
  .tiles li { display: grid; }
  .tiles b { font-size: var(--fs-sub); }
  .tiles small { color: var(--ink-3); }
  .sh { margin: 0 0 var(--sp-2); font-size: var(--fs-sub); }
  section.card { margin-bottom: var(--sp-3); }
  .tl { list-style: none; margin: 0 0 var(--sp-2); padding: 0; display: grid; }
  .tl li { display: flex; justify-content: space-between; gap: 12px; padding: 6px 0; border-bottom: 1px solid var(--line); }
  .tl li:last-child { border: 0; }
  .tl b { white-space: nowrap; text-align: right; }
  .warn { display: flex; gap: var(--sp-2); background: var(--warn-soft); color: var(--ink); border-radius: var(--r-3, 12px); padding: var(--sp-3); margin: var(--sp-3) 0; }
  .warn :global(svg) { flex: none; color: var(--warn); margin-top: 2px; }
  .next { margin: var(--sp-2) 0; }
  /* Impeccable-Test Skitouren F9: the line looked like plain text; now it does what the main button does (a quiet button) */
  .nextb { display: flex; gap: 4px; align-items: center; min-height: var(--tap); padding: 0; background: none; border: 0; color: var(--ink-3); font: inherit; font-size: var(--fs-small); text-align: left; cursor: pointer; }
  .nextb:hover { color: var(--ink); text-decoration: underline; }
  /* F9: the four «White Risk» chips keep a gap above «More voices» */
  :global([data-sv-whiterisk]) { margin-bottom: var(--sp-4); }
  .links { list-style: none; margin: var(--sp-3) 0; padding: 0; display: grid; gap: var(--sp-2); }
  .links .btn { width: 100%; justify-content: flex-start; gap: 8px; }
  [data-sv-up] :global([data-sv-steil]) {
    margin-top: var(--sp-3);
  }
  .pastt { margin: var(--sp-2) 0 0; font-size: var(--fs-label); font-weight: 600; color: var(--ink-2); }
</style>
