<script>
  /**
   * «Versorgung an der Strecke» (Noah 19.10.2026 as «Brunnen und Velo-Werkstätten», grown on 29.12.2026 «1d 2d»): inside the
   * route card on the pack page. Nothing loads by itself: a tap on «Search supplies along the route»
   * asks OpenStreetMap (Overpass, free, no key) once; the answer stays on the device and is there
   * offline. It finds water, shops to eat from, petrol stations, places to sit down and bike shops and pumps in one search and one
   * list; the places also go into the shared list of the route (orte/versorgung-karte.js), and what the race page found there shows here.
   * Chips filter by kind; each row «km 23 · Bäckerei · name» opens the place on openstreetmap.org, and says whether it is open when
   * you get there. Names from OSM are shown as they are (never through t()).
   *
   * Props: trip (with route.line), fetcher (for tests), waterOff (the tour page asks the water in «Water and rest stops» itself: only the workshops and pumps here).
   */
  import { untrack } from 'svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import GpxStops from './GpxStops.svelte';
  import { loadPois, readPois, fitsRoute, osmUrl, AROUND_M, MAX_POIS, MAX_ALL, GROUND_V, SUPPLY_V } from './pois.js';
  import { CHIPS, chipOf, subName, withShared, loadSupply, arrivalOf, openOnArrival } from '../orte/versorgung-karte.js';
  import { keyOf } from '../orte/strecke.js';
  import { roadbookOf, raceOf, withRoadbook } from '../orte/versorgung-roadbook.js';
  import { RACES_KEY } from '../race/race.js';
  import { FUEL_KEY } from '../fuel.js';
  import { paceOf, PACE_KEY } from '../pace.js';
  import { supplyGaps } from '../orte/versorgung-luecke.js';
  import { is24h, ridesAtNight, shutIds } from '../orte/versorgung-nacht.js';
  import { restDaysOf } from '../orte/versorgung-ruhetag.js';
  import StarButton from '../orte/StarButton.svelte';
  import { starsQuery } from '../orte/starstore.js';
  import { starOf } from '../orte/sterne.js';
  import { hoursText } from '../komoot.js';
  import ChipChoice from '../ui/ChipChoice.svelte';
  import { t, tn, num, locale } from '../i18n.svelte.js';
  import { Droplet, Wrench, MapPin, RefreshCw, ExternalLink, ShoppingBasket, Fuel, Utensils, Coffee } from '@lucide/svelte';

  // onitems(items | null): the places found for this route (the profile and the map above show them); onpick(place, how): a row
  // under the mouse ('hover') or its sign tapped ('tap') shows the place in the profile and on the map (Noah 20.12.2026
  // «Höhenprofil und Karte gemeinsam bewegen», Schritt 2)
  // onshut(Set of place ids): the places that are closed when you get there, so the map and the profile mark them (Noah «5d» 29.12.2026)
  // onground(letters | null): the ground along the route, asked in the same pieces (Noah 29.12.2026 «3a»; the strip under the profile)
  // ongaps(list | null): the stretches without water, shop or petrol station with what you need against your bottles (Noah «4d» 29.12.2026; the profile colours them)
  let { trip, fetcher = undefined, onitems = null, onpick = null, onground = null, ongaps = null, onshut = null, waterOff = false } = $props();

  const FIRST = 20;
  const REASK_MS = 10 * 60 * 1000;
  let cache = $state(null);
  let busy = $state(false);
  let failed = $state(false);
  let waitUntil = $state(null);
  let step = $state(null); // [piece, pieces] while a long tour is asked
  let all = $state(false);
  let kinds = $state(waterOff ? ['bike'] : CHIPS.map((c) => c.key));
  // the shared list of the route (the race page, the stops and «Rast suchen» keep their places there) and what the arrival needs
  // Noah «7d» 29.12.2026: the star of the route book («Must» first) on the tour page; one star, kept once (orte/sterne.js); the course for the bike computer and «Rast suchen» read it
  const starQ = starsQuery();
  const starVal = $derived($starQ ?? null);
  const STAR_KIND = { store: 'shop', cafe: 'food', repair: 'bike' };
  const starPlace = (p) => ({ id: String(p.id), name: p.name ?? '', kind: STAR_KIND[p.kind] ?? p.kind, sub: p.sub ?? '', lat: Number(p.lat), lon: Number(p.lon), phone: '' });
  const tierOf = (p) => starOf(starVal, { id: String(p.id) })?.tier ?? '';
  const sharedQ = $derived(trip?.id && !waterOff ? liveQuery(() => db.meta.get(keyOf(trip.id))) : null);
  // the places of the road book that «Read road book» put into the race of this tour (Noah «a) ja» 31.12.2026)
  const racesQ = liveQuery(() => db.settings.get(RACES_KEY));
  const roadbook = $derived(waterOff || !trip?.id ? [] : roadbookOf(raceOf($racesQ?.value, trip.id)));
  const fuelQ = liveQuery(() => db.settings.get(FUEL_KEY));
  const paceQ = liveQuery(() => db.settings.get(PACE_KEY));
  const arrive = $derived(waterOff ? null : arrivalOf(trip, { setting: $fuelQ?.value ?? null, pace: paceOf($paceQ?.value ?? null) }));
  let online = $state(typeof navigator === 'undefined' ? true : navigator.onLine !== false);
  const hid = `rp-${Math.random().toString(36).slice(2, 8)}`;

  // read what is stored for this trip (no network)
  $effect(() => {
    const id = trip?.id;
    cache = null;
    failed = false;
    all = false;
    if (!id) return;
    readPois(db, id).then((c) => {
      if (trip?.id !== id) return;
      cache = c;
      // Noah 21.12.2026 (live test, La Gloria): a search where pieces got no answer asks again by itself when the tour is opened
      // (the line under the list says so); not more often than every REASK_MS, so busy servers are not asked on every visit
      // Noah 29.12.2026 «3a»: a list from before the ground strip is asked once more (online only), then the strip is there
      // Noah «1d» 29.12.2026: the same for a list from before the shops, petrol stations and places to eat
      const old = (!(c?.gv >= GROUND_V) || (!waterOff && !(c?.sv >= SUPPLY_V))) && (typeof navigator === 'undefined' || navigator.onLine !== false);
      if ((c?.partial || old) && fitsRoute(c, trip) && Date.now() - Date.parse(c.fetchedAt) > REASK_MS) untrack(() => search(c?.partial && Array.isArray(c.holes) && c.holes.length > 0, true));
    });
  });

  const fits = $derived(fitsRoute(cache, trip));
  const items = $derived(fits ? (waterOff ? cache.items.filter((p) => p.kind === 'shop' || p.kind === 'repair') : withRoadbook(withShared(cache.items, $sharedQ?.data ?? []), roadbook)) : null);
  $effect(() => {
    const list = items;
    untrack(() => onitems?.(list));
  });
  $effect(() => {
    const g = fits ? (cache.ground ?? null) : null;
    untrack(() => onground?.(g));
  });
  const count = $derived.by(() => {
    const c = Object.fromEntries(CHIPS.map((x) => [x.key, 0]));
    for (const p of items ?? []) if (chipOf(p)) c[chipOf(p)]++;
    return c;
  });
  // Noah «4d» 29.12.2026: the stretches without water, an open shop or a petrol station, and whether your bottles last through the longest
  // (orte/versorgung-luecke.js; the same list colours the profile above)
  // Noah 31.12.2026 (La Gloria): km the map service did not answer for are «not known», never «without supplies»: they are left out of the stretches;
  // an older list that says only that pieces are missing (no km) names no stretch at all
  const gaps = $derived(items?.length && !waterOff && !(cache?.partial && !Array.isArray(cache?.holes)) ? supplyGaps({ items, trip, setting: $fuelQ?.value ?? null, pace: paceOf($paceQ?.value ?? null), arrive, holes: cache?.partial ? cache.holes : [] }) : []);
  const gap = $derived(gaps[0] ?? null);
  $effect(() => {
    const g = waterOff ? null : gaps;
    untrack(() => ongaps?.(g));
  });
  // Noah 21.12.2026 (live test, La Gloria): 18 of 19 pieces without an answer read «Nichts gefunden» and «ein Teil»; say how many km
  const missingKm = $derived(cache?.partial && cache?.pieces ? Math.max(1, Math.round(((trip?.route?.km ?? 0) * cache.partial) / cache.pieces)) : 0);
  // Noah «5d» 29.12.2026: when your plan puts you on the road at night, a chip «24 h offen» shows only the places that never close
  // (orte/versorgung-nacht.js); the places closed when you get there are marked on the map and in the profile
  let only24 = $state([]);
  const n24 = $derived((items ?? []).filter((p) => is24h(p.open)).length);
  const night = $derived(!waterOff && !!arrive && n24 > 0 && ridesAtNight(arrive, Number(trip?.route?.km) || 0));
  const shut = $derived(!waterOff && items?.length && arrive ? shutIds(items, arrive) : new Set());
  $effect(() => {
    const s = waterOff ? null : shut;
    untrack(() => onshut?.(s));
  });
  // Noah «6d» 29.12.2026: a Sunday or a public holiday in the days of the tour: shops are often shut, the line from the race page's country info says how
  const rest = $derived(waterOff ? null : restDaysOf(trip));
  const restDay = (r) => `${r.kind === 'holiday' ? t('Public holiday') : t('Sunday')} ${new Date(`${r.day}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' })}`;
  const shown = $derived((items ?? []).filter((p) => kinds.includes(chipOf(p)) && (!night || !only24.includes('night24') || is24h(p.open))));
  const visible = $derived(all ? shown : shown.slice(0, FIRST));
  const CHIP_NAME = { water: () => t('Water|poi'), store: () => t('Shops|poi'), fuel: () => t('Fuel stations|poi'), food: () => t('Food|poi'), bike: () => t('Bike|poi') };
  const options = $derived(CHIPS.filter((c) => !waterOff || c.key === 'bike').map((c) => ({ value: c.key, label: `${CHIP_NAME[c.key]()} ${num(count[c.key])}` })));
  const KIND = { water: () => t('Fountain|poi'), shop: () => t('Bike shop|poi'), repair: () => t('Pump or repair stand|poi') };
  const kindName = (p) => (KIND[p.kind] ? KIND[p.kind]() : t(subName(p)));
  const ICON = { water: Droplet, shop: Wrench, repair: MapPin, store: ShoppingBasket, fuel: Fuel, food: Utensils };
  const iconOf = (p) => (p.kind === 'food' && p.sub === 'cafe' ? Coffee : ICON[p.kind]);
  // the places for the GPX file: the card's shops are food shops, the bike shops keep their kind
  const gpxKind = (p) => (p.kind === 'store' ? 'shop' : p.kind);
  // «Open when you get there» (Noah «2d» 29.12.2026): only with a start day and opening hours; the arrival is the same sum as the fuel plan
  const arrival = (p) => (arrive ? openOnArrival(p, arrive) : null);
  const arrivalText = (a) => {
    const when = whenTime(new Date(a.at).toISOString());
    if (a.state === 'open') return a.closes ? t('Open when you arrive ({when}), until {time}', { when, time: a.closes }) : t('Open when you arrive ({when})', { when });
    return a.opens ? t('Closed when you arrive ({when}); opens at {time}', { when, time: a.opens }) : t('Closed when you arrive ({when})', { when });
  };
  const when = (iso) => new Date(iso).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });
  const whenTime = (iso) => new Date(iso).toLocaleString(locale(), { weekday: 'short', hour: '2-digit', minute: '2-digit' });
  const litres = (x) => t('{n} l', { n: num(x) });
  const kmOf = (km) => num(km < 10 ? Math.round(km * 10) / 10 : Math.round(km));

  async function search(force = false, onlyHoles = false) {
    if (busy || !trip?.id) return;
    online = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
    busy = true;
    failed = false;
    try {
      step = null;
      const opts = { ...(fetcher ? { fetcher } : {}), force, onlyHoles, onprogress: (i, n) => (step = [i, n]) };
      const r = waterOff ? await loadPois(db, $state.snapshot(trip), { ...opts, supply: false }) : await loadSupply(db, $state.snapshot(trip), opts);
      failed = !!r?.error;
      waitUntil = r?.waitUntil ?? null;
      if (r?.items) cache = { hash: r.hash, fetchedAt: r.fetchedAt, gv: r.gv, sv: r.sv, items: r.items, cut: r.cut, partial: r.partial, pieces: r.pieces, holes: r.holes, ground: r.ground };
    } finally {
      busy = false;
      step = null;
    }
  }
