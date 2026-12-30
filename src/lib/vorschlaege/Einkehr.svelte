<script>
  /**
   * «Einkehr unterwegs» of the tour page (Noah 06.12.2026 «mein neues lieblingsfeature»): the places for a bite along the tour, with the SAC huts of
   * Neuland, when you get there at your own pace, the long stretches without a stop, and a short variant that turns round at a stop.
   * Free: the huts are in the app, the rest comes from OpenStreetMap once per tour (einkehr.js) and stays on this device.
   */
  import { Star, Utensils, Coffee, House, ShoppingBasket, Droplet, MapPin, Phone, Check, Clock, CalendarPlus, ExternalLink, Download, Info, TriangleAlert, RotateCw, Route, ThumbsUp, ThumbsDown } from '@lucide/svelte';
  import { untrack } from 'svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import MeineLine from '../orte/MeineLine.svelte';
  import { MINE_KEY, meineOf } from '../orte/meine.js';
  import StarButton from '../orte/StarButton.svelte';
  import { starsQuery } from '../orte/starstore.js';
  import { starsOf, TIER_MARK } from '../orte/sterne.js';
  import { t, tn, num, locale } from '../i18n.svelte.js';
  import { gpxString, saveGpx } from '../gpxout.js';
  import EdgeKurs from '../route/EdgeKurs.svelte';
  import { osmUrl } from '../route/pois.js';
  import { loadFood, loadFar, farOnly, detourMin, FAR_M, hutsNear, mergeStops, gapsOf, gapsByDay, dayRanges, dayOfKm, reachInDay, variantsOf, variantTour, starPlace, closedStars, reachHours, winterMonth, spreadPick, clustersOf, fitOf, stripOf, gapRowsOf, inHoles, KINDS, BITE, SIT } from './einkehr.js';
  import { openAt, zurichMs, localParts } from './oeffnung.js';

  /** tour: the open tour; pace: paceOf; month: 1–12; hoursText(h): «3 h 40»; startMs: the start the page suggests (best weather), or null; startAt, changed: bound, the start moment and whether the person changed it; stops: bound, the places of the tour (for the map) */
  let { tour, pace = null, month, hoursText, startMs = null, startAt: startOut = $bindable(null), changed: changedOut = $bindable(false), stops = $bindable([]), onplan = null, planned = () => null } = $props();

  const SHOW = 6;
  let huts = $state.raw([]);
  let food = $state.raw(null); // { items, fetchedAt, stale?, error? } | null while it loads
  let all = $state(false);
  let openDays = $state([]); // several days: the days that show all their places
  let far = $state.raw(null); // «Further places»: { items, fetchedAt, error? } once asked, null before
  let farBusy = $state(false);
  let farDays = $state([]); // the days whose further places are shown
  let kindPick = $state('all'); // 'all' (to eat: restaurants, cafés, huts, shops) | one of KINDS
  let onlyOpen = $state(false); // hide the places that are closed when you get there
  let tick = $state(0);
  // «Meine Einkehr-Orte» (Noah «2.2»): the places you gave a thumb or a note, wherever they come up again
  const mineQ = liveQuery(async () => (await db.settings.get(MINE_KEY))?.value ?? null);
  const rated = $derived(meineOf($mineQ));
  // «Stern am Ort» (Noah «Stern 1-5» 13.12.2026): the star of the shared list (orte/sterne.js); the places that are starred are ticked beforehand in the plan window and in the GPX
  const starsQ = starsQuery();
  const starMap = $derived(starsOf($starsQ));
  const isStar = (s) => Boolean(starMap[String(s.id)]);

  // the places depend on the tour itself (id, length, line), not on the object: a page that rebuilds the tour object (an own route gets its ground later) must not ask again
  const askKey = $derived(`${tour?.id}|${tour?.km}|${tour?.line?.length}`);
  $effect(() => {
    askKey;
    const cur = untrack(() => tour);
    const force = tick > 0;
    let gone = false;
    huts = [];
    food = null;
    far = null;
    farDays = [];
    openDays = [];
    import('../neuland/data/huts.js').then((m) => !gone && (huts = hutsNear(cur.line, m.default, cur.km))).catch(() => {});
    loadFood(db, cur, { force }).then((r) => !gone && (food = r)).catch(() => !gone && (food = { items: null, error: 'failed' }));
    return () => (gone = true);
  });

  // «Open when you get there»: the day and the time of the start (what the page suggests, changeable); the arrival at a stop = start + the riding time there
  const addDays = (date, n) => new Date(Date.parse(`${date}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
  const nowAt = localParts(Date.now());
  const sug = $derived(localParts(startMs ?? zurichMs(addDays(nowAt.date, 1), 9, 0)));
  let pick = $state(null); // { date, time } once you changed it
  const startDate = $derived(pick?.date ?? sug.date);
  const startTime = $derived(pick?.time ?? `${String(Math.floor(sug.min / 60)).padStart(2, '0')}:${String(sug.min % 60).padStart(2, '0')}`);
  const startAt = $derived(zurichMs(startDate, Number(startTime.slice(0, 2)) || 9, Number(startTime.slice(3, 5)) || 0));
  $effect(() => {
    startOut = startAt;
    changedOut = pick !== null; // the person chose a day or a time: «Plan the tour» takes it over
  });
  const dayChips = $derived(Array.from({ length: 7 }, (_, i) => addDays(nowAt.date, i)));
  const dayName = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'numeric' });
  const raw = $derived(mergeStops(food?.items ?? [], huts));
  // a tour of several days: every day starts again at the same time, so a stop of day 2 is reached the day after, after the riding hours of that day
  const ranges = $derived(dayRanges(tour));
  const multi = $derived(ranges.length > 1);
  const withTimes = (s) => {
    const day = multi ? dayOfKm(tour, s.km) : 1;
    const ride = multi ? reachInDay(tour, s.km, pace) : reachHours(tour, s.km, pace);
    const arrive = startAt + (multi ? (day - 1) * 864e5 : 0) + ride * 36e5;
    const out = { ...s, day, arrive, ...(s.open ? openAt(s.open, arrive) : { state: 'unknown', today: '' }) };
    return { ...out, fit: fitOf(out, localParts(arrive).min, ride) }; // «Good for lunch», «Good for a coffee» (Noah «2a» 20.12.2026)
  };
  const list = $derived(raw.map(withTimes));
  // «Further places»: beside the way (up to FAR_M), shown apart, never part of the gaps and the GPX
  const farList = $derived(far?.items ? farOnly(far.items, raw).map(withTimes) : []);
  const eat = $derived(list.filter((s) => BITE.includes(s.kind))); // a fountain is no stop for a bite
  const usable = $derived(eat.filter((s) => s.state !== 'closed')); // a stop that is closed when you come is no stop for the gaps and the short variant
  const nOpen = $derived(eat.filter((s) => s.state === 'open').length);
  const nClosed = $derived(eat.filter((s) => s.state === 'closed').length);
  const count = $derived(Object.fromEntries(KINDS.map((k) => [k, list.filter((s) => s.kind === k).length])));
  const nMine = $derived(eat.filter((s) => rated[String(s.id)]).length);
  const nStar = $derived(list.filter(isStar).length);
  const starIds = $derived(Object.keys(starMap));
  const starWarn = $derived(closedStars(list, isStar));
  const chips = $derived(['all', ...KINDS.filter((k) => count[k] > 0 && (KINDS.filter((j) => count[j] > 0).length > 1 || k === 'fountain')), ...(nMine ? ['mine'] : []), ...(nStar ? ['star'] : [])]);
  const picked = $derived(chips.includes(kindPick) ? kindPick : 'all');
  const visible = $derived(list.filter((s) => (picked === 'all' ? BITE.includes(s.kind) : picked === 'mine' ? BITE.includes(s.kind) && rated[String(s.id)] : picked === 'star' ? isStar(s) : s.kind === picked) && !(onlyOpen && s.state === 'closed')));
  $effect(() => {
    stops = list;
  });
  // closed, the list shows SHOW places spread over the whole tour (Noah 20.12.2026: not only the places of the start); «Show all» gives every place by km.
  // A village (several places close together, Noah «1a» 20.12.2026) is one row that opens to its places, and takes one turn of the spread.
  const opts = { isStar, liked: (s) => rated[String(s.id)]?.thumb === 'up', fits: (s) => !!s.fit };
  const unitsOf = (items, from, to, spreadOn) => {
    const units = clustersOf(items);
    if (!spreadOn || units.length <= SHOW) return units;
    const rep = new Map(units.map((u) => [u, u.places.length > 1 ? spreadPick(u.places, 1, u.from, u.to, opts)[0] : u.places[0]]));
    const keep = new Set(spreadPick([...rep.values()], SHOW, from, to, opts));
    return units.filter((u) => keep.has(rep.get(u)));
  };
  // the strip (Noah «3a»): a dot for every place along the tour; a tap on a part shows only the places there
  let sect = $state(null);
  const strip = $derived(stripOf(visible, 0, tour.km));
  const part = $derived(sect != null ? (strip[sect] ?? null) : null);
  const flat = $derived(!multi || !!part); // a part of a tour of several days is one list
  const flatItems = $derived(part ? part.places : visible);
  const shownUnits = $derived(unitsOf(flatItems, part?.a ?? 0, part?.b ?? tour.km, !all && !part));
  const allUnits = $derived(clustersOf(flatItems));
  // the warning before a long stretch without an open place (Noah «5a»), in the list where it begins; only for the places to eat
  // a piece of the tour the servers did not answer for (20.12.2026): no warning «nothing open» there, a line says it is not loaded yet
  const holes = $derived(Array.isArray(food?.holes) ? food.holes : []);
  const warnsOf = (from, to) => (picked === 'all' ? gapRowsOf(usable, from, to).filter((g) => !inHoles(g, holes) && (!part || (g.toKm > part.a && g.fromKm < part.b))) : []);
  const rowsOf = (units, warns) => [...units.map((u) => ({ key: u.key, at: u.km, u })), ...warns.map((g) => ({ key: `gap-${g.fromKm}`, at: g.fromKm + 0.001, g }))].sort((a, b) => a.at - b.at);
  const flatRows = $derived(rowsOf(shownUnits, warnsOf(0, tour.km)));
  // several days: the stops stand under their day (SHOW of every day, spread, until «Show all»)
  const groups = $derived(multi ? ranges.map((r) => { const own = visible.filter((s) => s.day === r.day); const open = openDays.includes(r.day); const units = unitsOf(own, r.from, r.to, !open); return { ...r, count: own.length, nOpen: own.filter((x) => x.state === 'open').length, open, more: clustersOf(own).length > SHOW, rows: rowsOf(units, warnsOf(r.from, r.to)), farItems: farList.filter((s) => s.day === r.day && (picked === 'all' ? BITE.includes(s.kind) : s.kind === picked) && !(onlyOpen && s.state === 'closed')) }; }) : []);
  const farVisible = $derived(farList.filter((s) => (picked === 'all' ? BITE.includes(s.kind) : s.kind === picked) && !(onlyOpen && s.state === 'closed')));
  const toggleDay = (d) => (openDays = openDays.includes(d) ? openDays.filter((x) => x !== d) : [...openDays, d]);
  const askFar = (day, force = false) => {
    if (!farDays.includes(day)) farDays = [...farDays, day];
    if (far && !force) return;
    farBusy = true;
    loadFar(db, tour, { force }).then((r) => (far = r)).catch(() => (far = { items: null, error: 'failed' })).finally(() => (farBusy = false));
  };
  const gaps = $derived((multi ? gapsByDay(tour, usable) : gapsOf(usable, tour.km)).filter((g) => !inHoles(g, holes)));
  const longest = $derived(gaps[0] ?? null);
  const variants = $derived(variantsOf(tour, usable.filter((s) => SIT.includes(s.kind)), pace, { starIds }));
  const short = $derived(variants.find((v) => v.key === 'short') ?? null);
  const loading = $derived(food === null);
  const ICON = { hut: House, restaurant: Utensils, cafe: Coffee, shop: ShoppingBasket, fountain: Droplet };
  const KIND = { hut: 'Mountain hut|poi', restaurant: 'Restaurant', cafe: 'Café|poi', shop: 'Shop or bakery|ek', fountain: 'Fountain|ek' };
  const CHIP = { all: 'To eat|ek', restaurant: 'Restaurants|ek', cafe: 'Cafés|ek', hut: 'Huts|ek', shop: 'Shops and bakeries|ek', fountain: 'Fountains|ek', mine: 'Your places|ek', star: 'With a star|ek' };

  const stopsOf = (km) => list.filter((s) => s.km <= km).map((s) => ({ lat: s.lat, lon: s.lon, name: `${isStar(s) ? `${TIER_MARK[starMap[String(s.id)].tier] ?? '!'} ` : ''}${s.name || t(KIND[s.kind])}`, kind: s.kind === 'fountain' ? 'water' : s.kind === 'shop' ? 'shop' : 'food', note: s.open || '' }));
  const withEle = (line, ele) => line.map((p, i) => [p[0], p[1], ele?.length ? ele[Math.min(ele.length - 1, Math.round((i / Math.max(1, line.length - 1)) * (ele.length - 1)))] : undefined]);
  const saveFull = () => saveGpx(gpxString({ name: tour.title, line: withEle(tour.line, tour.ele), stops: stopsOf(tour.km) }), tour.title);
  const saveShort = () => saveGpx(gpxString({ name: `${tour.title} · ${short.stop.name}`, line: withEle(short.line, short.ele), stops: stopsOf(short.stop.km) }), `${tour.title} ${short.stop.name}`);
  // Noah 29.12.2026 (Impeccable): «Good for a coffee» once, on the first place in the coffee window, not on every row
  const coffeeFirst = $derived(list.find((x) => x.fit === 'coffee')?.id);
  const timeText = (h) => (h < 1 ? t('{min} min', { min: Math.max(5, Math.round((h * 60) / 5) * 5) }) : hoursText(h)); // under an hour: «35 min», not «0 h 35»
  const clock = (ms) => new Date(ms).toLocaleTimeString(locale(), { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit' });
  const mapsUrl = (s) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name} ${s.lat},${s.lon}`)}`;
  const timeAt = (s) => timeText(multi ? reachInDay(tour, s.km, pace) : reachHours(tour, s.km, pace));
  const detour = (s) => (s.off >= 400 ? t('Detour about {min} min there and back', { min: detourMin(s.off) }) : '');
  // the quiet line of a place in pieces that never break inside («dort nach etwa 3 h 50» stays together)
  const metaParts = (s) => [t('km {a}', { a: num(s.km) }), s.off >= 50 ? t('{m} m beside the tour', { m: num(Math.round(s.off / 10) * 10) }) : t('right on the tour'), detour(s), s.alt ? `${num(s.alt)} m` : '', t('there after about {time}', { time: timeAt(s) })].filter(Boolean);
  const errText = $derived(food?.error === 'busy' ? t('The free map servers are busy right now.') : food?.error === 'net' ? t('No internet: only the huts of the app are shown.') : t('The places could not be loaded.'));
</script>

  {#snippet stopRow(s)}
    {@const Icon = ICON[s.kind]}
    {@const mine = rated[String(s.id)]}
    {@const parts = metaParts(s)}
    <li data-vs-ek-stop={s.id} class="srow">
      <!-- Noah 13.12.2026 «Lange Seiten einklappen»: a place is one quiet row (name, kind, km, hours state); links, hours of the day and the thumb come on a tap -->
      <details class="sd">
        <KlappZeile class="sdz">
          <span class="sl">
            <Icon size={16} aria-hidden="true" />
            <span class="body">
              <span class="nm"><b>{s.name || t(KIND[s.kind])}</b>{#if s.sac}<span class="tag">{t('SAC hut')}</span>{:else}<span class="tag soft">{t(KIND[s.kind])}</span>{/if}{#if s.fit === 'lunch' || (s.fit && s.id === coffeeFirst)}<span class="tag fit" data-vs-ek-fit={s.fit}>{s.fit === 'lunch' ? t('Good for lunch|ek') : t('Good for a coffee|ek')}</span>{/if}{#if mine?.thumb === 'up'}<ThumbsUp class="th" size={14} aria-label={t('You liked it here.|mine')} />{:else if mine?.thumb === 'down'}<ThumbsDown class="th" size={14} aria-label={t('You would not stop here again.|mine')} />{/if}</span>
              <span class="mt num">{#each parts as pc, i (i)}<span class="pc">{pc}{i < parts.length - 1 ? ' ·' : ''}</span>{' '}{/each}</span>
              {#if s.kind === 'fountain'}<span class="st" data-vs-ek-state="fountain"><Droplet size={14} aria-hidden="true" />{t('Drinking water: look for the sign at the fountain.')}</span>{:else if s.state === 'open'}<span class="st ok" data-vs-ek-state="open"><Check size={14} aria-hidden="true" />{t('Open when you get there (about {time})', { time: clock(s.arrive) })}</span>{:else if s.state === 'closed'}<span class="st bad" data-vs-ek-state="closed"><TriangleAlert size={14} aria-hidden="true" />{s.today ? t('Closed when you get there (about {time}). That day: {h}', { time: clock(s.arrive), h: s.today }) : t('Closed on this day (you get there about {time}).', { time: clock(s.arrive) })}</span>{:else}<span class="st" data-vs-ek-state="unknown"><Clock size={14} aria-hidden="true" />{t('Hours unknown|ek')}</span>{/if}
            </span>
          </span>
        </KlappZeile>
        <div class="sx">
          {#if s.state === 'unknown'}<p class="mt">{s.open ? t('Hours as entered: {h}. The app cannot read them: ask before you go.', { h: s.open }) : s.sac ? t('Hours not known: SAC huts are often staffed only in season. Ask before you go.') : t('Hours not known: ask before you go.')}</p>{/if}
          {#if s.state === 'open' && s.today}<p class="mt">{t('That day: {h}', { h: s.today })} · {t('Hours as entered in OpenStreetMap.')}</p>{/if}
          <p class="lk">
            {#if s.phone}<a href={`tel:${s.phone.replace(/[^+\d]/g, '')}`}><Phone size={14} aria-hidden="true" />{s.phone}</a>{/if}
            {#if s.kind !== 'fountain'}<a href={mapsUrl(s)} target="_blank" rel="noopener noreferrer" data-vs-ek-check>{t('Hours on Google Maps')}<ExternalLink size={14} aria-hidden="true" /></a>{/if}
            {#if s.src === 'osm'}<a href={osmUrl(s.id)} target="_blank" rel="noopener noreferrer"><MapPin size={14} aria-hidden="true" />{t('On the map')}<ExternalLink size={14} aria-hidden="true" /></a>{/if}
            {#if s.web && /^https?:\/\//i.test(s.web)}<a href={s.web} target="_blank" rel="noopener noreferrer">{t('Website')}<ExternalLink size={14} aria-hidden="true" /></a>{/if}
          </p>
          {#if s.kind !== 'fountain'}<MeineLine place={{ id: s.id, name: s.name, kind: s.kind }} />{/if}
        </div>
      </details>
      <StarButton place={starPlace(s)} value={$starsQ} />
    </li>
  {/snippet}

  {#snippet unitRow(row)}
    {#if row.g}
      {@const g = row.g}
      <li class="gaprow" data-vs-ek-gap={g.fromKm}>
        <TriangleAlert size={16} aria-hidden="true" />
        <span>{g.last ? t('From km {a} to km {b} ({km} km) no open place. Last chance: {name}.|ek', { a: num(g.fromKm), b: num(g.toKm), km: num(g.km), name: g.last.name || t(KIND[g.last.kind]) }) : t('From the start to km {b} ({km} km) no open place: take food with you.|ek', { b: num(g.toKm), km: num(g.km) })}</span>
      </li>
    {:else if row.u.places.length === 1}
      {@render stopRow(row.u.places[0])}
    {:else}
      {@const u = row.u}
      {@const nOpenU = u.places.filter((x) => x.state === 'open').length}
      {@const fitU = u.places.find((x) => x.fit === 'lunch') ?? u.places.find((x) => x.fit)}
      <li class="vrow" data-vs-ek-town={u.key}>
        <details class="sd">
          <KlappZeile class="sdz">
            <span class="sl">
              <MapPin size={16} aria-hidden="true" />
              <span class="body">
                <span class="nm"><b>{u.town || t('Places near km {a}|ek', { a: num(u.from) })}</b><span class="tag soft">{tn(u.places.length, '{n} place', '{n} places', {})}</span>{#if fitU && (fitU.fit === 'lunch' || u.places.some((x) => x.id === coffeeFirst))}<span class="tag fit">{fitU.fit === 'lunch' ? t('Good for lunch|ek') : t('Good for a coffee|ek')}</span>{/if}</span>
                <span class="mt num"><span class="pc">{u.to - u.from >= 0.1 ? t('km {a}–{b}', { a: num(u.from), b: num(u.to) }) : t('km {a}', { a: num(u.from) })} ·</span> <span class="pc">{t('there after about {time}', { time: timeAt(u.places[0]) })}</span></span>
                {#if nOpenU}<span class="st ok" data-vs-ek-state="open"><Check size={14} aria-hidden="true" />{t('{n} open|ek', { n: nOpenU })}</span>{/if}
              </span>
            </span>
          </KlappZeile>
          <ul class="stops inner" data-vs-ek-town-list>
            {#each u.places as s (s.id)}
              {@render stopRow(s)}
            {/each}
          </ul>
        </details>
      </li>
    {/if}
  {/snippet}

  {#snippet farBlock(day, items)}
    {#if farDays.includes(day)}
      {@const none = !!far && far.items !== null && !items.length}
      <div class="far" class:plain={none} data-vs-ek-far={day}>
        {#if !none}<h4 class="fh"><Route size={16} aria-hidden="true" />{t('Further away from the tour')}</h4>{/if}
        {#if !far}
          <p class="note" data-vs-ek-far-loading><Info size={14} aria-hidden="true" />{t('Looking for places beside the tour …')}</p>
        {:else if far.items === null}
          <p class="note warn" data-vs-ek-far-err><TriangleAlert size={14} aria-hidden="true" />{errText}</p>
          <button type="button" class="btn sm" onclick={() => askFar(day, true)} data-vs-ek-far-retry><RotateCw size={16} aria-hidden="true" />{t('Search again')}</button>
        {:else if items.length}
          <ul class="stops" data-vs-ek-far-list>
            {#each items as s (s.id)}
              {@render stopRow(s)}
            {/each}
          </ul>
        {:else}
          <p class="note" data-vs-ek-far-none><Info size={14} aria-hidden="true" />{t('No further place for a bite lies beside the tour (up to {km} km).', { km: num(FAR_M / 1000) })}</p>
        {/if}
      </div>
    {:else}
      <button type="button" class="btn sm" onclick={() => askFar(day)} data-vs-ek-far-btn={day} disabled={farBusy}><Route size={16} aria-hidden="true" />{t('Further places beside the tour (up to {km} km)', { km: num(FAR_M / 1000) })}</button>
    {/if}
  {/snippet}

<section class="ich-sec" aria-labelledby="vs-ek" data-vs-einkehr>
  <div class="ich-h"><div><h2 id="vs-ek">{t('A stop on the way')}</h2><p class="ich-hs">{t('Huts and restaurants along the tour, with the SAC huts of the app. Free: the places come from OpenStreetMap, the hours are only what is entered there.')}</p></div></div>
  <div class="card pad ek">
    {#if list.length}
      <p class="sum" data-vs-ek-sum><Utensils size={16} aria-hidden="true" /><b>{tn(eat.length, '{n} place for a stop', '{n} places for a stop')}</b>{#if nOpen || nClosed}<span data-vs-ek-open-sum>{t('{open} open, {closed} closed when you get there.', { open: nOpen, closed: nClosed })}</span>{/if}{#if longest}<span>{t('Longest stretch without an open stop: {km} km (km {a}–{b}).', { km: num(longest.km), a: num(longest.fromKm), b: num(longest.toKm) })}</span>{/if}</p>
      <details class="when" data-vs-ek-when>
        <KlappZeile><span class="wl">{t('Start|ek')}</span> <b class="num">{dayName(startDate)} {t('at|ek')} {startTime}</b> <small>{t('change|ek')}</small></KlappZeile>
        <div class="whenin">
          {#each dayChips as d (d)}<button type="button" class="chip" aria-pressed={startDate === d} data-vs-ek-day={d} onclick={() => (pick = { date: d, time: startTime })}>{dayName(d)}</button>{/each}
          <label class="wt"><span class="wl">{t('at|ek')}</span><input type="time" value={startTime} data-vs-ek-time onchange={(e) => e.currentTarget.value && (pick = { date: startDate, time: e.currentTarget.value })} /></label>
        </div>
      </details>
      {#if chips.length > 1 || nClosed}
        <div class="kinds" data-vs-ek-kinds>
          {#if chips.length > 1}
            <span class="wl">{t('Kind of place')}</span>
            {#each chips as k (k)}<button type="button" class="chip" aria-pressed={picked === k} data-vs-ek-kind={k} onclick={() => { kindPick = k; all = false; sect = null; }}>{t(CHIP[k])}{#if k !== 'all'}{' '}<span class="n">{k === 'mine' ? nMine : k === 'star' ? nStar : count[k]}</span>{/if}</button>{/each}
          {/if}
          {#if nClosed}<button type="button" class="chip" aria-pressed={onlyOpen} data-vs-ek-onlyopen onclick={() => (onlyOpen = !onlyOpen)}>{t('Only open when I get there')}</button>{/if}
        </div>
      {/if}
      {#if visible.length >= 3 && strip.length}
        <div class="strip" role="group" aria-label={t('Places along the tour|ek')} data-vs-ek-strip>
          {#each strip as p (p.i)}
            <button type="button" class="seg" class:empty={!p.places.length} aria-pressed={sect === p.i} aria-label={t('km {a}–{b}: {n} places|ek', { a: num(p.a), b: num(p.b), n: p.places.length })} data-vs-ek-seg={p.i} onclick={() => { sect = sect === p.i ? null : p.i; all = false; }}>
              <span class="ln" aria-hidden="true"></span>
              {#each p.places as s (s.id)}<i class="dot {s.state}" class:fit={!!s.fit} style:left="{Math.round(((s.km - p.a) / Math.max(0.1, p.b - p.a)) * 92 + 4)}%" aria-hidden="true"></i>{/each}
            </button>
          {/each}
        </div>
        <div class="skm num"><span>{t('km {a}', { a: 0 })}</span>{#if part}<button type="button" class="chip" aria-pressed="true" onclick={() => (sect = null)} data-vs-ek-seg-off>{t('km {a}–{b}', { a: num(part.a), b: num(part.b) })} · {t('Whole tour|ek')}</button>{/if}<span>{t('km {a}', { a: num(tour.km) })}</span></div>
      {/if}
      {#if starWarn.length}<p class="note warn" data-vs-ek-star-warn><Star size={14} aria-hidden="true" />{t('Your star is closed when you get there: {names}. Ask before you go or change the start.|ek', { names: starWarn.map((x) => x.name || t(KIND[x.kind])).join(', ') })}</p>{/if}
      {#if !flat}
        {#each groups as g (g.day)}
          <details class="day" open={g.day === 1} data-vs-ek-day-fold={g.day}>
            <KlappZeile><span class="dh" data-vs-ek-dayh={g.day}>{t('Day {n} · km {a}–{b}|ek', { n: g.day, a: num(g.from), b: num(g.to) })}</span><small class="num">{tn(g.count, '{n} place', '{n} places', {})}{#if g.nOpen}{' · '}{t('{n} open|ek', { n: g.nOpen })}{/if}</small></KlappZeile>
            {#if g.rows.length}
              <ul class="stops" data-vs-ek-list>
                {#each g.rows as row (row.key)}
                  {@render unitRow(row)}
                {/each}
              </ul>
            {:else}
              <p class="mt" data-vs-ek-dayempty>{t('No place for a stop is known on this day.')}</p>
            {/if}
            {#if g.more}<button type="button" class="btn sm more" onclick={() => toggleDay(g.day)} data-vs-ek-daymore={g.day}>{g.open ? t('Show fewer') : t('Show {n} more of day {d}', { n: g.count - SHOW, d: g.day })}</button>{/if}
            {@render farBlock(g.day, g.farItems)}
          </details>
        {/each}
        <p class="note" data-vs-ek-multinote><Info size={14} aria-hidden="true" />{t('On a tour of several days every day starts at the same time as the first.')}</p>
      {:else}
        <ul class="stops" data-vs-ek-list>
          {#each flatRows as row (row.key)}
            {@render unitRow(row)}
          {/each}
        </ul>
      {/if}
      {#if flat && !part && allUnits.length > SHOW}<button type="button" class="btn sm more" onclick={() => (all = !all)} data-vs-ek-more>{all ? t('Show fewer') : t('Show all {n}', { n: flatItems.length })}</button>{/if}
      {#if !multi && !visible.length}<p class="note" data-vs-ek-empty><Info size={14} aria-hidden="true" />{onlyOpen ? t('No place is open when you get there. Switch the filter off to see all.') : t('No place of this kind on the tour.')}</p>{/if}
      {#if !multi}{@render farBlock(1, farVisible)}{/if}
    {:else if !loading}
      <p class="sum" data-vs-ek-none><TriangleAlert size={16} aria-hidden="true" /><b>{food?.error ? errText : t('No place for a stop is known on this tour.')}</b><span>{t('Take food and water with you.')}</span></p>
      {@render farBlock(1, farVisible)}
    {:else}
      <p class="note" data-vs-ek-loading><Info size={14} aria-hidden="true" />{t('Looking for places along the tour …')}</p>
    {/if}
    {#if food?.error && list.length}<p class="note warn" data-vs-ek-err><TriangleAlert size={14} aria-hidden="true" />{errText} {food.stale ? t('Shown: what the app kept last time.') : ''}</p>{/if}
    {#if holes.length && !food?.error}<p class="note warn" data-vs-ek-holes><TriangleAlert size={14} aria-hidden="true" />{t('Not loaded yet (the map servers were busy): {parts}. The app asks again the next time you open the tour.|ek', { parts: holes.map(([a, b]) => t('km {a}–{b}', { a: num(a), b: num(b) })).join(', ') })}</p>{/if}
    {#if food?.error || holes.length}<button type="button" class="btn sm" onclick={() => (tick += 1)} data-vs-ek-retry><RotateCw size={16} aria-hidden="true" />{t('Search again')}</button>{/if}
    {#if winterMonth(month) && list.length}<p class="note" data-vs-ek-winter><Info size={14} aria-hidden="true" />{t('From November to April many huts and mountain restaurants are closed. Call before you go.')}</p>{/if}

    {#if variants.length > 1 && !multi}
      <h3 class="vh">{t('Two ways to ride it')}</h3>
      <div class="vars" data-vs-ek-variants>
        {#each variants as v (v.key)}
          <div class="var" data-vs-ek-variant={v.key}>
            <b>{v.key === 'short' ? t('Short, with a stop') : t('Long, the whole tour')}</b>
            <p class="num">{num(v.km)} km · +{num(v.up)} m · {hoursText(v.hours)}</p>
            <p class="mt">{v.key === 'short' ? t('To «{name}» and back the same way: you are at the start again, no train needed.', { name: v.stop.name }) : tour.kind === 'loop' ? t('The round trip as it is.') : t('The whole way, then home by train or car.')}</p>
            {#if v.stops}<p class="mt">{tn(v.stops, '{n} place for a stop on the way', '{n} places for a stop on the way')}</p>{/if}
            <div class="acts">
              {#if v.key === 'short' && onplan}<button type="button" class="btn sm hi" onclick={() => onplan(variantTour(tour, v))} data-vs-ek-plan><CalendarPlus size={16} aria-hidden="true" />{planned(variantTour(tour, v)) ? t('Open the trip') : t('Plan as a trip')}</button>{/if}
              <button type="button" class="btn sm" onclick={v.key === 'short' ? saveShort : saveFull} data-vs-ek-gpx={v.key}><Download size={16} aria-hidden="true" />{t('Save GPX with the stops')}</button>
            </div>
          </div>
        {/each}
      </div>
    {:else if list.length}
      <button type="button" class="btn sm" onclick={saveFull} data-vs-ek-gpx="long"><Download size={16} aria-hidden="true" />{t('Save GPX with the stops')}</button>
    {/if}
    <!-- «An den Edge schicken» für jede Tour (Noah «1 2 4 5» 16.12.2026): the whole tour as a FIT course, places and turns as course points -->
    <EdgeKurs fold line={tour.line} ele={tour.ele} km={tour.km} name={tour.title} stops={stopsOf(tour.km)} />
  </div>
</section>

<style>
  .ek { display: grid; gap: var(--sp-3); }
  .sum { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; margin: 0; }
  .sum :global(svg) { align-self: center; flex: none; }
  .sum span { color: var(--ink-2); font-size: var(--fs-small); }
  .kinds { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .kinds .n { color: var(--ink-2); font-size: var(--fs-small); }
  .stops { list-style: none; margin: 0; padding: 0; display: grid; gap: 0; }
  .stops li { border-top: 1px solid var(--line); }
  .stops li.srow { display: flex; align-items: flex-start; gap: 2px; }
  .stops li.srow > :global(details) { flex: 1; min-width: 0; }
  .stops li.srow > :global(.ost) { margin-top: 2px; }
  .stops li:first-child { border-top: 0; }
  .body { min-width: 0; display: grid; gap: 2px; }
  .nm { margin: 0; display: flex; flex-wrap: wrap; gap: 4px 8px; align-items: baseline; overflow-wrap: break-word; }
  .tag { font-size: var(--fs-small); color: var(--hi); border: 1px solid var(--hi); border-radius: 999px; padding: 0 8px; }
  .tag.soft { color: var(--ink-2); border-color: var(--line); }
  .mt, .note { margin: 0; font-size: var(--fs-small); color: var(--ink-2); overflow-wrap: break-word; }
  .note { display: flex; gap: 6px; align-items: flex-start; }
  .note.warn { color: var(--warn); }
  .note :global(svg) { flex: none; margin-top: 2px; }
  .lk { display: flex; flex-wrap: wrap; gap: 0 14px; margin: 0; font-size: var(--fs-small); }
  .lk a { display: inline-flex; align-items: center; gap: 4px; min-height: var(--tap); color: var(--ink); text-decoration: underline; }
  .when .whenin { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 4px 0 8px; }
  .when :global(summary small), .day :global(summary small) { color: var(--ink-2); font-size: var(--fs-small); font-weight: 400; }
  .dh { font-size: var(--fs-sub); font-weight: 600; }
  .day { display: grid; gap: var(--sp-3); }
  .day[open] > :global(summary) { margin-bottom: 0; }
  .sd :global(summary) { align-items: flex-start; padding: 6px 0; }
  .sl { display: flex; gap: 10px; align-items: flex-start; }
  .sl > :global(svg) { flex: none; margin-top: 3px; margin-inline-end: 0; }
  .sl .body { display: grid; gap: 2px; font-weight: 400; }
  .sl .mt { display: block; }
  .pc { white-space: nowrap; }
  .sx { display: grid; gap: 4px; padding: 0 0 8px 26px; }
  .sd :global(.th) { margin-inline-start: 6px; vertical-align: -2px; color: var(--ink-2); }
  .wl { font-size: var(--fs-small); color: var(--ink-2); }
  .wt { display: inline-flex; align-items: center; gap: 6px; }
  .wt input { min-height: var(--tap); font: inherit; }
  .chip { min-height: var(--tap); padding: 0 10px; border: 1px solid var(--line); border-radius: 999px; background: var(--paper); font: inherit; font-size: var(--fs-small); cursor: pointer; }
  .chip[aria-pressed='true'] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
  .st { display: flex; gap: 6px; align-items: flex-start; margin: 0; font-size: var(--fs-small); color: var(--ink-2); overflow-wrap: break-word; }
  .st :global(svg) { flex: none; margin-top: 2px; }
  .st.ok { color: var(--ok); font-weight: 600; }
  .st.bad { color: var(--warn); font-weight: 600; }
  .more, .ek > .btn { justify-self: start; }
  .tag.fit { color: var(--ok); border-color: var(--ok); }
  .stops.inner { padding-inline-start: 26px; }
  .gaprow { display: flex; gap: 8px; align-items: flex-start; padding: 8px 0; color: var(--warn); font-size: var(--fs-small); font-weight: 600; }
  .gaprow :global(svg) { flex: none; margin-top: 2px; }
  .strip { display: flex; gap: 2px; }
  .seg { position: relative; flex: 1; min-width: 0; min-height: var(--tap); padding: 0; border: 0; border-radius: var(--radius); background: none; cursor: pointer; }
  .seg[aria-pressed='true'] { background: var(--paper); outline: 2px solid var(--ink); }
  .seg .ln { position: absolute; inset-inline: 0; top: 50%; height: 4px; margin-top: -2px; border-radius: 2px; background: var(--line); }
  .seg.empty .ln { background: repeating-linear-gradient(90deg, var(--warn) 0 4px, transparent 4px 8px); opacity: 0.6; }
  .dot { position: absolute; top: 50%; width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%; background: var(--ink-2); border: 2px solid var(--paper); }
  .dot.open { background: var(--ok); }
  .dot.closed { background: var(--warn); }
  .dot.fit { width: 14px; height: 14px; margin: -7px 0 0 -7px; }
  .skm { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin-top: -6px; font-size: var(--fs-small); color: var(--ink-2); }
  .far { display: grid; gap: var(--sp-2); padding: var(--sp-2) var(--sp-3); background: var(--paper); border: 1px solid var(--line); border-radius: var(--radius); }
  .far.plain { padding: 0; background: none; border: 0; }
  .fh { display: flex; align-items: center; gap: 6px; margin: 0; font-size: var(--fs-body); }
  .vh { margin: var(--sp-2) 0 0; font-size: var(--fs-sub); }
  .vars { display: grid; gap: var(--sp-3); grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }
  .var { display: grid; gap: 4px; align-content: start; padding: 10px; background: var(--paper); border: 1px solid var(--line); border-radius: var(--radius); }
  .var p { margin: 0; }
  .acts { display: flex; flex-wrap: wrap; gap: 8px; }
</style>
