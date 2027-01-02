<script>
  import KlappZeile from '../lib/ui/KlappZeile.svelte';
  /**
   * «Neuland» (wish #1007 «Kantonskarte und Bingo» + #1006 «Was war neu?», Noah 19.10.2026): what you
   * reached for the first time. #/neuland (Touren › Rückblick › Neuland), #/neuland?c=<collection>.
   * One collection at a time (chips): its count «12 von 26», a map where it fits, the canton bingo,
   * a searchable list with tick and untick, «dieses Jahr» / «alle Jahre». «Sammlungen wählen» switches
   * each collection on or off, orders them (arrows and drag), renames and deletes, and adds own ones.
   * Everything is a suggestion: the app finds it on your routes; your ticks always win.
   * The logic is in src/lib/neuland/ (neuland.js pure, tested in tests/neuland.test.js).
   */
  import { tick as nextTick } from 'svelte';
  import { liveQuery } from 'dexie';
  import { db } from '../lib/db.js';
  import { readRaw, computeFrom, saveState } from '../lib/neuland/store.js';
  import { reachOf } from '../lib/neuland/beleg.js';
  import { loadBase } from '../lib/neuland/load.js';
  import { newSince, dayBefore } from '../lib/neuland/neuheute.js'; // N11 «Neu heute» here too (Noah 28.10.2026 «1 a und b»)
  import {
    stateOf, collectionsOf, collectionName, defOf, setOn, moveCollection, moveCollectionTo, addCustom, renameCollection, deleteCustom,
    addItem, editItem, hideItem, removeItem, restoreItem, tick, untick, clearNope, newIn, bingoCard, bingoLines, cantonsInYear,
    itemLabel, whatOf, neulandSummary, placeText, isBuiltIn, LOOSE_ID, CANTON_IDS,
  } from '../lib/neuland/neuland.js';
  import NeulandMap from '../lib/neuland/NeulandMap.svelte';
  import Bingo from '../lib/neuland/Bingo.svelte';
  import NeueKm from '../lib/neuland/NeueKm.svelte'; // N4 «Neue Kilometer»
  import FundList from '../lib/neuland/FundList.svelte'; // N10 «Eine Fundliste»
  import GemeindeZiel from '../lib/neuland/GemeindeZiel.svelte'; // Noah 27.11.2026 «1a»: the goal «all municipalities» first
  import { keepFrom } from '../lib/neuland/jagd.js'; // the count for the line on Heute
  import SeenNah from '../lib/neuland/SeenNah.svelte'; // Noah «4b» 23.12.2026: unknown lakes nearby and the lake round
  import SammelZiel from '../lib/neuland/SammelZiel.svelte'; // Noah «5a und c» 23.12.2026: the same goal for passes, huts, towers, bridges, waterfalls
  import SeenZiel from '../lib/neuland/SeenZiel.svelte'; // Noah «1a 2b 3a» 23.12.2026: the goal «all lakes», two stages
  import { keepSeen, keepSammel, stageOf } from '../lib/neuland/seen.js';
  import OsmBox from '../lib/neuland/OsmBox.svelte'; // N18 «Neue Sammlungen» from OpenStreetMap
  import { refreshOsmIfDue } from '../lib/neuland/osm.js';
  import ItemSheet from '../lib/neuland/ItemSheet.svelte';
  import CollectionsSheet from '../lib/neuland/CollectionsSheet.svelte';
  import { maybeOf } from '../lib/neuland/vielleicht.js'; // «Eine Regel für Pässe»: 600 m sure, to 1.2 km please confirm
  import MaybeList from '../lib/neuland/MaybeList.svelte';
  import ItemEditSheet from '../lib/neuland/ItemEditSheet.svelte';
  import RenameSheet from '../lib/ui/RenameSheet.svelte';
  import GroupDeleteSheet from '../lib/ui/GroupDeleteSheet.svelte';
  import PathHead from '../lib/ui/PathHead.svelte';
  import Seg from '../lib/ui/Seg.svelte';
  import Empty from '../lib/ui/Empty.svelte';
  import Skeleton from '../lib/ui/Skeleton.svelte';
  import { askDelete, deleteWithUndo } from '../lib/ui/ask.js';
  import { offerDone, offerRename } from '../lib/ui/rename.svelte.js';
  import { dayLong } from '../lib/review/fmt.js';
  import { localDay } from '../lib/localday.js';
  import { t, tn, lang } from '../lib/i18n.svelte.js';
  import AreaIntro from '../lib/intro/AreaIntro.svelte'; // «Anleitungen überall»: the guide of this page (lib/guides.js)
  import { Check, Circle, Search, Plus, SlidersHorizontal, Info, Eye, Compass, Flame, MapPin } from '@lucide/svelte';
  import '../lib/review/review.css';

  const today = localDay();
  const year = today.slice(0, 4);
  const LIST_MAX = 10; // Noah 27.11.2026 «2»: first the 10 newest, then «Show all»
  const LS = 'pg.neuland.sel';

  const rawQ = liveQuery(() => readRaw(db));
  refreshOsmIfDue(db).catch((err) => console.error(err)); // N18: once a week by itself (a second page open the same week does nothing)
  let result = $state.raw(null);
  let failed = $state(false);
  let bg = $state.raw({});
  $effect(() => {
    const raw = $rawQ;
    if (!raw) return;
    let live = true;
    computeFrom(raw, { today })
      .then((r) => live && ((result = r), (failed = false), keepFrom(db, r, today), keepSeen(db, r, today), keepSammel(db, r, today)))
      .catch((err) => {
        console.error(err);
        if (live) failed = true;
      });
    return () => (live = false);
  });
  // the background of the maps, loaded once
  Promise.all([loadBase('cantons'), loadBase('countries'), loadBase('lakes')])
    .then(([cantons, countries, lakes]) => (bg = { cantons, countries, lakes: lakes.filter((l) => l.rings) }))
    .catch((err) => console.error(err));

  const state = $derived(result?.state ?? stateOf(null));
  const tripNames = $derived(Object.fromEntries(($rawQ?.trips ?? []).map((x) => [x.id, x.title ?? x.name ?? ''])));
  const on = $derived(result?.collections ?? []);

  // the chosen collection: ?c= in the address, else the last one on this device, else the first one
  const fromHash = new URLSearchParams(location.hash.split('?')[1] ?? '').get('c');
  let selWant = $state(fromHash || readLs());
  function readLs() {
    try {
      return localStorage.getItem(LS) || '';
    } catch {
      return '';
    }
  }
  function choose(id) {
    selWant = id;
    q = '';
    filt = 'all';
    showAll = false;
    try {
      localStorage.setItem(LS, id);
    } catch {
      /* private window: the choice is only for now */
    }
  }
  const cur = $derived(on.find((c) => c.id === selWant) ?? on[0] ?? null);
  let mode = $state('all'); // 'year' | 'all'
  let filt = $state('all'); // «Offen · Erledigt · Alle» (Noah «alles lösen» 02.01.2027, Fund F8 «Neuland-Pässe»): which entries the list shows
  let q = $state('');
  let showAll = $state(false);
  // «Show on the map» (Noah 27.11.2026 «1»): the map zooms to that entry; n counts the taps
  let focus = $state({ id: null, n: 0 });
  let mapBox = $state(null);
  // the collection chips are one row; when they do not all fit the row scrolls sideways and fades out at the edge
  let chipBox = $state(null);
  function fits(node) {
    const seg = () => node.querySelector('.seg');
    const check = () => {
      const el = seg();
      if (!el) return;
      node.dataset.over = el.scrollWidth > el.clientWidth + 2 ? 'yes' : 'no';
      node.dataset.end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 ? 'yes' : 'no';
    };
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(check);
    ro?.observe(node);
    const el = seg();
    el?.addEventListener('scroll', check, { passive: true });
    check();
    return { destroy: () => (ro?.disconnect(), el?.removeEventListener('scroll', check)) };
  }
  $effect(() => {
    // the chosen chip stays in view: only the row of chips moves sideways, never the page (Noah «1a» 02.01.2027, Fund F1)
    cur?.id;
    const seg = chipBox?.querySelector?.('.seg');
    const chip = chipBox?.querySelector?.('[aria-pressed="true"]');
    if (!seg || !chip) return;
    const s = seg.getBoundingClientRect();
    const c = chip.getBoundingClientRect();
    if (c.left < s.left) seg.scrollLeft -= s.left - c.left + 8;
    else if (c.right > s.right) seg.scrollLeft += c.right - s.right + 8;
  });
  // a link with ?c=<collection> lands on the chips and the chosen collection, not on the municipalities card above them (Noah «1a» 02.01.2027, Fund F1)
  let jumped = false;
  $effect(() => {
    if (jumped || !fromHash || !result || !cur) return;
    jumped = true;
    nextTick().then(() => requestAnimationFrame(() => chipBox?.scrollIntoView?.({ block: 'start', behavior: 'auto' })));
  });
  function locate(it) {
    focus = { id: it.id, n: focus.n + 1 };
    mapBox?.scrollIntoView?.({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  const name = (c) => collectionName(c);
  const shownName = (it) => (lang.v !== 'de' && it.en ? it.en : it.name);
  const visitedIn = (c, id) => c.visited.get(id);
  const stOf = (c, id) => {
    const v = c.visited.get(id);
    if (!v) return '';
    if (mode === 'all') return 'year';
    return v.day.startsWith(year) ? 'year' : 'old';
  };
  const reached = $derived(cur ? cur.items.filter((i) => cur.visited.has(i.id)).length : 0);
  const newYear = $derived(cur ? newIn(cur.visited, year).length : 0);
  const summary = $derived(result ? neulandSummary(result, year).text : '');
  // «Neu seit gestern» (N11): the same line as on Heute, here with one chip per collection that opens it
  const fresh = $derived(result ? newSince(result, dayBefore(today)) : null);
  const nothingYet = $derived(!!result && !result.tracks.length && on.every((c) => !c.visited.size));

  // the list: reached first (newest first), then the open ones A–Z; «dieses Jahr» shows only what was new this year
  const rows = $derived.by(() => {
    if (!cur) return [];
    const needle = q.trim().toLowerCase();
    let list = cur.items;
    if (needle) list = list.filter((i) => shownName(i).toLowerCase().includes(needle) || (i.kt ?? i.region ?? '').toLowerCase() === needle);
    if (mode === 'year') list = list.filter((i) => cur.visited.get(i.id)?.day.startsWith(year));
    if (filt === 'open') list = list.filter((i) => !cur.visited.has(i.id));
    else if (filt === 'done') list = list.filter((i) => cur.visited.has(i.id));
    const done = list.filter((i) => cur.visited.has(i.id)).sort((a, b) => (cur.visited.get(b.id).day < cur.visited.get(a.id).day ? -1 : 1));
    const open = list.filter((i) => !cur.visited.has(i.id)).sort((a, b) => shownName(a).localeCompare(shownName(b), 'de'));
    return [...done, ...open];
  });
  const shownRows = $derived(showAll || q.trim() ? rows : rows.slice(0, LIST_MAX));

  // the map of the chosen collection
  const mapOf = $derived.by(() => {
    if (!cur) return null;
    const areas = cur.items.filter((i) => i.rings).map((i) => ({ id: i.id, name: itemLabel(cur.id, { ...i, name: shownName(i) }), rings: i.rings, bbox: i.bbox, st: stOf(cur, i.id) }));
    const points = cur.items.filter((i) => Number.isFinite(i.lat) && Number.isFinite(i.lon)).map((i) => ({ id: i.id, lat: i.lat, lon: i.lon, name: shownName(i), st: stOf(cur, i.id) }));
    if (!areas.length && !points.length) return null;
    let view = cur.map ?? 'ch';
    if (!cur.builtIn) view = points.every((p) => p.lat > 45.7 && p.lat < 47.9 && p.lon > 5.9 && p.lon < 10.6) ? 'ch' : 'alps';
    const back = view === 'ch' ? { cantons: cur.id === 'cantons' || cur.id === 'municipalities' ? [] : bg.cantons, lakes: bg.lakes } : view === 'alps' ? { countries: bg.countries, cantons: bg.cantons, lakes: bg.lakes } : {};
    const labels = cur.id === 'cantons' ? cur.items.filter((i) => i.c && i.bbox && (i.bbox[2] - i.bbox[0]) * (i.bbox[3] - i.bbox[1]) > 0.04).map((i) => ({ lon: i.c[0], lat: i.c[1], text: i.id, st: stOf(cur, i.id) })) : [];
    return { view, areas, points, bg: back, labels };
  });
  const lines = $derived((result?.tracks ?? []).map((x) => x.pts));

  // bingo (cantons)
  const cantonNames = $derived(cur?.id === 'cantons' ? Object.fromEntries(cur.items.filter((i) => CANTON_IDS.includes(i.id)).map((i) => [i.id, i.name])) : {});
  const card = $derived(result ? bingoCard(year, result.home) : null);
  const marked = $derived(cur?.id === 'cantons' ? cantonsInYear(cur.visited, year) : new Set());
  const bingo = $derived(card && cur?.id === 'cantons' ? bingoLines(card, marked) : []);

  /* ---------- saving ---------- */
  const save = (next) => saveState(db, next);
  // «Rückmeldungen»: the one calm note at the bottom, «… · Undo» for 4 s (rename.svelte.js), also above an open window
  const withUndo = (text, before) => offerDone(text, () => save(before));

  // «Maybe ridden» (Noah 27.11.2026 «6»): the passes to confirm stand at the top of the page, whichever collection is chosen
  const passCol = $derived(on.find((c) => c.id === 'passes') ?? null);
  const maybes = $derived(passCol && result ? maybeOf(passCol, result.tracks, state.nope[passCol.id] ?? {}) : []);
  const maybeYes = (m) => save(tick(state, passCol.id, m.id, m.day, m.tripId));
  const maybeNo = (m) => save(untick(state, passCol.id, m.id, { found: true, day: today }));

  function toggle(c, it) {
    const v = c.visited.get(it.id);
    if (v) save(untick(state, c.id, it.id, { found: !!c.found[it.id], day: today }));
    else save(tick(state, c.id, it.id, today));
  }

  // windows: one item; the collections; a name (collection or item); the delete question
  let itemOpen = $state.raw(null); // { cid, id }
  let colsOpen = $state(false);
  let naming = $state.raw(null); // { kind: 'newCol' | 'col' | 'newItem' | 'item', c, it }
  let deleting = $state.raw(null); // collection
  const openItem = $derived(itemOpen ? on.find((c) => c.id === itemOpen.cid) : null);
  const openIt = $derived(openItem?.items.find((i) => i.id === itemOpen.id) ?? null);

  function startName(kind, c = null, it = null) {
    naming = { kind, c, it };
  }
  const withPlace = (n) => n.kind === 'newItem' || (n.kind === 'item' && (n.it.own || Number.isFinite(n.it.lat) || n.c.kind !== 'area'));
  async function saveName(text) {
    const n = naming;
    if (n.kind === 'newCol') {
      const r = addCustom(state, text);
      await save(r.state);
      choose(r.id);
      return;
    }
    const before = state;
    await save(renameCollection(state, n.c.id, text));
    offerRename(text || t(n.c.title), () => save(before));
  }
  async function saveItem({ name: text, place }) {
    const n = naming;
    if (n.kind === 'newItem') {
      await save(addItem(state, n.c.id, { name: text, ...(place ?? {}) }).state);
      offerDone(t('«{name}» added.', { name: text }));
      return;
    }
    const before = state;
    await save(editItem(state, n.c.id, n.it.id, { name: text, ...(place ?? {}) }));
    offerDone(t('«{name}» saved.', { name: text || n.it.name }), () => save(before));
  }

  async function hide(c, it) {
    const before = state;
    await save(hideItem(state, it.id, true));
    withUndo(t('«{name}» hidden.', { name: shownName(it) }), before);
  }
  async function removeOwn(c, it) {
    const idx = (isBuiltIn(c.id) ? state.extra[c.id] : state.custom.find((x) => x.id === c.id)?.items)?.findIndex((i) => i.id === it.id) ?? -1;
    const tk = state.ticks[c.id]?.[it.id] ?? null;
    const answer = await askDelete({ title: t('Delete «{name}»?', { name: it.name }), text: t('The entry goes from this collection.') });
    if (answer !== 'delete') return;
    await deleteWithUndo({
      name: it.name,
      text: t('«{name}» deleted.', { name: it.name }),
      run: async () => {
        const r = await readFresh();
        await save(removeItem(r, c.id, it.id));
      },
      undo: async () => save(restoreItem(await readFresh(), c.id, it, idx, tk)),
    });
  }
  const readFresh = async () => stateOf((await db.settings.get('neuland'))?.value);

  async function deleteCol(c, to) {
    const before = state;
    await save(deleteCustom(state, c.id, to, t('Without collection')));
    if (selWant === c.id) choose('');
    withUndo(t('«{name}» deleted.', { name: c.name }), before);
  }
  async function askDeleteCol(c) {
    const n = state.custom.find((x) => x.id === c.id)?.items.length ?? 0;
    if (c.id !== LOOSE_ID || !n) return (deleting = c);
    // «Ohne Sammlung» holds what was left of deleted collections: deleting it takes its entries along
    const answer = await askDelete({ title: t('Delete «{name}»?', { name: c.name }), text: tn(n, 'Its {n} entry goes too. You can undo this for a few seconds.', 'Its {n} entries go too. You can undo this for a few seconds.') });
    if (answer === 'delete') deleteCol(c, null);
  }
  const counts = $derived(Object.fromEntries(state.custom.map((c) => [c.id, c.items.length])));
  const targets = (c) => state.custom.filter((x) => x.id !== c.id).map((x) => ({ id: x.id, name: x.name }));
  import PasstHier from '../lib/ui/PasstHier.svelte'; // «Wegweiser statt Katalog» PR 6
</script>

<div class="rv-page nl">
  <PathHead crumbs={[{ label: t('Analysis|place'), href: '#/auswerten' }]} title={t('New ground')} sub={t('What you experienced for the first time, found from your routes and rides.')}>
    <button type="button" class="btn sm" aria-haspopup="dialog" onclick={() => (colsOpen = true)}><SlidersHorizontal size={16} aria-hidden="true" />{t('Choose collections')}</button>
    <!-- «Heatmap» (Noah 20.10.2026 «1a und b»): all rides on one map, its own page -->
    <a class="btn sm" href="#/heatmap" data-neuland-heatmap><Flame size={16} aria-hidden="true" />{t('Heatmap')}</a>
  </PathHead>

  {#if failed}
    <Empty icon={Info} text={t("The maps couldn't be loaded. Reload the page; your ticks are safe.")} />
  {:else if !result}
    <Skeleton />
  {:else if !on.length}
    <Empty icon={Compass} title={t('No collection switched on')} text={t('Switch on what you want to collect: cantons, passes, huts, peaks, lakes or your own.')} action={{ label: t('Choose collections'), onclick: () => (colsOpen = true) }} />
  {:else}
    <GemeindeZiel {result} {year} onmap={() => choose('municipalities')} folded={!!selWant && !!cur && cur.id !== 'municipalities'} allYears={mode === 'year' && cur?.id === 'municipalities'} />
    {#if summary}<p class="nl-sum">{summary}</p>{/if}
    <MaybeList list={maybes} onyes={maybeYes} onno={maybeNo} onopen={(m) => (itemOpen = { cid: 'passes', id: m.id })} />
    {#if fresh?.n}
      <div class="nl-fresh" data-nl-fresh>
        <b>{fresh.text}</b>
        <span class="nl-fresh-c">
          {#each fresh.parts as p (p.cid)}
            <button type="button" class="chip" aria-pressed={cur?.id === p.cid} onclick={() => choose(p.cid)} data-nl-fresh-c={p.cid}>{p.text}</button>
          {/each}
        </span>
      </div>
    {/if}
    {#if nothingYet}
      <p class="nl-hint card"><Info size={20} aria-hidden="true" /><span>{t('Nothing found yet. Upload a ride or give a trip a GPX route: the app then colours in where you were. You can also tick by hand.')} <a href="#/debrief/ride">{t('Upload a ride')}</a></span></p>
    {/if}

    <div class="nl-chips" bind:this={chipBox} use:fits data-nl-chips>
      <Seg chips full={false} label={t('Collections')} value={cur?.id} onchange={choose} options={on.map((c) => ({ key: c.id, name: name(c), n: `${c.items.filter((i) => c.visited.has(i.id)).length}` }))} />
    </div>

    {#if cur}
      <section class="rv-sec nl-sec" aria-labelledby="nl-h">
        <div class="rv-h">
          <div>
            <h2 id="nl-h">{name(cur)}</h2>
            <p class="rv-sub" data-testid="nl-count">
              {#if mode === 'year'}{t('New in {year}: {n} · All years: {reached} of {total}', { year, n: newYear, reached, total: cur.items.length })}{:else}{t('{n} of {total}', { n: reached, total: cur.items.length })}{#if newYear}{' · '}{tn(newYear, '{n} new in {year}', '{n} new in {year}', { year })}{/if}{/if}
            </p>
          </div>
          <Seg small full={false} label={t('Which years')} value={mode} onchange={(v) => ((mode = v), (showAll = false))} options={[{ key: 'year', name: t('This year') }, { key: 'all', name: t('All years') }]} />
        </div>

        {#if cur.id === 'lakes'}<SeenZiel {result} {year} allYears={mode === 'year'} /><SeenNah {result} />{:else if ['passes', 'huts', 'towers', 'bridges', 'waterfalls'].includes(cur.id)}<SammelZiel {result} {year} cid={cur.id} allYears={mode === 'year'} />{/if}

        <div class="nl-lay">
          <div class="nl-col">
            {#if mapOf}
              <div class="rv-box pad" bind:this={mapBox} data-nl-map>
                <NeulandMap {...mapOf} {lines} {focus} selId={focus.id} title={t('Map: {name}', { name: name(cur) })} onpick={(id) => (itemOpen = { cid: cur.id, id })} />
                <p class="legend"><span class="sw year"></span>{mode === 'year' ? t('New in {year}', { year }) : t('Been there')} {#if mode === 'year'}<span class="sw old"></span>{t('Earlier years')}{/if}<span class="sw no"></span>{t('Not yet')}</p>
              </div>
            {/if}
            <!-- «Weisse Flecken ausbauen» (Noah 27.11.2026 «2a»): from the municipalities to the ones you have never been to around home -->
            {#if cur.id === 'municipalities'}
              <a class="btn btn-link nl-spots" href="#/trips/dreams?spots=1" data-nl-spots>{t('White spots nearby')} ›</a>
            {/if}
            {#if cur.id === 'cantons' && card}
              <div class="rv-box pad">
                <h3 class="nl-h3">{t('Canton bingo {year}', { year })}</h3>
                <Bingo {year} {card} {marked} names={cantonNames} lines={bingo} onhome={(id) => save({ ...state, home: id })} onpick={(id) => (itemOpen = { cid: 'cantons', id })} />
              </div>
            {/if}
          </div>

          <div class="nl-col">
            <div class="rv-box nl-list">
              <label class="find"><Search size={16} aria-hidden="true" /><input type="search" bind:value={q} placeholder={t('Search in {name}', { name: name(cur) })} aria-label={t('Search in {name}', { name: name(cur) })} autocomplete="off" /></label>
              {#if mode === 'all' && cur.items.length > LIST_MAX}
                <div class="nl-filt" data-nl-filter>
                  <Seg small full={false} label={t('Show')} value={filt} onchange={(v) => ((filt = v), (showAll = false))} options={[{ key: 'all', name: t('All|filter') }, { key: 'open', name: t('Open|filter') }, { key: 'done', name: t('Done|filter') }]} />
                </div>
              {/if}
              {#if !cur.items.length && defOf(cur.id)?.osm}
                <Empty icon={Compass} text={t('Nothing here yet. These places come from OpenStreetMap.')} />
                <OsmBox cid={cur.id} empty />
              {:else if !cur.items.length}
                <Empty text={cur.builtIn ? t('All entries are hidden.') : t('No entries yet. Add a place, e.g. a café with its place.')} action={{ label: t('Add an entry'), onclick: () => startName('newItem', cur) }} />
              {:else if !rows.length}
                <p class="none">{q.trim() ? t('Nothing found for «{q}».', { q: q.trim() }) : filt === 'open' ? t('Everything here is done.') : filt === 'done' ? t('Nothing done here yet.') : t('Nothing new in {year} yet.', { year })}</p>
              {:else}
                <ul class="rows" aria-label={name(cur)}>
                  {#each shownRows as it (it.id)}
                    {@const v = visitedIn(cur, it.id)}
                    {@const label = itemLabel(cur.id, { ...it, name: shownName(it) })}
                    <li class="row" data-id={it.id}>
                      <button type="button" class="tk" class:on={!!v} aria-pressed={!!v} aria-label={v ? t('Been there: {name}. Tap to untick.', { name: label }) : t('Tick: {name}', { name: label })} onclick={() => toggle(cur, it)}>
                        {#if v}<Check size={20} aria-hidden="true" />{:else}<Circle size={20} aria-hidden="true" />{/if}
                      </button>
                      <button type="button" class="nm" aria-haspopup="dialog" onclick={() => (itemOpen = { cid: cur.id, id: it.id })}>
                        <b>{label}</b>
                        <small>{v ? `${dayLong(v.day)}${v.tripId && tripNames[v.tripId] ? ` · ${tripNames[v.tripId]}` : ''}${cur.id === 'lakes' ? ` · ${stageOf(v) === 'there' ? t('Been there') : t('Passed by')}` : v.by === 'hand' ? ` · ${t('by hand')}` : ''}` : state.nope[cur.id]?.[it.id] ? t('Marked «not there»') : t('Not yet')}</small>
                      </button>
                      {#if mapOf && (it.rings || Number.isFinite(it.lat))}
                        <button type="button" class="loc" aria-label={t('Show «{name}» on the map', { name: label })} title={t('Show on the map')} data-nl-locate onclick={() => locate(it)}><MapPin size={20} aria-hidden="true" /></button>
                      {/if}
                    </li>
                  {/each}
                </ul>
                {#if shownRows.length < rows.length}
                  <button type="button" class="btn more" onclick={() => (showAll = true)}>{t('Show all ({n})', { n: rows.length })}</button>
                {/if}
              {/if}
              {#if cur.items.length && defOf(cur.id)?.osm}<OsmBox cid={cur.id} />{/if}
              {#if cur.items.length}<button type="button" class="add" onclick={() => startName('newItem', cur)}><Plus size={20} aria-hidden="true" />{cur.builtIn ? t('Something missing? Add an entry') : t('Add an entry')}</button>{/if}
            </div>
            {#if cur.hidden.length}
              <details class="nl-hidden">
                <KlappZeile>{tn(cur.hidden.length, '{n} hidden entry', '{n} hidden entries')}</KlappZeile>
                <ul class="rows">
                  {#each cur.hidden as it (it.id)}
                    <li class="row">
                      <span class="nm"><b>{shownName(it)}</b></span>
                      <button type="button" class="btn" onclick={() => save(hideItem(state, it.id, false))}><Eye size={16} aria-hidden="true" />{t('Show again')}</button>
                    </li>
                  {/each}
                </ul>
              </details>
            {/if}
            <p class="rv-note nl-note"><Info size={16} aria-hidden="true" /><span>{cur.kind === 'area' ? t('A route counts where it runs through.') : cur.id === 'lakes' ? t('A route within 300 m of the shore counts as «passed by»; tick a swim yourself.') : cur.id === 'passes' ? t('A route within 600 m of the top counts. Between 600 m and 1.2 km the app asks you to confirm.') : cur.builtIn ? t('A route close by counts (pass 600 m, hut 400 m, peak 250 m). Places are rounded; correct one in its window.') : t('An entry with a place counts when a route passes within 200 m.')}</span></p>
          </div>
        </div>
      </section>
    {/if}
    <!-- Noah 27.11.2026 «5»: the chosen collection first, the list of finds below it -->
    <FundList {result} book={$rawQ?.book} {year} />
  {/if}
  <!-- Noah 27.11.2026 «4»: «So geht's» stands at the end, not on top of the content -->
  <AreaIntro place="neuland" />
  <PasstHier place="neuland" />

  <NeueKm {today} {bg} />

  {#if openIt}
    {@const c = openItem}
    <ItemSheet
      item={{ ...openIt, name: shownName(openIt) }}
      what={whatOf(c)}
      label={itemLabel(c.id, { ...openIt, name: shownName(openIt) })}
      visit={c.visited.get(openIt.id) ?? null}
      auto={c.found[openIt.id] ?? null}
      nope={!!state.nope[c.id]?.[openIt.id]}
      tripName={(id) => tripNames[id] ?? ''}
      reachKm={reachOf(c, openIt)}
      passes={c.id === 'passes'}
      lake={c.id === 'lakes'}
      tracks={result?.tracks ?? []}
      {today}
      ontick={(day) => save(tick(state, c.id, openIt.id, day))}
      onuntick={() => save(untick(state, c.id, openIt.id, { found: !!c.found[openIt.id], day: today }))}
      onpassed={() => save(untick(state, c.id, openIt.id, { found: false, day: today }))}
      onclearnope={() => save(clearNope(state, c.id, openIt.id))}
      onedit={() => startName('item', c, openIt)}
      onhide={() => hide(c, openIt)}
      onremove={() => removeOwn(c, openIt)}
      onclose={() => (itemOpen = null)}
    />
  {/if}
  {#if colsOpen}
    <CollectionsSheet
      list={collectionsOf(state)}
      {counts}
      onswitch={(id, v) => save(setOn(state, id, v))}
      onmove={(from, to) => save(moveCollectionTo(state, from, to))}
      onstep={(id, dir) => save(moveCollection(state, id, dir))}
      onrename={(c) => startName('col', c)}
      ondelete={(c) => askDeleteCol(c)}
      onadd={() => startName('newCol')}
      onclose={() => (colsOpen = false)}
    />
  {/if}
  {#if naming && (naming.kind === 'newCol' || naming.kind === 'col')}
    {@const n = naming}
    <RenameSheet
      kicker={t('New ground')}
      title={n.kind === 'newCol' ? t('Own collection') : t('Rename collection')}
      value={n.kind === 'col' ? n.c.name : ''}
      hint={n.kind === 'newCol' ? t('e.g. «Favourite cafés», «Waterfalls», «Swims in the Aare»') : n.c.builtIn ? t('Empty: the name of the app again.') : ''}
      empty={n.kind === 'col' && n.c.builtIn ? t(n.c.title) : ''}
      onsave={saveName}
      onclose={() => (naming = null)}
    />
  {:else if naming}
    {@const n = naming}
    <ItemEditSheet
      kicker={name(n.c)}
      title={n.kind === 'newItem' ? t('Add an entry') : withPlace(n) ? t('Name and place') : t('Rename')}
      name={n.it?.name ?? ''}
      place={n.it ? placeText(n.it) : ''}
      withPlace={withPlace(n)}
      builtIn={n.kind === 'item' && !n.it.own}
      onsave={saveItem}
      onclose={() => (naming = null)}
    />
  {/if}
  {#if deleting}
    {@const c = deleting}
    <GroupDeleteSheet
      title={t('Delete collection «{name}»?', { name: c.name })}
      count={counts[c.id] ?? 0}
      what={(k) => tn(k, '{n} entry', '{n} entries')}
      none={t('Without collection')}
      noneHint={t('The entries stay under «Without collection» (in «Choose collections»).')}
      targets={targets(c)}
      onconfirm={(to) => deleteCol(c, to)}
      onclose={() => (deleting = null)}
    />
  {/if}
</div>

<style>
  .nl-filt {
    margin: 8px 0 2px;
  }
  .nl-chips {
    scroll-margin-top: 72px; /* a link with ?c= lands here, below the fixed header */
    position: relative;
    margin: 0 0 14px;
  }
  .nl-chips :global(.seg.chips) {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none;
    padding: 2px 0;
  }
  .nl-chips :global(.seg.chips)::-webkit-scrollbar {
    display: none;
  }
  .nl-chips :global(.chips button) {
    min-height: 40px;
    padding-inline: 12px;
  }
  /* the row does not fit: the last chip fades out at the edge, so it is clear that more follows */
  .nl-chips:global([data-over='yes'][data-end='no'])::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    width: 36px;
    background: linear-gradient(to right, transparent, var(--tint, var(--ground)));
    pointer-events: none;
  }
  .nl-fresh {
    display: grid;
    gap: 8px;
    margin: 0 0 14px;
    padding: 10px 14px;
    border: 1px solid var(--hi-soft);
    border-radius: var(--radius-card);
    background: var(--hi-soft);
  }
  .nl-fresh b {
    font-size: var(--fs-body);
    font-weight: 600;
  }
  .nl-fresh-c {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .nl-fresh .chip {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 14px;
    border: 1px solid var(--line);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) var(--font-body);
    cursor: pointer;
  }
  .nl-fresh .chip[aria-pressed='true'] {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
  }
  .nl-sum {
    margin: 0 0 12px;
    font-weight: 600;
    color: var(--ink);
  }
  .nl-hint {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin: 0 0 16px;
    padding: 12px 16px;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .nl-hint :global(svg) {
    flex: none;
    margin-top: 1px;
  }
  .nl-spots {
    justify-self: start;
  }
  .nl-sec {
    margin-top: 18px;
  }
  .nl-lay {
    display: grid;
    gap: 16px;
    align-items: start;
  }
  @media (min-width: 1000px) {
    .nl-lay {
      grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
    }
  }
  .nl-col {
    display: grid;
    gap: 16px;
    min-width: 0;
  }
  .nl-h3 {
    margin: 0 0 10px;
    font: 600 var(--fs-body) / 1.3 var(--font-body);
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 8px;
    margin: 8px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
  .legend .sw {
    display: inline-block;
    width: 12px;
    height: 12px;
    border-radius: 3px;
    border: 1px solid var(--line-strong);
  }
  .legend .sw.year {
    background: var(--accent);
  }
  .legend .sw.old {
    background: color-mix(in srgb, var(--accent) 55%, var(--paper));
  }
  .legend .sw.no {
    background: var(--paper-2);
  }
  .find {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 8px 0;
    padding: 0 12px;
    min-height: var(--tap);
    border: 1px solid var(--line);
    border-radius: var(--r-ctl);
    background: var(--input);
    color: var(--ink-3);
  }
  .find input {
    flex: 1;
    min-width: 0;
    min-height: 42px;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    outline: none;
  }
  .find:focus-within {
    outline: var(--focus-ring);
    outline-offset: 1px;
  }
  .rows {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 4px;
    min-height: var(--row);
  }
  .row + .row {
    border-top: 1px solid var(--line);
  }
  .tk {
    flex: none;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  .tk.on {
    background: var(--accent);
    color: var(--paper);
  }
  .loc {
    flex: none;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  .loc:hover {
    color: var(--accent);
    background: var(--paper-2);
  }
  .loc:focus-visible {
    outline: var(--focus-ring);
    outline-offset: 1px;
  }
  .tk:focus-visible,
  .nm:focus-visible {
    outline: var(--focus-ring);
    outline-offset: 1px;
  }
  .nm {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 1px;
    min-height: var(--tap);
    padding: 6px 4px;
    border: 0;
    border-radius: var(--r-ctl);
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .nm b {
    font-weight: 500;
    overflow-wrap: break-word;
  }
  .nm small {
    color: var(--ink-3);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .none {
    margin: 8px 0;
    color: var(--ink-3);
    overflow-wrap: break-word; /* E5-002: «Nothing found for «…»» with a long word was 2955 px wide */
  }
  .more {
    margin: 8px 0;
  }
  .add {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: var(--tap-m);
    margin: 8px 0 10px;
    padding: 0 16px;
    border: 1px dashed var(--line-strong);
    border-radius: var(--r-ctl);
    background: none;
    color: var(--ink);
    font: inherit;
    cursor: pointer;
  }
  .nl-hidden {
    padding: 0 4px;
    font-size: var(--fs-small);
  }
  .nl-note {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    margin: 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .nl-note :global(svg) {
    flex: none;
    margin-top: 2px;
  }
</style>