</script>

<div class="rp" aria-labelledby={hid} role="region" data-route-pois>
  <div class="rp-head">
    <h3 id={hid} class="rp-title">{waterOff ? t('Bike workshops and pumps on the way') : t('Supplies along the route')}</h3>
    {#if items}
      <button class="rp-re" type="button" onclick={() => search(true)} disabled={busy} aria-label={t('Load again')} title={t('Load again')}>
        <RefreshCw size={16} aria-hidden="true" class={busy ? 'rp-spin' : ''} />
      </button>
    {/if}
  </div>

  {#if items && busy && step}
    <!-- Noah 29.12.2026 («Jetzt prüfen»): a tour with a list already asks again when opened; the counter shows here too -->
    <p class="rp-quiet" role="status" data-rp-step>{t('Searching along the route … part {i} of {n}', { i: num(step[0]), n: num(step[1]) })}</p>
  {/if}
  {#if !items}
    <p class="rp-quiet">{waterOff ? t('Searches OpenStreetMap for bike shops and pumps up to {m} m beside your route. Afterwards the list is there offline too.', { m: AROUND_M }) : t('Searches OpenStreetMap for drinking fountains, shops, petrol stations, places to eat, bike shops and pumps up to {m} m beside your route. Afterwards the list is there offline too.', { m: AROUND_M })}</p>
    {#if cache && !fits}<p class="rp-quiet">{t('The route has changed since the last search.')}</p>{/if}
    <button class="rp-go" type="button" onclick={() => search(!!cache)} disabled={busy}>
      {busy ? (step ? t('Searching along the route … part {i} of {n}', { i: num(step[0]), n: num(step[1]) }) : t('Searching along the route …')) : waterOff ? t('Search fountains and workshops') : t('Search supplies along the route')}
    </button>
    {#if failed}
      <p class="rp-warn" role="alert">
        {!online ? t('Offline. The search needs the internet once; afterwards the list stays on this device.') : waitUntil ? t('The map services asked to wait until {when}, because they were asked too often. Try again after that.', { when: whenTime(waitUntil) }) : t('The map service did not answer right now. It is often busy; try again in a minute.')}
      </p>
    {/if}
  {:else}
    <p class="rp-count num" aria-live="polite">
      {items.length ? tn(items.length, '{n} place within {m} m of the route', '{n} places within {m} m of the route', { m: AROUND_M }) : cache.partial ? t('Nothing found so far within {m} m of the route.', { m: AROUND_M }) : t('Nothing found within {m} m of the route.', { m: AROUND_M })}
      {#if cache.cut}<span> · {t('the first {n} shown', { n: waterOff ? MAX_POIS : MAX_ALL })}</span>{/if}
    </p>
    {#if rest && items.length}
      <p class="rp-quiet rp-tight" data-rp-rest>{t('{days}: shops are often shut ({shops}). Buy before, and carry more food and water.', { days: rest.days.map(restDay).join(', '), shops: t(rest.shops ?? 'Mostly closed') })}</p>
    {/if}
    {#if gap}
      <p class={gap.state === 'ok' ? 'rp-quiet' : gap.state === 'tight' ? 'rp-quiet rp-tight' : 'rp-quiet rp-short'} data-rp-gap={gap.state}>
        {t('Longest stretch without water, shop or petrol station: km {a} to {b} ({d} km, about {h} riding).', { a: kmOf(gap.fromKm), b: kmOf(gap.toKm), d: kmOf(gap.km), h: hoursText(Math.max(5, Math.round((gap.hours * 60) / 5) * 5)) })}
        {gap.state === 'short' ? t('You need about {need} of water, your bottles hold only {have}. Fill up before it or carry more.', { need: litres(gap.needL), have: litres(gap.haveL) }) : gap.state === 'tight' ? t('You need about {need} of water, your bottles just hold {have}.', { need: litres(gap.needL), have: litres(gap.haveL) }) : t('You need about {need} of water, your bottles hold {have}.', { need: litres(gap.needL), have: litres(gap.haveL) })}
      </p>
      {#if gaps.length > 1}<p class="rp-quiet" data-rp-gaps>{t('Other stretches of 15 km or more without them: {list}.', { list: gaps.slice(1, 5).sort((x, y) => x.fromKm - y.fromKm).map((g) => t('km {a} to {b}', { a: kmOf(g.fromKm), b: kmOf(g.toKm) })).join(', ') })}</p>{/if}
    {/if}
    {#if items.length}
      <ChipChoice multiple options={options} bind:value={kinds} aria-label={t('Kinds of places|poi')} />
      {#if night}<ChipChoice multiple options={[{ value: 'night24', label: `${t('Open 24 h|poi')} ${num(n24)}` }]} bind:value={only24} aria-label={t('Open at night|poi')} data-rp-night />{/if}
      {#if !shown.length}
        <p class="rp-quiet">{t('Choose at least one kind above.')}</p>
      {:else}
        <ul class="rp-list">
          {#each visible as p (p.id)}
            {@const Icon = iconOf(p)}
            {@const arr = arrival(p)}
            <li class:rp-starred={!waterOff} onpointerenter={(e) => e.pointerType === 'mouse' && onpick?.(p, 'hover')}>
              {#if onpick}<button type="button" class="rp-ic rp-jump {p.kind}" onclick={() => onpick(p, 'tap')} aria-label={t('Show km {km} on the map and in the profile', { km: kmOf(p.km) })} data-rp-jump={p.id}><Icon size={16} aria-hidden="true" /></button>{/if}
              <!-- a place from the road book has no page on openstreetmap.org: it is no link (Noah «a) ja» 31.12.2026) -->
              <svelte:element this={p.rb === 'place' ? 'div' : 'a'} class="rp-row" href={p.rb === 'place' ? undefined : osmUrl(p.id)} target={p.rb === 'place' ? undefined : '_blank'} rel={p.rb === 'place' ? undefined : 'noopener noreferrer'} data-kind={p.kind} data-rp-rb={p.rb ?? undefined}>
                {#if !onpick}<span class="rp-ic {p.kind}" aria-hidden="true"><Icon size={16} /></span>{/if}
                <span class="rp-txt">
                  <span class="rp-main"><b class="num">km {kmOf(p.km)}</b>{' · '}{kindName(p)}{#if p.name}{' · '}<span class="rp-name">{p.name}</span>{/if}</span>
                  {#if p.off >= 50 || p.open || p.rb}
                    <span class="rp-meta">{[p.off >= 50 ? t('{m} m beside the route', { m: num(Math.round(p.off / 10) * 10) }) : '', p.open, p.rb === 'place' ? t('From the road book|poi') : p.rb === 'hours' ? t('Hours from the road book|poi') : ''].filter(Boolean).join(' · ')}</span>
                  {/if}
                  {#if arr}<span class="rp-meta rp-arr" class:rp-shut={arr.state === 'closed'} data-rp-arrive={arr.state}>{arrivalText(arr)}</span>{/if}
                </span>
                {#if p.rb !== 'place'}<ExternalLink size={14} aria-hidden="true" class="rp-ext" />{/if}
              </svelte:element>
              {#if !waterOff}<StarButton place={starPlace(p)} value={starVal} tall />{/if}
            </li>
          {/each}
        </ul>
        <GpxStops route={trip.route} points={[...shown, ...items.filter((p) => !shown.includes(p) && tierOf(p) === 'must')].map((p) => ({ ...p, kind: gpxKind(p), star: tierOf(p), note: [`km ${kmOf(p.km)}`, p.open].filter(Boolean).join(' · ') }))} name={trip.title} chips={false} />
        {#if shown.length > FIRST}
          <button class="rp-more" type="button" onclick={() => (all = !all)} aria-expanded={all}>
            {all ? t('Show fewer') : t('Show all {n}', { n: num(shown.length) })}
          </button>
        {/if}
      {/if}
    {/if}
    {#if cache.partial && !failed}
      <p class="rp-warn" role="status" data-rp-partial>{missingKm ? t('The map service did not answer for {miss} of {total} km of the route: places may be missing there. The app asks again the next time you open the tour.', { miss: num(missingKm), total: num(Math.round(trip?.route?.km ?? 0)) }) : t('The map service did not answer for part of the route: places may be missing there.')} <button type="button" class="btn btn-link sm" onclick={() => search(true, true)} disabled={busy}>{t('Search again')}</button></p>
    {/if}
    {#if failed}
      <p class="rp-warn" role="alert">{online ? t('Could not refresh; the list is from {when}.', { when: when(cache.fetchedAt) }) : t('Offline: the list is from {when}.', { when: when(cache.fetchedAt) })}</p>
    {/if}
    <p class="rp-src">{t('Data: OpenStreetMap, as of {when}. Opening hours and water can change; check on the spot.', { when: when(cache.fetchedAt) })}</p>
  {/if}
</div>

<style>
  .rp {
    display: grid;
    gap: var(--sp-2);
    min-width: 0;
    padding-top: var(--sp-3);
    border-top: 1px solid var(--line);
  }
  .rp-head {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    min-height: var(--tap);
  }
  .rp-title {
    flex: 1;
    margin: 0;
    font: 600 var(--fs-small) / 1.3 var(--font-body);
  }
  .rp-re {
    min-width: 44px;
    min-height: var(--tap);
    border: 0;
    background: none;
    color: var(--ink-2);
    border-radius: var(--r-ctl);
    cursor: pointer;
  }
  .rp-re:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .rp-re:focus-visible,
  .rp-go:focus-visible,
  .rp-more:focus-visible,
  .rp-row:focus-visible {
    outline: var(--focus-ring);
    outline-offset: 2px;
  }
  .rp-re :global(.rp-spin) {
    animation: rp-spin 1s linear infinite;
  }
  @keyframes rp-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .rp-re :global(.rp-spin) {
      animation: none;
    }
  }
  .rp-go,
  .rp-more {
    justify-self: start;
    min-height: var(--tap);
    max-width: 100%;
    padding: 0 var(--sp-4);
    border: 1px solid var(--line-strong);
    border-radius: var(--r-ctl);
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) / 1.25 var(--font-body);
    cursor: pointer;
    overflow-wrap: break-word;
  }
  .rp-go:disabled {
    opacity: 0.6;
    cursor: default;
  }
  .rp-more {
    border-style: dashed;
  }
  .rp-quiet,
  .rp-count {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .rp-tight {
    color: var(--warn);
  }
  .rp-short {
    color: var(--bad);
  }
  .rp-warn {
    margin: 0;
    color: var(--bad);
    font-size: var(--fs-small);
  }
  .rp-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
  }
  .rp-list li + li {
    border-top: 1px solid var(--line);
  }
  .rp-list li:has(.rp-jump),
  .rp-list li.rp-starred {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
  }
  .rp-list li:has(.rp-jump) .rp-row,
  .rp-list li.rp-starred .rp-row {
    flex: 1;
    min-width: 0;
  }
  .rp-ic.rp-jump {
    width: var(--tap);
    height: var(--tap);
    border: 0;
    cursor: pointer;
  }
  .rp-jump:hover {
    outline: 2px solid var(--line-strong);
  }
  .rp-row {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    min-height: var(--tap);
    padding: var(--sp-1) 0;
    color: var(--ink);
    text-decoration: none;
    font-size: var(--fs-small);
  }
  .rp-ic {
    display: inline-grid;
    place-items: center;
    flex: none;
    width: 28px;
    height: 28px;
    border-radius: var(--radius);
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .rp-ic.water {
    background: var(--info-soft);
  }
  .rp-ic.shop {
    background: var(--ok-soft);
  }
  .rp-ic.store,
  .rp-ic.food {
    background: var(--warn-soft, var(--paper-2));
  }
  .rp-txt {
    display: grid;
    flex: 1;
    min-width: 0;
  }
  .rp-main,
  .rp-meta {
    overflow-wrap: break-word;
  }
  .rp-name {
    color: var(--ink-2);
  }
  .rp-meta {
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
  .rp-shut {
    color: var(--bad);
  }
  .rp-row :global(.rp-ext) {
    flex: none;
    color: var(--ink-3);
  }
  .rp-src {
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
</style>
