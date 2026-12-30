<script>
  /**
   * «Brunnen und Velo-Werkstätten an der Strecke» (Noah 19.10.2026, built without mockups): inside the
   * route card on the pack page. Nothing loads by itself: a tap on «Search fountains and workshops»
   * asks OpenStreetMap (Overpass, free, no key) once; the answer stays on the device and is there
   * offline. Chips filter by kind; each row «km 23 · Brunnen · name» opens the place on
   * openstreetmap.org. Names from OSM are shown as they are (never through t()).
   *
   * Props: trip (with route.line), fetcher (for tests), waterOff (the tour page asks the water in «Water and rest stops» itself: only the workshops and pumps here).
   */
  import { untrack } from 'svelte';
  import { db } from '../db.js';
  import GpxStops from './GpxStops.svelte';
  import { loadPois, readPois, fitsRoute, countKinds, osmUrl, AROUND_M, MAX_POIS, GROUND_V } from './pois.js';
  import { dryStretch } from '../map/profilkarte.js';
  import ChipChoice from '../ui/ChipChoice.svelte';
  import { t, tn, num, locale } from '../i18n.svelte.js';
  import { Droplet, Wrench, MapPin, RefreshCw, ExternalLink } from '@lucide/svelte';

  // onitems(items | null): the places found for this route (the profile and the map above show them); onpick(place, how): a row
  // under the mouse ('hover') or its sign tapped ('tap') shows the place in the profile and on the map (Noah 20.12.2026
  // «Höhenprofil und Karte gemeinsam bewegen», Schritt 2)
  // onground(letters | null): the ground along the route, asked in the same pieces (Noah 29.12.2026 «3a»; the strip under the profile)
  let { trip, fetcher = undefined, onitems = null, onpick = null, onground = null, waterOff = false } = $props();

  const FIRST = 20;
  const REASK_MS = 10 * 60 * 1000;
  let cache = $state(null);
  let busy = $state(false);
  let failed = $state(false);
  let waitUntil = $state(null);
  let step = $state(null); // [piece, pieces] while a long tour is asked
  let all = $state(false);
  let kinds = $state(waterOff ? ['shop', 'repair'] : ['water', 'shop', 'repair']);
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
      const old = !(c?.gv >= GROUND_V) && (typeof navigator === 'undefined' || navigator.onLine !== false);
      if ((c?.partial || old) && fitsRoute(c, trip) && Date.now() - Date.parse(c.fetchedAt) > REASK_MS) untrack(() => search());
    });
  });

  const fits = $derived(fitsRoute(cache, trip));
  const items = $derived(fits ? (waterOff ? cache.items.filter((p) => p.kind !== 'water') : cache.items) : null);
  $effect(() => {
    const list = items;
    untrack(() => onitems?.(list));
  });
  $effect(() => {
    const g = fits ? (cache.ground ?? null) : null;
    untrack(() => onground?.(g));
  });
  const count = $derived(countKinds(items));
  // Noah 29.12.2026 «2a»: the longest stretch without a known fountain (the same place as the band in the profile)
  const dry = $derived(items?.length ? dryStretch(items, Number(trip?.route?.km) || 0) : null);
  // Noah 21.12.2026 (live test, La Gloria): 18 of 19 pieces without an answer read «Nichts gefunden» and «ein Teil»; say how many km
  const missingKm = $derived(cache?.partial && cache?.pieces ? Math.max(1, Math.round(((trip?.route?.km ?? 0) * cache.partial) / cache.pieces)) : 0);
  const shown = $derived((items ?? []).filter((p) => kinds.includes(p.kind)));
  const visible = $derived(all ? shown : shown.slice(0, FIRST));
  const options = $derived([
    ...(waterOff ? [] : [{ value: 'water', label: `${t('Water|poi')} ${num(count.water)}` }]),
    { value: 'shop', label: `${t('Workshop|poi')} ${num(count.shop)}` },
    { value: 'repair', label: `${t('Pump|poi')} ${num(count.repair)}` },
  ]);
  const KIND = { water: () => t('Fountain|poi'), shop: () => t('Bike shop|poi'), repair: () => t('Pump or repair stand|poi') };
  const ICON = { water: Droplet, shop: Wrench, repair: MapPin };
  const when = (iso) => new Date(iso).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });
  const whenTime = (iso) => new Date(iso).toLocaleString(locale(), { weekday: 'short', hour: '2-digit', minute: '2-digit' });
  const kmOf = (km) => num(km < 10 ? Math.round(km * 10) / 10 : Math.round(km));

  async function search(force = false) {
    if (busy || !trip?.id) return;
    online = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
    busy = true;
    failed = false;
    try {
      step = null;
      const r = await loadPois(db, $state.snapshot(trip), { ...(fetcher ? { fetcher } : {}), force, onprogress: (i, n) => (step = [i, n]) });
      failed = !!r?.error;
      waitUntil = r?.waitUntil ?? null;
      if (r?.items) cache = { hash: r.hash, fetchedAt: r.fetchedAt, gv: r.gv, items: r.items, cut: r.cut, partial: r.partial, pieces: r.pieces, ground: r.ground };
    } finally {
      busy = false;
      step = null;
    }
  }
