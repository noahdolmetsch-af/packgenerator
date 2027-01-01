<script module>
  import { START_FILTERS } from './katalog.js';
  // the filters stay while the app is open (back from another tab, the list is as you left it)
  const kept = $state({ f: START_FILTERS, typed: '' });
</script>

<script>
  /**
   * «Hörbücher» on Hören as a big page (Noah 19.12.2026 «3a und weiter ausbauen»; 21.12.2026 «hörbücher ausbauen … riesige auswahl,
   * filtermöglichkeiten», answer «1-5a»): the whole free LibriVox shelf of the Internet Archive, played chapter by chapter in the player of Hören.
   * On top the search (title, author or voice) and the chosen filters as chips; then the shelf «My bookshelf» with three compartments
   * («Listening», «Want to hear», «Heard»; Hörbuch-Idee 2, Noah 22.12.2026, regal.js) and one line for the year; then the filters
   * (computer: a column left; phone: one closed line), the shelves by kind (only when nothing is filtered; a cover opens the book's window,
   * BuchInfo) and the list with «Load more»; at the
   * end links to more free listening (ARD, SRF, Deutschlandfunk). With a tour within a week, a shelf «Fits your tour …» stands on top (idea 1,
   * answer 1b: books about as long as the ride, long ones «Enough for n rides»; tourbuch.js; idea 4: books about the place of the tour first,
   * fuerdich.js) and the book's window offers «Save for the tour». Under the shelf «For you» (idea 4, FuerDich.svelte): books like your liked ones. Rules: katalog.js, buecher.js; the archive: katalog-api.js, buecher-api.js.
   * More sources (Noah 21.12.2026, package E): a row «Audiobooks · Radio plays · Children and sleep · Old Time Radio» under the search chooses
   * where the list comes from (quellen.js). Old Time Radio is the same archive with the same rows and chapters; the radio plays of the stations
   * (SRF, ARD, Deutschlandfunk, Ö1) and the children's and sleep stories are podcast episodes of Apple's free directory (hoerspiel-api.js), shown
   * with the episode rows of the page (`epRows`) and played in the same player. Only LibriVox has the shelves on top.
   * st: the state of Hören (stateOf); onput(next): saves it; this part offers the Undo; epRows: the page's snippet for a list of episodes.
   */
  import { untrack } from 'svelte';
  import { liveQuery } from 'dexie';
  import { Search, WifiOff, X, ExternalLink } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn } from '../i18n.svelte.js';
  import { cols } from '../media.svelte.js';
  import Section from '../ui/Section.svelte';
  import ChipChoice from '../ui/ChipChoice.svelte';
  import Btn from '../ui/Btn.svelte';
  import Empty from '../ui/Empty.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import BookRow from './BookRow.svelte';
  import BuchKachel from './BuchKachel.svelte';
  import BuchFilter from './BuchFilter.svelte';
  import BuchInfo from './BuchInfo.svelte';
  import FuerDich from './FuerDich.svelte';
  import { lengthOf } from './hoeren.js';
  import { BOOKPOS_KEY, goingOn, isMyBook, withBook, cleanWords, hoursOf } from './buecher.js';
  import { shelvesOf, firstShelf, withDone, withWant, withThumb, yearOf } from './regal.js';
  import { PAGE_SHELVES, PAGE_ROWS, MORE_LINKS, artOf, langOf, sortOf, filtersOf, isFiltered, fitsLength, chipsOf, withoutChip } from './katalog.js';
  import { QUELLEN, quelleOf, isPodcastSrc } from './quellen.js';
  import { loadMore, catalogShelves } from './katalog-api.js';
  import { playsFor } from './hoerspiel-api.js';
  import { localDay } from '../localday.js';
  import { hoursOf as rideHoursOf } from '../situation.js';
  import { rideMinutes } from './fahrt.js';
  import { tourSoon, artForTrip, rankForRide } from './tourbuch.js';
  import { tourDayText, rideNoteText } from './tourbuch-text.js';
  import { placeWords, tourWords, placeOrder, placeFirst } from './fuerdich.js';

  let { st, onput, epRows = null } = $props();

  const posQ = liveQuery(async () => (await db.meta.get(BOOKPOS_KEY))?.value ?? {});
  const pos = $derived($posQ ?? {});
  const atOf = (id) => Number(pos?.[id]?.ch) || 0;

  // «My bookshelf»: three compartments and the line for the year
  const sh = $derived(shelvesOf(st, pos, goingOn(pos, 20)));
  const onShelf = $derived(sh.going.length + sh.want.length + sh.done.length);
  let fach = $state(null);
  const fachOn = $derived(fach ?? firstShelf(sh));
  const FACH = { going: 'Listening', want: 'Want to hear', done: 'Heard' };
  const year = Number(localDay().slice(0, 4));
  const yearLine = $derived.by(() => {
    const y = yearOf(st, year);
    if (y.n) return tn(y.n, '{year}: {n} book heard', '{year}: {n} books heard', { year }) + (y.known && y.min ? ` · ${hoursOf(y.min)}` : '');
    const prev = yearOf(st, year - 1);
    if (prev.n) return tn(prev.n, '{year}: none heard yet · {prev}: {n} book', '{year}: none heard yet · {prev}: {n} books', { year, prev: year - 1 });
    return tn(onShelf, '{n} audiobook', '{n} audiobooks');
  });
  const toCatalog = () => document.querySelector('[data-books-catalog]')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  async function dropGoing(b) {
    const before = (await db.meta.get(BOOKPOS_KEY))?.value ?? {};
    const { [b.id]: _gone, ...rest } = before;
    await db.meta.put({ key: BOOKPOS_KEY, value: rest });
    offerDone(t('«{what}» is no longer under «Listening».', { what: b.title }), () => db.meta.put({ key: BOOKPOS_KEY, value: before }));
  }
  // back to «Want to hear»: to hear it again from the start, so the old place in the book goes too (else it would stand under «Listening»)
  async function toWant(b) {
    const before = JSON.parse(JSON.stringify(st));
    const posBefore = (await db.meta.get(BOOKPOS_KEY))?.value ?? {};
    const { [b.id]: _gone, ...rest } = posBefore;
    await db.meta.put({ key: BOOKPOS_KEY, value: rest });
    await onput(withWant(st, b));
    offerDone(t('«{what}» is now under «Want to hear».', { what: b.title }), async () => {
      await db.meta.put({ key: BOOKPOS_KEY, value: posBefore });
      await onput(before);
    });
  }
  const toDone = (b) => change(withDone(st, b, localDay()), t('«{what}» is now under «Heard».', { what: b.title }));
  const VERBS = {
    going: (b) => ({ move: { run: () => toDone(b), explain: 'To «Heard»' }, remove: { run: () => dropGoing(b), explain: 'Away from «Listening», the place in the book goes' } }),
    want: (b) => ({ move: { run: () => toDone(b), explain: 'To «Heard»' }, remove: () => change(withBook(st, b, false), t('«{what}» is no longer on your shelf.', { what: b.title })) }),
    done: (b) => ({ move: { run: () => toWant(b), explain: 'Back to «Want to hear», to hear it again from the start' }, remove: () => change(withBook(st, b, false), t('«{what}» is no longer on your shelf.', { what: b.title })) }),
  };
  const thumb = (b, v) => onput(withThumb(st, b.id, v));

  // «Hörbuch für die Tour»: the next tour within a week, its riding time and its day
  const today = localDay();
  const tripsQ = liveQuery(() => db.trips.toArray());
  const tour = $derived(tourSoon($tripsQ ?? [], today));
  const ride = $derived(tour ? { min: rideMinutes(rideHoursOf(tour)), day: tourDayText(tour.startDate, today) } : null);
  // idea 4 «Ort zuerst, dann Art»: books about the place of the tour first, then the kind of the tour fills the shelf (fuerdich.js)
  const place = $derived(tour ? tourWords(tour, f.lang) : []);
  let placeHits = $state.raw([]);
  let placeAsked = '';
  $effect(() => {
    const k = f.src === 'librivox' && place.length ? `${f.lang}|${place.join(' ')}` : '';
    untrack(() => {
      if (k === placeAsked) return;
      placeAsked = k;
      placeHits = [];
      if (!k) return;
      const words = place;
      import('./fuerdich-api.js')
        .then(({ placeBooks }) => placeBooks(words, f.lang))
        .then((books) => placeAsked === k && (placeHits = books))
        .catch(() => {});
    });
  });
  const tourBooks = $derived(
    tour && shelves && f.src === 'librivox'
      ? placeFirst(placeOrder(rankForRide(placeHits, ride.min), placeWords(tour)), rankForRide(shelves[artForTrip(tour)] ?? [], ride.min))
          .filter((b) => b.min > 0)
          .slice(0, 12)
      : [],
  );
  const tourSub = $derived(
    tourBooks.some((b) => b.place)
      ? t('About {time} riding · first books about «{place}», then {kind}', { time: lengthOf(ride.min), place: place.join(', '), kind: t(artOf(artForTrip(tour)).name) })
      : t('About {time} riding · books about as long, long ones last for several rides', { time: ride ? lengthOf(ride.min) : '' }),
  );

  const f = $derived(kept.f);
  const filtered = $derived(isFiltered(f));
  const podcast = $derived(isPodcastSrc(f.src));
  const quelle = $derived(quelleOf(f.src));
  const setF = (next) => (kept.f = filtersOf(next));
  // a new source starts its own rows from the beginning (a kind of one source means nothing in another)
  const setSrc = (v) => setF({ ...f, src: v, art: '', len: '' });

  // the shelves of the chosen language (a day on this device)
  let shelves = $state.raw(null);
  let stale = $state(false);
  let shelvesFailed = $state(false);
  let shelvesLang = '';
  async function loadShelves(lang, force = false) {
    shelvesFailed = false;
    shelvesLang = lang;
    try {
      const r = await catalogShelves(lang, { force });
      if (shelvesLang !== lang) return;
      shelves = r.byShelf;
      stale = r.stale;
    } catch {
      if (shelvesLang === lang) shelvesFailed = true;
    }
  }
  $effect(() => {
    const lang = f.lang;
    const on = f.src === 'librivox';
    untrack(() => {
      shelves = null;
      if (on) loadShelves(lang);
    });
  });

  // the list: a new choice starts it again; «Load more» adds a page (with a length, as many as it takes)
  const EMPTY = { books: [], page: 0, total: 0, done: false };
  let list = $state.raw(EMPTY);
  let busy = $state(false);
  let failed = $state(false);
  let ask = 0;
  async function more(reset = false) {
    const mineAsk = ++ask;
    busy = true;
    failed = false;
    try {
      const next = await loadMore(f, reset ? EMPTY : list);
      if (mineAsk === ask) list = next;
    } catch {
      if (mineAsk === ask) failed = true;
    } finally {
      if (mineAsk === ask) busy = false;
    }
  }
  // the radio plays and stories: the episodes of the directory for the filters, shown PAGE_ROWS at a time
  let plays = $state.raw({ eps: [], ready: false });
  let playsStale = $state(false);
  let playN = $state(PAGE_ROWS);
  let playsAsk = 0;
  async function loadPlays(force = false) {
    const mineAsk = ++playsAsk;
    busy = true;
    failed = false;
    try {
      const r = await playsFor(f, { force });
      if (mineAsk !== playsAsk) return;
      plays = { eps: r.eps, ready: true };
      playsStale = r.stale;
    } catch {
      if (mineAsk === playsAsk) (failed = true), (plays = { eps: [], ready: false });
    } finally {
      if (mineAsk === playsAsk) busy = false;
    }
  }
  $effect(() => {
    JSON.stringify(f);
    untrack(() => {
      list = EMPTY;
      plays = { eps: [], ready: false };
      playsStale = false;
      playN = PAGE_ROWS;
      if (isPodcastSrc(f.src)) loadPlays();
      else more(true);
    });
  });
  // «Nothing twice on one page» (impeccable 29.12.2026 F2, Noah «2a»): a book that stands in «Fits your tour» or in a shelf above
  // does not come again in the next shelf or in «All audiobooks» (only without search and filters: there the list is the answer)
  const plain = $derived(!filtered && f.src === 'librivox');
  const aboveTour = $derived(new Set(plain ? tourBooks.map((b) => b.id) : []));
  const shelfBooks = $derived.by(() => {
    const seen = new Set(aboveTour);
    const out = {};
    for (const id of PAGE_SHELVES) {
      out[id] = (shelves?.[id] ?? []).filter((b) => !seen.has(b.id));
      for (const b of out[id]) seen.add(b.id);
    }
    return out;
  });
  const aboveAll = $derived(plain && shelves ? new Set([...aboveTour, ...Object.values(shelfBooks).flat().map((b) => b.id)]) : new Set());
  const shown = $derived(list.books.filter((b) => fitsLength(b, f.len) && !aboveAll.has(b.id)));
  // everything of this page stands above already: the next page is fetched by itself, not an empty list with a button
  $effect(() => {
    if (plain && list.page && list.books.length && !shown.length && !list.done && !busy) untrack(() => more());
  });
  const fitPlays = $derived(plays.eps.filter((e) => fitsLength(e, f.len)));

  let field = $state(null);
  const toField = () => { field?.focus(); field?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  function search(ev) {
    ev?.preventDefault();
    setF({ ...f, q: kept.typed.trim() });
  }
  function dropChip(key) {
    if (key === 'q') kept.typed = '';
    setF(withoutChip(f, key));
  }
  function reset() {
    kept.typed = '';
    setF({ ...f, q: '', art: '', len: '' });
  }

  async function change(next, text) {
    const before = JSON.parse(JSON.stringify(st));
    await onput(next);
    offerDone(text, () => onput(before));
  }
  let info = $state.raw(null); // the book whose window is open (a tap on a cover)
  const star = (b, on) => change(withBook(st, b, on), on ? t('«{what}» is now under «Want to hear».', { what: b.title }) : t('«{what}» is no longer on your shelf.', { what: b.title }));

  const NOTE = {
    librivox: 'Read by LibriVox volunteers, free of copyright, from the Internet Archive (archive.org). Only your search words go out.',
    otr: 'Old Time Radio: English radio shows of the 1930s to 1960s, free of copyright, from the Internet Archive (archive.org). Only your search words go out.',
    hoerspiel: 'Radio plays of the stations as podcast episodes from the free podcast directory of Apple; the sound comes from the servers of the stations. Only your search words go out.',
    kinder: 'Stories and radio plays as podcast episodes from the free podcast directory of Apple; the sound comes from the servers of their makers. Only your search words go out.',
  };
  const playsSub = $derived(`${tn(fitPlays.length, '{n} episode', '{n} episodes')} · ${t('Newest first')}`);
  const langName = $derived(f.lang === 'all' ? t('in all languages') : t('in {lang}', { lang: t(langOf(f.lang).name) }));
  const listSub = $derived(
    f.src === 'otr'
      ? `${tn(list.total, '{n} radio show', '{n} radio shows')} · ${t(sortOf(f.sort).name)}`
      : f.len
      ? t(list.done ? '{n} fitting · {total} {lang} without the length' : '{n} fitting so far · {total} {lang} without the length', { n: shown.length, total: list.total, lang: langName })
      : `${tn(list.total, '{n} audiobook', '{n} audiobooks')} ${langName} · ${t(sortOf(f.sort).name)}`,
  );
</script>

{#snippet rows(books, attr)}
  <ul class="card slist" {...{ [attr]: '' }}>
    {#each books as b (b.id)}
      <BookRow {b} mine={isMyBook(st, b.id)} onstar={star} at={atOf(b.id)} />
    {/each}
  </ul>
{/snippet}

<div class="books" data-hoeren-books>
  <form class="find" role="search" onsubmit={search}>
    <input type="search" bind:this={field} bind:value={kept.typed} placeholder={t('Title, author or voice')} aria-label={t('Search audiobooks')} enterkeyhint="search" maxlength="60" data-books-q />
    <Btn icon={Search} label={t('Search')} explain={t('Searches the free audiobooks of LibriVox; only the words go out')} onclick={search} disabled={!cleanWords(kept.typed) && !f.q} data-books-search />
  </form>
  <div class="src" data-books-filter="src">
    <ChipChoice aria-label={t('Source')} options={QUELLEN.map((q) => ({ value: q.id, label: t(q.name) }))} value={f.src} onchange={setSrc} />
  </div>
  {#if filtered}
    <div class="chosen" data-books-chosen>
      {#each chipsOf(f) as c (c.key)}
        <button type="button" class="cchip" onclick={() => dropChip(c.key)} aria-label={t('Remove the filter «{what}»', { what: c.text ?? t(c.name) })} data-books-chip={c.key}>{c.text ? `«${c.text}»` : t(c.name)} <X size={14} aria-hidden="true" /></button>
      {/each}
      <Btn kind="quiet" label={t('Show all')} explain={t('Removes the search and the filters')} onclick={reset} data-books-reset />
    </div>
  {/if}

  {#if !filtered && f.src === 'librivox' && tourBooks.length}
    <div data-books-tour>
      <Section title={t('Fits your tour {day}', { day: ride.day })} sub={tourSub}>
        <ul class="rail">
          {#each tourBooks as b (b.id)}<BuchKachel {b} note={rideNoteText(b.min, ride.min)} onopen={(x) => (info = x)} place={b.place} />{/each}
        </ul>
      </Section>
    </div>
  {/if}

  {#if onShelf}
    <div data-books-regal>
      <Section title={t('My bookshelf')} sub={yearLine}>
        <div class="fach" data-books-fach>
          <ChipChoice aria-label={t('Compartment of the shelf')} options={['going', 'want', 'done'].map((k) => ({ value: k, label: `${t(FACH[k])} ${sh[k].length}` }))} value={fachOn} onchange={(v) => (fach = v)} />
        </div>
        {#if sh[fachOn].length}
          <ul class="card slist" data-books-shelf-list={fachOn}>
            {#each sh[fachOn] as b (b.id)}
              {@const v = VERBS[fachOn](b)}
              <BookRow {b} mine={isMyBook(st, b.id)} onstar={star} at={atOf(b.id)} verbs={v} thumb={fachOn === 'done' ? (b.thumb ?? 0) : undefined} onthumb={fachOn === 'done' ? thumb : null} />
            {/each}
          </ul>
        {:else if fachOn === 'going'}
          <Empty size="klein" text={t('No book started. «Listen» on a book starts it; it then stands here, at the chapter where you are.')} action={sh.want.length ? { label: t('Want to hear'), onclick: () => (fach = 'want') } : { label: t('Find a book'), onclick: toCatalog }} />
        {:else if fachOn === 'want'}
          <Empty size="klein" text={t('The star on a book puts it here, to hear later.')} action={{ label: t('Find a book'), onclick: toCatalog }} />
        {:else}
          <Empty size="klein" text={t('After its last chapter a book comes here by itself. Then a thumb up or down is enough.')} action={{ label: t('Listening'), onclick: () => (fach = 'going') }} />
        {/if}
      </Section>
    </div>
  {/if}

  {#if !filtered && f.src === 'librivox'}<FuerDich {st} lang={f.lang} onopen={(x) => (info = x)} onfind={toCatalog} />{/if}

  <div class="kat" class:two={cols.matches} data-books-catalog>
    {#if cols.matches}<BuchFilter {f} onchange={setF} side />{/if}
    <div class="main">
      {#if !cols.matches}<BuchFilter {f} onchange={setF} />{/if}

      {#if f.src === 'librivox' && !filtered && !(shelvesFailed && !shelves)}
        {#if !shelves}
          <Skeleton kind="list" rows={2} />
        {:else}
          {#if stale}<p class="quiet" data-books-stale><WifiOff size={14} aria-hidden="true" /> {t('No connection. These are the audiobooks from the last time.')}</p>{/if}
          {#each PAGE_SHELVES as id (id)}
            {@const books = shelfBooks[id] ?? []}
            {#if books.length}
              <div data-books-shelf={id}>
                <Section title={t(artOf(id).name)} sub={t('Popular {lang}', { lang: langName })}>
                  {#snippet more()}<button type="button" class="all" onclick={() => setF({ ...f, art: id })} data-books-shelf-all={id}>{t('Show all')}</button>{/snippet}
                  <ul class="rail">
                    {#each books as b (b.id)}<BuchKachel {b} onopen={(x) => (info = x)} />{/each}
                  </ul>
                </Section>
              </div>
            {/if}
          {/each}
        {/if}
      {/if}

      <div data-books-all>
        <Section title={filtered ? t('Found') : t(quelle.all)} sub={podcast ? (plays.ready ? playsSub : '') : list.page ? listSub : ''}>
          {#if podcast}
            {#if playsStale}<p class="quiet" data-books-stale><WifiOff size={14} aria-hidden="true" /> {t('No connection. These are the episodes from the last time.')}</p>{/if}
            {#if failed && !plays.ready}
              <Empty icon={WifiOff} text={t('The radio plays could not be loaded. Probably there is no connection right now.')} action={{ label: t('Try again'), onclick: () => loadPlays(true) }} />
            {:else if !plays.ready}
              <Skeleton kind="list" rows={5} />
            {:else if fitPlays.length}
              <div data-books-plays>{@render epRows?.(fitPlays.slice(0, playN))}</div>
              {#if playN < fitPlays.length}
                <div class="more">
                  <Btn label={t('Load more')} explain={t('Shows more episodes of this list')} onclick={() => (playN += PAGE_ROWS)} data-books-more />
                </div>
              {/if}
            {:else}
              <Empty size="klein" text={f.q ? t('No radio play found. Try another word or fewer filters.') : t('No radio play with these filters. Try fewer filters.')} action={f.q ? { label: t('Search again'), onclick: toField } : { label: t('Show all'), onclick: reset }} />
            {/if}
          {:else if failed && !list.books.length}
            <Empty icon={WifiOff} text={t('The audiobooks could not be loaded. Probably there is no connection right now.')} action={{ label: t('Try again'), onclick: () => more(true) }} />
          {:else if !list.page}
            <Skeleton kind="list" rows={5} />
          {:else if shown.length}
            {@render rows(shown, 'data-books-list')}
            {#if !list.done}
              <div class="more">
                <Btn label={busy ? t('Loading …') : t('Load more')} explain={t('Shows more audiobooks of this list')} onclick={() => more()} disabled={busy} data-books-more />
                {#if failed}<p class="quiet" role="alert">{t('No more could be loaded. Probably there is no connection.')}</p>{/if}
              </div>
            {/if}
          {:else if busy}
            <Skeleton kind="list" rows={3} />
          {:else if !list.done}
            <Empty size="klein" text={t('None of the audiobooks checked so far has this length.')} action={{ label: t('Search on'), onclick: () => more() }} />
          {:else}
            <Empty size="klein" text={f.q ? t('No audiobook found. Try another word, another language or fewer filters.') : t('No audiobook with these filters. Try fewer filters or another language.')} action={f.q ? { label: t('Search again'), onclick: toField } : { label: t('Show all'), onclick: reset }} />
          {/if}
        </Section>
      </div>
    </div>
  </div>

  <Section title={t('More free listening')} sub={t('Opens in a new tab')}>
    <ul class="card slist" data-books-links>
      {#each MORE_LINKS as l (l.id)}
        <li><a class="srow" href={l.url} target="_blank" rel="noopener noreferrer" data-books-link={l.id}><span class="sm"><b>{t(l.name)}</b><small>{t(l.note)}</small></span><ExternalLink size={16} aria-hidden="true" /></a></li>
      {/each}
    </ul>
  </Section>

  {#if info}<BuchInfo b={info} at={atOf(info.id)} mine={isMyBook(st, info.id)} {ride} onstar={star} onclose={() => (info = null)} />{/if}

  <p class="quiet" data-books-note>{t(NOTE[f.src] ?? NOTE.librivox)}</p>
</div>

<style>
  /* chips in one line, swiped sideways: no lonely chip in a second row (impeccable 29.12.2026 F5) */
  @media (max-width: 719px) {
    .src :global(.chipc) {
      flex-wrap: nowrap;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .src :global(.chipc-c) {
      flex: none;
      padding-inline: 10px;
    }
  }
  .books {
    display: grid;
    gap: var(--sp-4);
  }
  .books > *,
  .main > * {
    min-width: 0;
  }
  .find {
    display: flex;
    gap: var(--sp-2);
  }
  .find input {
    flex: 1 1 0;
    width: 0;
    min-width: 0;
    min-height: var(--tap);
    padding: 0 var(--sp-3);
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--paper);
    color: var(--ink);
    font: inherit;
  }
  .src {
    min-width: 0;
  }
  .chosen {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2);
  }
  .cchip {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-1);
    min-height: var(--tap-sq);
    padding: 0 var(--sp-3);
    border: 1px solid var(--hi);
    border-radius: var(--r-pill);
    background: var(--hi-soft);
    color: var(--ink);
    font: 500 var(--fs-small) / 1.25 var(--font-body);
    cursor: pointer;
  }
  .kat {
    display: grid;
    gap: var(--sp-4);
  }
  .kat.two {
    grid-template-columns: minmax(240px, 300px) minmax(0, 1fr);
    align-items: start;
  }
  .kat.two > :global(.side) {
    position: sticky;
    top: var(--sp-4);
  }
  .main {
    display: grid;
    gap: var(--sp-4);
    min-width: 0;
  }
  .rail {
    display: flex;
    gap: var(--sp-3);
    margin: 0;
    padding: 0 0 var(--sp-2);
    list-style: none;
    overflow-x: auto;
    scroll-snap-type: x proximity;
    overscroll-behavior-x: contain;
  }
  .all {
    padding: 0;
    border: 0;
    background: none;
    color: var(--accent);
    font: inherit;
    font-size: var(--fs-small);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .more {
    display: grid;
    justify-items: center;
    gap: var(--sp-2);
    margin-top: var(--sp-3);
  }
  .quiet {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
