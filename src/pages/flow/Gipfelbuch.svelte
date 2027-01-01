<script>
  /**
   * v0.165.0 «Gipfelbuch für alle» (proposal GB1, Noah 15.10.2026 08:40 «1a 2a 3a 4a und manuelle eingabe
   * möglich? 5b»): Aktiv › Aktivität › Gipfelbuch, #/flow/gipfelbuch. Passes by bike, summits on ski
   * tours and hikes, trails, and the places of sports without height, in one book (it replaces «Orte» N5).
   * On top the key line and the next star; then what the app found in your rides («Ins Gipfelbuch» or
   * «Kein Gipfel»); then the places by year (the newest year open, older ones one folded line). A tap on
   * a place shows it beside the list (computer) or under it (phone): its visits, its stars, change, remove.
   * The one main button: «Ort von Hand eintragen». Everything is a suggestion and can be changed or removed.
   */
  import { liveQuery } from 'dexie';
  import { tick } from 'svelte';
  import { Mountain, ChevronRight, Plus } from '@lucide/svelte';
  import PageHead from '../../lib/ui/PageHead.svelte';
  import Empty from '../../lib/ui/Empty.svelte';
  import Seg from '../../lib/ui/Seg.svelte';
  import MainBar from '../../lib/ui/MainBar.svelte';
  import Crumb from '../../lib/flow/kit/Crumb.svelte';
  import PlaceSheet from '../../lib/flow/PlaceSheet.svelte';
  import ListSheet from '../../lib/flow/ListSheet.svelte';
  import Cols from '../../lib/ui/Cols.svelte';
  import AlbumKarte from '../../lib/flow/AlbumKarte.svelte';
  import AlbumSeite from '../../lib/flow/AlbumSeite.svelte';
  import { albumYears, cardsById } from '../../lib/gipfelalbum.js';
  import { FOTO_KEY, fotosOf } from '../../lib/gipfelfotos.js';
  import { KEY as FOG_KEY, daysOf as fogDaysOf } from '../../lib/sammlung/nebelmeer.js';
  import { askDelete, deleteWithUndo } from '../../lib/ui/ask.js';
  import { db } from '../../lib/db.js';
  import { GB_KEY, bookOf, suggestions, addPlace, addVisit, editPlace, removePlace, dismiss, yearGroups, coreOf, sportCounts, sportOf, isVelo, gbStars, starsOfPlace, nextPassStar, placeRows, placeWord, GB_SPORTS } from '../../lib/gipfelbuch.js';
  import { loadCatalog, catalogSuggestions, pathSources, mergeSuggestions, groupFound, hitRef, nearName, collectionOf, ownCollection, COLLECTIONS, LISTS_KEY, listsOf, saveList, removeList, setHidden } from '../../lib/gipfelkatalog.js';
  import { localDay } from '../../lib/localday.js';
  import { WX_KEY, wxMapOf, bookWithWx, visitsToFill, fetchVisitWx, withVisitWx, autoWxOn } from '../../lib/gipfelwetter.js';
  import { t, tn, num, locale } from '../../lib/i18n.svelte.js';

  const sportKeyOf = (k) => (GB_SPORTS.some((s) => s.key === k) ? k : null);
  const today = localDay();
  const year = today.slice(0, 4);
  const q = liveQuery(async () => {
    const [row, acts, rides, flowActs, lrow, trips, recordings, fo, fog, wx] = await Promise.all([db.settings.get(GB_KEY), db.activities.toArray(), db.rides.toArray(), db.flowActs.toArray(), db.settings.get(LISTS_KEY), db.trips.toArray(), db.tracks ? db.tracks.where('kind').equals('rec').toArray() : [], db.settings.get(FOTO_KEY), db.settings.get(FOG_KEY), db.settings.get(WX_KEY)]);
    // the tours and the app's own recordings are read like the rides: the way of a tour you rode is a source too (pathSources)
    return { book: bookOf(row?.value), fotos: fotosOf(fo?.value), fogDays: fogDaysOf(fog?.value), wx: wxMapOf(wx?.value), lists: listsOf(lrow?.value), acts, rides, more: pathSources({ trips, recordings, rides, today }), others: [...new Set(flowActs.map((a) => a.name).filter(Boolean))] };
  });
  const data = $derived($q);
  const book = $derived(data?.book ?? bookOf(null));

  // «Aktiv neu»: the page of a sport links here with ?sport=<key>, the chip of that sport then is on
  let { params = new URLSearchParams() } = $props();
  let sport = $state(sportKeyOf(params.get('sport')));
  let sel = $state(null);
  let sheet = $state(null); // { mode: 'new' | 'confirm' | 'edit' | 'visit', sugg?, place? }
  let undo = $state(null); // { text, book, lists? }
  // «Liste · Karte · Sammlungen» like «Mein Tag» (Noah 24.11.2026 «1-5a»); «Album» first and the start (Noah «1b» 19.12.2026,
  // docs/decisions/gipfelbuch-album.md). The device keeps the view you chose last; ?view=list opens the list.
  const VIEW_KEY = 'gb-view';
  const VIEWS = ['album', 'list', 'colls'];
  const startView = () => {
    const want = params.get('view');
    if (VIEWS.includes(want)) return want;
    try {
      const kept = localStorage.getItem(VIEW_KEY);
      if (VIEWS.includes(kept)) return kept;
    } catch {
      /* no storage: the album */
    }
    return 'album';
  };
  let view = $state(startView());
  let foundOpen = $state(false);
  // «Weitere 10 zeigen» and «Alle unter … m weglegen» (Noah 08.12.2026 «gipfelbuch jetzt»): the list of suggestions opens in steps of 10
  const FOUND_FIRST = 3;
  const FOUND_STEP = 10;
  const LIMITS = [500, 1000, 1500];
  let foundShown = $state(FOUND_FIRST);
  let limit = $state(1000);
  const views = $derived([{ key: 'album', name: t('Album|gb') }, { key: 'list', name: t('List|view') }, { key: 'map', name: t('Map') }, { key: 'colls', name: t('Collections') }]);
  const setView = (k) => {
    if (k === 'map') return (location.hash = '#/flow/gipfelbuch/karte');
    view = k;
    try {
      localStorage.setItem(VIEW_KEY, k);
    } catch {
      /* no storage: only for now */
    }
  };

  const counts = $derived(sportCounts(book));
  // The filter only counts while its chip exists: a link from a sport page without places («?sport=ski») must not leave an
  // invisible filter that turns the tiles to «0 places» while the chips say «All · 13» (Noah 08.12.2026).
  const shown = $derived(sport && counts.some((c) => c.key === sport) ? sport : null);
  const groups = $derived(yearGroups(book, shown));
  // the three numbers above are of this year; until the first visit of the new year the year before stands there, named
  // (Noah «2a» 01.01.2027: on 1 January two of three tiles were empty)
  const statYear = $derived(book.visits.some((v) => v.day.startsWith(year)) ? year : String(Number(year) - 1));
  const core = $derived(coreOf(book, statYear, shown));
  // the places of the catalogue (own chunk) are found on the rides once it has loaded
  let catalog = $state([]);
  $effect(() => {
    loadCatalog().then((c) => (catalog = c)).catch(() => {});
  });
  const lists = $derived(data?.lists ?? listsOf(null));
  const generic = $derived(data ? suggestions(book, { acts: data.acts, rides: data.rides }) : []);
  const found = $derived(data && catalog.length ? catalogSuggestions(book, catalog, { acts: data.acts, rides: [...data.rides, ...data.more] }) : []);
  const sugg = $derived(groupFound(mergeSuggestions(generic, found)));
  const lowOnes = $derived(sugg.filter((s) => !s.match && s.ele != null && s.ele < limit));
  // the lists with places you have come first, the fullest first; lists without a place of yours stand last in their own order (Noah «5a» 01.01.2027)
  const share = (c) => (c.total ? c.have / c.total : 0);
  const colls = $derived(
    [...COLLECTIONS.filter((c) => !lists.hidden.includes(c.id)).map((c) => collectionOf(c, catalog, book)).filter((c) => c.total), ...lists.own.map((l) => ownCollection(l, book))]
      .map((c, i) => ({ c, i }))
      .sort((a, b) => (b.c.have > 0) - (a.c.have > 0) || (a.c.have > 0 ? share(b.c) - share(a.c) : 0) || a.i - b.i)
      .map((x) => x.c),
  );
  const hiddenColls = $derived(COLLECTIONS.filter((c) => lists.hidden.includes(c.id)));
  let listSheet = $state(null); // { list: the own list to change | null }
  const next = $derived(nextPassStar(book));
  const stars = $derived(gbStars(book));
  const rows = $derived(placeRows(book));
  const picked = $derived(rows.find((r) => r.place.id === sel) ?? null);
  const placeOf = (id) => book.places.find((p) => p.id === id);
  // the album (Noah «1b 2a 5a» 19.12.2026): the cards by the year of their first visit, and the cards of the collection pages
  const albumCtx = $derived({ fotos: data?.fotos ?? {}, acts: data?.acts ?? [], fogDays: data?.fogDays ?? [] });
  // the cards read the weather of the visits from its own record (gipfelwetter.js); nothing of it goes into the book
  const wxBook = $derived(bookWithWx(book, data?.wx ?? {}));
  const years = $derived(albumYears(wxBook, { ...albumCtx, sport: shown }));
  const cards = $derived(cardsById(wxBook, albumCtx));
  // the two newest years of the album stand open, every older year is one line to open (Noah «3a» 01.01.2027, like the list)
  const ALBUM_OPEN = 2;
  // «2026 · 4 new places»: the album files a place under the year of its first visit, the list counts «n new» the same way (Noah 01.01.2027)
  const cardWord = (n) => tn(n, '{n} new place', '{n} new places');
  // the «…» of a card: Change, and Delete with the question (a place has its visits) and Undo
  const verbsFor = (c) => ({
    rename: () => (sheet = { mode: 'edit', place: c.place }),
    remove: async () => {
      const before = book;
      const name = c.place.name;
      const answer = await askDelete({ title: t('Delete «{name}»?', { name }), text: tn(c.n, 'Its visit goes with it. The rides stay.', 'Its {n} visits go with it. The rides stay.') });
      if (answer !== 'delete') return;
      if (sel === c.place.id) sel = null;
      await deleteWithUndo({
        run: async () => {
          await db.settings.put({ key: GB_KEY, value: JSON.parse(JSON.stringify(removePlace(before, c.place.id))) });
          return before;
        },
        undo: (b) => db.settings.put({ key: GB_KEY, value: JSON.parse(JSON.stringify(b)) }),
        text: t('«{name}» removed', { name }),
        name,
        trash: false,
      });
    },
  });

  // a wide screen shows the newest place beside the list from the start
  $effect(() => {
    if (!sel && view === 'list' && groups[0]?.rows[0] && typeof matchMedia === 'function' && matchMedia('(min-width: 1000px)').matches) sel = groups[0].rows[0].place.id;
  });

  // the weather of every visit, fetched once (Noah «3a» 19.12.2026, docs/decisions/gipfelbuch-wetter.md): a new visit gets
  // it right after it is in the book, old ones a few at a time whenever the book is open; kept in its own record
  // 'gipfelbuch-wetter' beside the book, so the app never writes the book by itself
  let wxBusy = false;
  let wxRound = $state(0); // a finished round looks again (the next few visits of a long book)
  const wxAsked = new Set();
  $effect(() => {
    void wxRound;
    if (!data || wxBusy || !autoWxOn()) return;
    const list = visitsToFill(book, today, wxAsked, data.wx);
    if (!list.length) return;
    wxBusy = true;
    // every visit is asked only once while the page is open (the book shows the weather a moment after it is written;
    // a visit without an answer or the rest of a round without a connection waits for the next opening of the book)
    for (const { visit } of list) wxAsked.add(visit.id);
    fetchVisitWx(list, today)
      .then(async ({ found }) => {
        if (!found.size) return;
        // only the record of the weather is written, read fresh with the newest book (the book itself stays untouched)
        await db.transaction('rw', db.settings, async () => {
          const [row, wrow] = await Promise.all([db.settings.get(GB_KEY), db.settings.get(WX_KEY)]);
          await db.settings.put({ key: WX_KEY, value: JSON.parse(JSON.stringify(withVisitWx(wxMapOf(wrow?.value), found, bookOf(row?.value)))) });
        });
      })
      .catch(() => {})
      .finally(() => {
        wxBusy = false;
        wxRound += 1;
      });
  });

  const save = async (nb, text = '') => {
    const before = book;
    if (text) undo = { text, book: before };
    await db.settings.put({ key: GB_KEY, value: JSON.parse(JSON.stringify(nb)) }); // resolves to the key: a text the sheet would show as an error
  };
  const undoNow = async () => {
    if (!undo) return;
    await db.settings.put({ key: GB_KEY, value: JSON.parse(JSON.stringify(undo.book)) });
    if (undo.lists) await db.settings.put({ key: LISTS_KEY, value: JSON.parse(JSON.stringify(undo.lists)) });
    undo = null;
  };
  // the lists of the collections: changing them can be undone like the book
  const saveLists = async (nl, text = '') => {
    if (text) undo = { text, book, lists };
    await db.settings.put({ key: LISTS_KEY, value: JSON.parse(JSON.stringify(nl)) });
  };

  const dayWord = (day) => (day ? new Date(`${day}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', timeZone: 'UTC' }) : '');
  const dayLong = (day) => (day ? new Date(`${day}T12:00:00Z`).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '');
  const m = (v) => (v == null ? '–' : `${num(v)} m`);
  const sportName = (p) => (p.sport === 'other' && p.label ? p.label : t(sportOf(p.sport).name));
  const starText = (s) =>
    s.kind === 'pass2000' ? t('First pass over 2000 m') : s.kind === 'passes' ? t('{n} passes by bike', { n: s.n }) : s.kind === 'top' ? t('Highest point {year}', { year: s.year }) : t('5 new places in {year}', { year: s.year });
  const starShort = (s) => (s.kind === 'passes' ? t('{n}. pass', { n: s.n }) : s.kind === 'top' ? t('highest|gb') : s.kind === 'pass2000' ? t('first 2000 m') : t('5 new'));

  async function pick(id) {
    sel = id;
    await tick();
    if (typeof matchMedia === 'function' && !matchMedia('(min-width: 1000px)').matches) document.getElementById('gb-det')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  // a row stands for all rides over the same place (`more`): one tap handles them all
  const ridesOf = (s) => [s, ...(s.more ?? [])];
  const visitAgain = (s) => save(ridesOf(s).reduce((b, r) => addVisit(b, s.match, { day: r.day, ref: r.ref, hm: r.hm }), book), t('Visit added to {name}', { name: placeOf(s.match)?.name ?? '' }));
  const putAwayLow = () => {
    const items = lowOnes;
    if (!items.length) return;
    return save(items.reduce((b, s) => ridesOf(s).reduce((bb, r) => dismiss(bb, s.cat ? hitRef(r.ref, s.cat) : r.ref), b), book), tn(items.length, '{n} suggestion under {m} m put away', '{n} suggestions under {m} m put away', { m: num(limit) }));
  };
  // a top without a name: the nearest place of the catalogue, else the climb of the ride, else «Highest point of the ride»
  const hintOf = (s) => (s.cat ? '' : nearName(s, catalog) || s.name || '');
  const noPeak = (s) => save(ridesOf(s).reduce((b, r) => dismiss(b, s.cat ? hitRef(r.ref, s.cat) : r.ref), book), t('Suggestion put away'));
  // a place of the catalogue found on a ride has its name, height and position: one tap puts it in the book
  const withRides = (nb, more = []) => more.reduce((b, r) => addVisit(b, b.places.at(-1).id, { day: r.day, ref: r.ref, hm: r.hm }), nb);
  const addFound = (s) => {
    const nb = withRides(addPlace(book, { name: s.name, sport: s.sport, ele: s.ele, lat: s.lat, lon: s.lon }, { day: s.day, ref: s.ref, hm: s.hm }), s.more);
    sel = nb.places.at(-1).id;
    return save(nb, t('«{name}» is in the summit book', { name: s.name }));
  };
  // «I was there» in a collection: the sheet with name, height and position from the list, the day is asked
  const wasThere = (it) => (sheet = { mode: 'confirm', sugg: { name: it.name, sport: it.kind === 'pass' ? 'bike' : 'hike', ele: it.m ?? null, day: today, lat: it.lat ?? null, lon: it.lon ?? null, ref: 'hand', hm: null } });
  const hideColl = (c) => saveLists(setHidden(lists, c.id, true), t('«{name}» hidden', { name: t(c.name) }));
  const onlist = (v) => saveLists(saveList(lists, { id: listSheet.list?.id, name: v.name, items: v.items }), listSheet.list ? '' : t('List «{name}» added', { name: v.name }));
  const remove = (r) => {
    sel = null;
    save(removePlace(book, r.place.id), t('«{name}» removed', { name: r.place.name }));
  };

  function onsave(v) {
    const s = sheet;
    if (s.mode === 'edit') return save(editPlace(book, s.place.id, { name: v.name, sport: v.sport, ele: v.ele, label: v.label, note: v.note }));
    if (s.mode === 'visit') return save(addVisit(book, s.place.id, { day: v.day, ref: 'hand' }), t('Visit added to {name}', { name: s.place.name }));
    const src = s.sugg;
    const nb = withRides(addPlace(book, { ...v, lat: src?.lat ?? null, lon: src?.lon ?? null }, { day: v.day, ref: src?.ref ?? 'hand', hm: src?.hm ?? null }), src?.more);
    sel = nb.places.at(-1).id;
    return save(nb, t('«{name}» is in the summit book', { name: v.name }));
  }
  const sheetTitle = $derived(!sheet ? '' : sheet.mode === 'edit' ? t('Change place') : sheet.mode === 'visit' ? t('One more visit') : sheet.mode === 'confirm' ? t('Into the summit book') : t('Enter a place by hand'));
  const sheetPlace = $derived(
    !sheet ? {} : sheet.mode === 'confirm' ? { name: sheet.sugg.name, sport: sheet.sugg.sport, ele: sheet.sugg.ele, day: sheet.sugg.day } : sheet.place ? { ...sheet.place, day: today } : { sport: sport ?? 'bike' },
  );
</script>

<div class="hob gb">
  <header class="ph">
    <Crumb path={[{ href: '#/auswerten', label: t('Analysis|place') }]} here={t('Summit book')} />
    <PageHead title={t('Summit book')} text={t('Passes, summits and trails of every sport.')} />
  </header>
  {#if data && rows.length}
    <div class="tiles" data-core-line>
      <div><b class="num">{core.places}</b><small>{tn(core.places, 'place', 'places')}, {t('{n} new', { n: core.fresh })}</small></div>
      <div><b class="num">{core.top ? m(core.top.ele) : '–'}</b><small>{t('highest point {year}', { year: statYear })}</small></div>
      <div><b class="num">{core.hm ? num(core.hm) : '–'}</b><small>{t('Hm climbed in {year}', { year: statYear })}</small></div>
    </div>
  {/if}
  {#if data && rows.length}<div class="vw" data-gb-views><Seg label={t('View')} value={view} onchange={setView} options={views} /></div>{/if}

  {#if data}
    {#if counts.length > 1 && (view === 'list' || view === 'album')}
      <nav class="chips" aria-label={t('Filter by sport')}>
        <button type="button" class="chip" aria-pressed={!shown} onclick={() => (sport = null)}>{t('All')} · {rows.length}</button>
        {#each counts as s (s.key)}<button type="button" class="chip" aria-pressed={shown === s.key} onclick={() => (sport = shown === s.key ? null : s.key)} data-gb-chip={s.key}>{t(s.name)} · {s.n}</button>{/each}
      </nav>
    {/if}

    {#if undo}<p class="undo" role="status">{undo.text} <button type="button" class="link" onclick={undoNow}>{t('Undo')}</button></p>{/if}

    {#if sugg.length && (view === 'list' || view === 'album')}
      {#if rows.length}
        <button type="button" class="line" aria-expanded={foundOpen} onclick={() => (foundOpen = !foundOpen)} data-gb-found-line><i class="dot" aria-hidden="true"></i><span>{tn(sugg.length, '{n} suggestion from rides', '{n} suggestions from rides')}</span><em>{foundOpen ? t('Hide') : t('Look')} <ChevronRight size={16} aria-hidden="true" /></em></button>
      {/if}
      {#if foundOpen || !rows.length}
      <section class="gbc found" aria-labelledby="gb-found-h" data-gb-found>
        <h2 id="gb-found-h">{t('Found in your rides')}</h2>
        <p class="sub">{t('Passes and summits on your rides and tours, and the highest point of a ride. Confirm one with a tap, or put it away.')}</p>
        <ul>
          {#each sugg.slice(0, foundShown) as s (`${s.ref}|${s.cat ?? ""}`)}
            <li data-gb-sugg={s.ref}>
              <span class="ic" aria-hidden="true"><Mountain size={20} /></span>
              <span class="t"><b class="num">{s.cat ? `${s.name} · ${m(s.ele)}` : `${t('Highest point of the ride')} · ${m(s.ele)}`}</b><small>{[s.cat ? '' : t(sportOf(s.sport).name), hintOf(s) ? t('near {name}', { name: hintOf(s) }) : '', s.title ? `«${s.title}»` : '', dayWord(s.day), s.more?.length ? tn(s.more.length, 'and {n} more ride', 'and {n} more rides') : '', s.ref.startsWith('trip:') ? t('from the route of your tour') : '', s.cat && s.level === 'maybe' ? t('near the route, please check') : ''].filter(Boolean).join(' · ')}</small></span>
              <span class="acts">
                {#if s.match}<button type="button" class="btn sm hi" onclick={() => visitAgain(s)} data-gb-again>{t('Again at {name}', { name: placeOf(s.match)?.name ?? '' })}</button>
                {:else if s.cat}<button type="button" class="btn sm hi" onclick={() => addFound(s)} data-gb-add>{t('Into the summit book')}</button><button type="button" class="btn sm" onclick={() => (sheet = { mode: 'confirm', sugg: s })} data-gb-confirm>{t('Change')}</button>
                {:else}<button type="button" class="btn sm hi" onclick={() => (sheet = { mode: 'confirm', sugg: s })} data-gb-confirm>{t('Into the summit book')}</button>{/if}
                <button type="button" class="btn sm" onclick={() => noPeak(s)}>{s.cat ? t('Not there') : t('No summit')}</button>
              </span>
            </li>
          {/each}
        </ul>
        {#if sugg.length > foundShown}
          <p class="more" data-gb-more><button type="button" class="btn sm" onclick={() => (foundShown += FOUND_STEP)} data-gb-more-btn>{tn(Math.min(FOUND_STEP, sugg.length - foundShown), 'Show the next {n}|gb', 'Show the next {n}|gb')}</button><span class="sub">{tn(sugg.length - foundShown, '{n} more after these', '{n} more after these')}</span></p>
        {/if}
        {#if sugg.length >= 6}
          <div class="low" data-gb-low>
            <p class="sub">{t('Put away all that lie lower than:')}</p>
            <nav class="chips" aria-label={t('Height limit')}>
              {#each LIMITS as l (l)}<button type="button" class="chip" aria-pressed={limit === l} onclick={() => (limit = l)} data-gb-limit={l}>{t('under {m} m', { m: num(l) })}</button>{/each}
            </nav>
            <button type="button" class="btn sm" onclick={putAwayLow} disabled={!lowOnes.length} data-gb-low-btn>{t('Put away all under {m} m ({n})', { m: num(limit), n: lowOnes.length })}</button>
          </div>
        {/if}
      </section>
      {/if}
    {/if}

    {#if !rows.length}
      <section data-gb-empty>
        <Empty icon={Mountain} level={2} title={t('Your summit book is still empty')} text={t('Passes and summits come from your rides by themselves. You can also enter a place by hand, for every sport.')} action={{ label: t('Enter a place by hand'), onclick: () => (sheet = { mode: 'new' }) }} />
      </section>
    {:else if view === 'album'}
      <section class="alb" aria-label={t('Album|gb')} data-gb-album>
        {#each years as g, i (g.year)}
          {#if i < ALBUM_OPEN}
            <h2 class="yh" data-gb-album-year={g.year}>{g.year} <span class="sub num">· {cardWord(g.cards.length)}</span></h2>
            <Cols class="ac" min={168} gap="var(--sp-3)" rowGap="var(--sp-3)">{#each g.cards as c (c.place.id)}<AlbumKarte card={c} verbs={verbsFor(c)} />{/each}</Cols>
          {:else}
            <details class="yf" data-gb-album-fold={g.year}>
              <summary><h2 class="yh" data-gb-album-year={g.year}>{g.year} <span class="sub num">· {cardWord(g.cards.length)}</span></h2><ChevronRight class="chev" size={20} aria-hidden="true" /></summary>
              <Cols class="ac" min={168} gap="var(--sp-3)" rowGap="var(--sp-3)">{#each g.cards as c (c.place.id)}<AlbumKarte card={c} verbs={verbsFor(c)} />{/each}</Cols>
            </details>
          {/if}
        {/each}
      </section>
    {:else if view === 'list'}
      <div class="lay">
        <div class="col">
          {#each groups as g, i (g.year)}
            <details class="gbc yr" open={i === 0} data-gb-year={g.year}>
              <summary><b>{g.year}</b><small class="num">{tn(g.visits, '{n} visit', '{n} visits')} · {t('{n} new', { n: g.fresh })}</small><ChevronRight class="chev" size={20} aria-hidden="true" /></summary>
              <ul>
                {#each g.rows as r (r.place.id)}
                  {@const st = starsOfPlace(book, r.place.id)}
                  <li>
                    <button type="button" class="row" class:on={sel === r.place.id} aria-pressed={sel === r.place.id} onclick={() => pick(r.place.id)} data-gb-place={r.place.name}>
                      <span class="ic {isVelo(r.place.sport) ? 'pass' : 'top'}" aria-hidden="true">
                        {#if isVelo(r.place.sport)}<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18c4-1 6-5 9-11 3 6 5 10 9 11" /></svg>{:else}<Mountain size={16} />{/if}
                      </span>
                      <span class="t">
                        <b>{r.place.name}{#if r.firstEver}<i class="nd" aria-hidden="true"></i><span class="sr">{t('new|gb')}</span>{/if}{#each st.filter((x) => x.day.startsWith(g.year)) as x (x.id)}<i class="gbp star">★ {starShort(x)}</i>{/each}</b>
                        <small>{[sportName(r.place), r.n > 1 ? t('{n}×', { n: r.n }) : '', r.n > 1 ? t('last on {day}', { day: dayWord(r.visit.day) }) : dayWord(r.visit.day)].filter(Boolean).join(' · ')}</small>
                        {#if r.place.ele != null}<span class="hb" aria-hidden="true"><i style:width="{Math.min(100, (r.place.ele / 4000) * 100)}%"></i></span>{/if}
                      </span>
                      <span class="h"><b class="num">{m(r.place.ele)}</b><small>{t(placeWord(r.place))}</small></span>
                    </button>
                  </li>
                {/each}
              </ul>
            </details>
          {/each}
        </div>
        {#if picked}
          <aside class="gbc det" id="gb-det" aria-labelledby="gb-det-h" data-gb-detail>
            <h2 id="gb-det-h">{picked.place.name}</h2>
            <p class="sub">{[sportName(picked.place), t(placeWord(picked.place)), picked.place.ele != null ? m(picked.place.ele) : ''].filter(Boolean).join(' · ')}</p>
            <dl class="kv">
              <div><dt>{t('visits')}</dt><dd class="num">{picked.n}×</dd></div>
              <div><dt>{t('first time')}</dt><dd>{dayLong(picked.first)}</dd></div>
              <div><dt>{t('last time')}</dt><dd>{dayLong(picked.last)}</dd></div>
              <div><dt>{t('climbed')}</dt><dd class="num">{picked.visits.at(-1)?.hm != null ? `${num(picked.visits.at(-1).hm)} Hm` : '–'}</dd></div>
            </dl>
            {#if starsOfPlace(book, picked.place.id).length}
              <h3>{t('Milestones from here')}</h3>
              <ul class="stars">{#each starsOfPlace(book, picked.place.id) as s (s.id)}<li>★ {starText(s)}</li>{/each}</ul>
            {/if}
            {#if picked.place.note}<p class="note">{picked.place.note}</p>{/if}
            <h3>{t('Visits')}</h3>
            <ul class="vis">{#each [...picked.visits].reverse() as v (v.id)}<li>{dayLong(v.day)}{v.ref === 'hand' ? ` · ${t('by hand')}` : ''}{v.hm != null ? ` · ${num(v.hm)} Hm` : ''}</li>{/each}</ul>
            <p class="sub"><a href="#/flow/gipfelbuch/{encodeURIComponent(picked.place.id)}" data-gb-own>{t('Open the page of this place')}</a></p>
            <div class="acts">
              <button type="button" class="btn" onclick={() => (sheet = { mode: 'visit', place: picked.place })}><Plus size={16} aria-hidden="true" />{t('One more visit')}</button>
              <button type="button" class="btn" onclick={() => (sheet = { mode: 'edit', place: picked.place })} data-gb-edit>{t('Change')}</button>
              <button type="button" class="link" onclick={() => remove(picked)} data-gb-remove>{t('Remove')}</button>
            </div>
          </aside>
        {/if}
      </div>
    {/if}
    {#if rows.length && (view === 'list' || view === 'album') && next && (!shown || isVelo(shown))}
        <a class="line" href="#/flow/trophies?area=gipfelbuch" data-gb-next><i class="dot" aria-hidden="true"></i><span>{t('Next star: {n} passes by bike', { n: next.target })} · <span class="num">{t('{have} of {total}', { have: next.have, total: next.target })}</span></span><em>{t('Stars')} <ChevronRight size={16} aria-hidden="true" /></em></a>
    {/if}

    {#if (colls.length || hiddenColls.length) && (view === 'colls' || !rows.length)}
      <AlbumSeite {colls} {hiddenColls} {cards} {verbsFor} onthere={wasThere} onedit={(c) => (listSheet = { list: lists.own.find((l) => l.id === c.id) })} onhide={hideColl} onnew={() => (listSheet = { list: null })} onshow={(c) => saveLists(setHidden(lists, c.id, false))} />
    {/if}

    <!-- the way on at the end of every view (Sackgassen-Wächter): the stars with the showcase, else the map and New ground -->
    {#if stars.length && (view === 'list' || view === 'album')}<p class="sub foot" data-als-naechstes>{tn(stars.length, '{n} star from the summit book, also in the trophy showcase', '{n} stars from the summit book, also in the trophy showcase')} · <a href="#/flow/trophies?area=gipfelbuch">{t('Trophy showcase')}</a> · <a href="#/flow/gipfelbuch/karte">{t('Map')}</a></p>
    {:else}<p class="sub foot" data-als-naechstes>{t('Next:')} <a href="#/flow/gipfelbuch/karte">{t('Summit map')}</a> · <a href="#/neuland">{t('New ground')}</a></p>{/if}
  {/if}
</div>

{#if !data || rows.length}<MainBar main={{ label: t('Enter a place by hand'), onclick: () => (sheet = { mode: 'new' }), arrow: false }} />{/if}

{#if listSheet}
  {#key listSheet}
    <ListSheet list={listSheet.list} onsave={onlist} ondelete={listSheet.list ? () => saveLists(removeList(lists, listSheet.list.id), t('List «{name}» deleted', { name: listSheet.list.name })) : null} onclose={() => (listSheet = null)} />
  {/key}
{/if}

{#if sheet}
  {#key sheet}
    <PlaceSheet title={sheetTitle} hint={sheet.mode === 'confirm' ? t('Type the name of the pass or summit. Height and day come from the ride.') : ''} place={sheetPlace} withDay={sheet.mode !== 'edit'} others={data?.others ?? []} {onsave} onclose={() => (sheet = null)} />
  {/key}
{/if}

<style>
  .alb {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    min-width: 0;
  }
  .yh {
    margin: var(--sp-2) 0 0;
  }
  .yh .sub {
    font-weight: 400;
  }
  /* an older year of the album: one line to open, like a year of the list */
  .yf {
    border-top: 1px solid var(--line);
  }
  .yf summary {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    min-height: var(--row-m);
    list-style: none;
    cursor: pointer;
  }
  .yf summary::-webkit-details-marker {
    display: none;
  }
  .yf summary .yh {
    margin: 0;
  }
  .yf summary :global(.chev) {
    flex: none;
    margin-left: auto;
    color: var(--ink-3);
    transition: transform 0.15s;
  }
  .yf[open] summary :global(.chev) {
    transform: rotate(90deg);
  }
  .yf[open] > :global(.ac) {
    margin-bottom: var(--sp-3);
  }
  /* the cards of a row are as tall as the tallest one, so the lower edges are even (a stamp makes a card taller) */
  .alb :global(.ac) {
    align-items: stretch;
  }
  .hob {
    display: flex;
    flex-direction: column;
    gap: var(--sp-4);
    max-width: 1240px;
    margin: 0 auto;
    min-width: 0;
  }
  .hob :global(.pagehead) {
    margin: 0;
  }
  .ph {
    display: flex;
    flex-direction: column;
    gap: var(--sp-1);
  }
  h2 {
    margin: 0;
    font: 600 var(--fs-sub) / 1.3 var(--font-body);
    overflow-wrap: break-word;
  }
  h3 {
    margin: var(--sp-3) 0 var(--sp-1);
    font: 600 var(--fs-card) / 1.3 var(--font-body);
  }
  .sub {
    margin: 2px 0 0;
    color: var(--ink-3);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .chips {
    display: flex;
    gap: var(--sp-2);
    overflow-x: auto;
    min-width: 0;
    padding-bottom: 2px;
  }
  .chip {
    flex: none;
    min-height: var(--tap);
    padding: 6px 14px;
    border: 1px solid var(--line-strong);
    border-radius: var(--r-pill);
    background: var(--paper);
    color: var(--ink);
    font: 500 var(--fs-small) / 1.3 var(--font-body);
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--sp-2);
  }
  .tiles div {
    min-width: 0;
    padding: var(--sp-3);
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--paper);
  }
  .tiles b {
    display: block;
    font: 600 var(--fs-sub) / 1.2 var(--font-body);
    overflow-wrap: break-word;
  }
  .tiles small {
    display: block;
    margin-top: 2px;
    color: var(--ink-3);
    font-size: var(--fs-tiny);
    line-height: 1.3;
  }
  /* a phone: the three numbers are one quiet row of three columns, number above its words, no boxes, so the album is on the
     first screen and the row reads in order (Noah «2a» 01.01.2027, «Zahlenzeile geordnet» 01.01.2027) */
  @media (max-width: 640px) {
    .tiles {
      display: flex;
      justify-content: space-between;
      gap: 0;
      padding: 0 var(--sp-1);
    }
    .tiles div {
      flex: 0 1 auto;
      padding: 0 var(--sp-3);
      border: 0;
      border-left: 1px solid var(--line);
      border-radius: 0;
      background: none;
    }
    .tiles div:first-child {
      padding-left: 0;
      border-left: 0;
    }
    .tiles div:last-child {
      padding-right: 0;
    }
  }
  .vw {
    min-width: 0;
  }
  .line {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    width: 100%;
    min-height: var(--tap);
    padding: var(--sp-1) var(--sp-4);
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--paper);
    color: var(--ink);
    font: inherit;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
  }
  .line .dot {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: var(--r-pill);
    background: var(--warn);
  }
  .line span {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .line em {
    display: inline-flex;
    flex: none;
    align-items: center;
    color: var(--accent);
    font: 600 var(--fs-small) / 1.3 var(--font-body);
    font-style: normal;
  }
  .hb {
    display: block;
    height: 4px;
    margin-top: 6px;
    border-radius: 2px;
    background: var(--line);
    overflow: hidden;
  }
  .hb i {
    display: block;
    height: 100%;
    border-radius: 2px;
    background: var(--accent);
  }
  .nd {
    display: inline-block;
    width: 8px;
    height: 8px;
    margin-left: 8px;
    border-radius: var(--r-pill);
    background: var(--accent);
    vertical-align: 1px;
  }
  .undo {
    margin: 0;
    overflow-wrap: break-word;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .link {
    min-height: var(--tap);
    padding: 0 4px;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }
  .gbc {
    margin: 0;
    border: 1px solid var(--line);
    border-radius: 12px;
    background: var(--paper);
  }
  .more,
  .low .sub {
    flex: 1 0 100%;
    margin: 0;
  }
  .low {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
    margin: 12px 0 0;
  }
  .found,
  .det {
    padding: var(--sp-4);
  }
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .found ul {
    margin-top: var(--sp-2);
  }
  .found li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2) var(--sp-3);
    padding: var(--sp-2) 0;
    border-top: 1px solid var(--line);
  }
  .found .t {
    flex: 1 1 180px;
    min-width: 0;
  }
  .t b {
    display: block;
    font-weight: 500;
    overflow-wrap: break-word;
  }
  .t small {
    display: block;
    color: var(--ink-3);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
    align-items: center;
  }
  .ic {
    display: grid;
    flex: none;
    place-items: center;
    width: 34px;
    height: 34px;
    border-radius: var(--r-2);
    background: var(--paper-2);
    color: var(--ink-2);
  }
  .ic.pass {
    background: var(--ok-soft);
    color: var(--ok);
  }
  .ic.top {
    background: var(--warn-soft);
    color: var(--warn);
  }
  .lay {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-5);
    align-items: start;
  }
  @media (min-width: 1000px) {
    .lay {
      grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
    }
    .det {
      position: sticky;
      top: calc(env(safe-area-inset-top, 0px) + 16px);
    }
  }
  .col {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    min-width: 0;
  }
  .yr summary {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    min-height: var(--row-m);
    padding: var(--sp-2) var(--sp-4);
    list-style: none;
    cursor: pointer;
  }
  .yr summary::-webkit-details-marker {
    display: none;
  }
  .yr summary small {
    margin-left: auto;
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
  .yr summary :global(.chev) {
    flex: none;
    color: var(--ink-3);
    transition: transform 0.15s;
  }
  .yr[open] summary :global(.chev) {
    transform: rotate(90deg);
  }
  .row {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    width: 100%;
    min-height: var(--row);
    padding: var(--sp-2) var(--sp-4);
    border: 0;
    border-top: 1px solid var(--line);
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .row.on {
    background: var(--paper-2);
  }
  .row .t {
    flex: 1;
    min-width: 0;
  }
  .h {
    flex: none;
    text-align: right;
    white-space: nowrap;
  }
  .h b {
    display: block;
    font: 600 var(--fs-body) / 1.2 var(--font-body);
  }
  .h small {
    color: var(--ink-3);
    font-size: var(--fs-tiny);
  }
  .gbp {
    display: inline-block;
    margin-left: 6px;
    padding: 1px 8px;
    border-radius: var(--r-pill);
    font: 500 var(--fs-label) / 1.5 var(--font-body);
    font-style: normal;
    white-space: nowrap;
    vertical-align: 1px;
  }
  .gbp.star {
    background: var(--warn-soft);
    color: var(--warn);
  }
  .kv {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--sp-2);
    margin: var(--sp-3) 0 0;
  }
  .kv div {
    padding: var(--sp-2) var(--sp-3);
    border-radius: 8px;
    background: var(--paper-2);
  }
  .kv dt {
    color: var(--ink-3);
    font-size: var(--fs-label);
  }
  .kv dd {
    margin: 0;
    font-weight: 600;
  }
  .stars {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
  }
  .stars li {
    padding: 4px 10px;
    border-radius: 8px;
    background: var(--warn-soft);
    font-size: var(--fs-small);
  }
  .vis li {
    padding: 4px 0;
    border-top: 1px solid var(--line);
    font-size: var(--fs-small);
  }
  .note {
    margin: var(--sp-2) 0 0;
    color: var(--ink-2);
    overflow-wrap: break-word;
  }
  .det .acts {
    margin-top: var(--sp-3);
  }
  .det .btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .foot a {
    color: var(--ink);
  }
</style>