</script>

<div class="rp" aria-labelledby={hid} role="region" data-route-pois>
  <div class="rp-head">
    <h3 id={hid} class="rp-title">{waterOff ? t('Bike workshops and pumps on the way') : t('Water and bike workshops on the way')}</h3>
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
    <p class="rp-quiet">{waterOff ? t('Searches OpenStreetMap for bike shops and pumps up to {m} m beside your route. Afterwards the list is there offline too.', { m: AROUND_M }) : t('Searches OpenStreetMap for drinking fountains, bike shops and pumps up to {m} m beside your route. Afterwards the list is there offline too.', { m: AROUND_M })}</p>
    {#if cache && !fits}<p class="rp-quiet">{t('The route has changed since the last search.')}</p>{/if}
    <button class="rp-go" type="button" onclick={() => search(!!cache)} disabled={busy}>
      {busy ? (step ? t('Searching along the route … part {i} of {n}', { i: num(step[0]), n: num(step[1]) }) : t('Searching along the route …')) : t('Search fountains and workshops')}
    </button>
    {#if failed}
      <p class="rp-warn" role="alert">
        {!online ? t('Offline. The search needs the internet once; afterwards the list stays on this device.') : waitUntil ? t('The map services asked to wait until {when}, because they were asked too often. Try again after that.', { when: whenTime(waitUntil) }) : t('The map service did not answer right now. It is often busy; try again in a minute.')}
      </p>
    {/if}
  {:else}
    <p class="rp-count num" aria-live="polite">
      {items.length ? tn(items.length, '{n} place within {m} m of the route', '{n} places within {m} m of the route', { m: AROUND_M }) : cache.partial ? t('Nothing found so far within {m} m of the route.', { m: AROUND_M }) : t('Nothing found within {m} m of the route.', { m: AROUND_M })}
      {#if cache.cut}<span> · {t('the first {n} shown', { n: MAX_POIS })}</span>{/if}
    </p>
    {#if dry}<p class="rp-quiet" data-rp-dry>{t('Longest stretch without a known fountain: km {a} to {b} ({d} km).', { a: kmOf(dry.fromKm), b: kmOf(dry.toKm), d: kmOf(dry.km) })}</p>{/if}
    {#if items.length}
      <ChipChoice multiple options={options} bind:value={kinds} aria-label={t('Kinds of places|poi')} />
      {#if !shown.length}
        <p class="rp-quiet">{t('Choose at least one kind above.')}</p>
      {:else}
        <ul class="rp-list">
          {#each visible as p (p.id)}
            {@const Icon = ICON[p.kind]}
            <li onpointerenter={(e) => e.pointerType === 'mouse' && onpick?.(p, 'hover')}>
              {#if onpick}<button type="button" class="rp-ic rp-jump {p.kind}" onclick={() => onpick(p, 'tap')} aria-label={t('Show km {km} on the map and in the profile', { km: kmOf(p.km) })} data-rp-jump={p.id}><Icon size={16} aria-hidden="true" /></button>{/if}
              <a class="rp-row" href={osmUrl(p.id)} target="_blank" rel="noopener noreferrer" data-kind={p.kind}>
                {#if !onpick}<span class="rp-ic {p.kind}" aria-hidden="true"><Icon size={16} /></span>{/if}
                <span class="rp-txt">
                  <span class="rp-main"><b class="num">km {kmOf(p.km)}</b>{' · '}{KIND[p.kind]()}{#if p.name}{' · '}<span class="rp-name">{p.name}</span>{/if}</span>
                  {#if p.off >= 50 || p.open}
                    <span class="rp-meta">{[p.off >= 50 ? t('{m} m beside the route', { m: num(Math.round(p.off / 10) * 10) }) : '', p.open].filter(Boolean).join(' · ')}</span>
                  {/if}
                </span>
                <ExternalLink size={14} aria-hidden="true" class="rp-ext" />
              </a>
            </li>
          {/each}
        </ul>
        <GpxStops route={trip.route} points={shown.map((p) => ({ ...p, note: [`km ${kmOf(p.km)}`, p.open].filter(Boolean).join(' · ') }))} name={trip.title} chips={false} />
        {#if shown.length > FIRST}
          <button class="rp-more" type="button" onclick={() => (all = !all)} aria-expanded={all}>
            {all ? t('Show fewer') : t('Show all {n}', { n: num(shown.length) })}
          </button>
        {/if}
      {/if}
    {/if}
    {#if cache.partial && !failed}
      <p class="rp-warn" role="status" data-rp-partial>{missingKm ? t('The map service did not answer for {miss} of {total} km of the route: places may be missing there. The app asks again the next time you open the tour.', { miss: num(missingKm), total: num(Math.round(trip?.route?.km ?? 0)) }) : t('The map service did not answer for part of the route: places may be missing there.')} <button type="button" class="btn btn-link sm" onclick={() => search(true)} disabled={busy}>{t('Search again')}</button></p>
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
  .rp-list li:has(.rp-jump) {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
  }
  .rp-list li:has(.rp-jump) .rp-row {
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
