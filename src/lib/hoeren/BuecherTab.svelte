<script module>
  import { START_FILTERS } from './katalog.js';
  // the filters stay while the app is open (back from another tab, the list is as you left it)
  const kept = $state({ f: START_FILTERS, typed: '' });
</script>

<script>
  /**
   * «Hörbücher» on Hören as a big page (Noah 19.12.2026 «3a und weiter ausbauen»; 21.12.2026 «hörbücher ausbauen … riesige auswahl,
   * filtermöglichkeiten», answer «1-5a»): the whole free LibriVox shelf of the Internet Archive, played chapter by chapter in the player of Hören.
   * On top the search (title, author or voice) and the chosen filters as chips; then «Go on listening» and «My audiobooks»; then the filters
   * (computer: a column left; phone: one closed line), the shelves by kind (only when nothing is filtered; a cover opens the book's window,
   * BuchInfo) and the list with «Load more»; at the
   * end links to more free listening (ARD, SRF, Deutschlandfunk). With a tour within a week, a shelf «Fits your tour …» stands on top (idea 1,
   * answer 1b: books about as long as the ride, long ones «Enough for n rides»; tourbuch.js) and the book's window offers «Save for the tour». Rules: katalog.js, buecher.js; the archive: katalog-api.js, buecher-api.js.
   * st: the state of Hören (stateOf); onput(next): saves it; this part offers the Undo.
   */
  import { untrack } from 'svelte';
  import { liveQuery } from 'dexie';
  import { Search, WifiOff, X, ExternalLink } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn } from '../i18n.svelte.js';
  import { cols } from '../media.svelte.js';
  import Section from '../ui/Section.svelte';
  import Btn from '../ui/Btn.svelte';
  import Empty from '../ui/Empty.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import BookRow from './BookRow.svelte';
  import BuchKachel from './BuchKachel.svelte';
  import BuchFilter from './BuchFilter.svelte';
  import BuchInfo from './BuchInfo.svelte';
  import { lengthOf } from './hoeren.js';
  import { BOOKPOS_KEY, goingOn, isMyBook, withBook, cleanWords } from './buecher.js';
  import { PAGE_SHELVES, MORE_LINKS, artOf, langOf, sortOf, filtersOf, isFiltered, fitsLength, chipsOf, withoutChip } from './katalog.js';
  import { loadMore, catalogShelves } from './katalog-api.js';
  import { localDay } from '../localday.js';
  import { hoursOf as rideHoursOf } from '../situation.js';
  import { rideMinutes } from './fahrt.js';
  import { tourSoon, artForTrip, rankForRide } from './tourbuch.js';
  import { tourDayText, rideNoteText } from './tourbuch-text.js';

  let { st, onput } = $props();

  const posQ = liveQuery(async () => (await db.meta.get(BOOKPOS_KEY))?.value ?? {});
  const pos = $derived($posQ ?? {});
  const going = $derived(goingOn(pos));
  const mine = $derived(st.books ?? []);
  const atOf = (id) => Number(pos?.[id]?.ch) || 0;

  // «Hörbuch für die Tour»: the next tour within a week, its riding time and its day
  const today = localDay();
  const tripsQ = liveQuery(() => db.trips.toArray());
  const tour = $derived(tourSoon($tripsQ ?? [], today));
  const ride = $derived(tour ? { min: rideMinutes(rideHoursOf(tour)), day: tourDayText(tour.startDate, today) } : null);
  const tourBooks = $derived(tour && shelves ? rankForRide(shelves[artForTrip(tour)] ?? [], ride.min).filter((b) => b.min > 0) : []);

  const f = $derived(kept.f);
  const filtered = $derived(isFiltered(f));
  const setF = (next) => (kept.f = filtersOf(next));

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
    untrack(() => {
      shelves = null;
      loadShelves(lang);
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
  $effect(() => {
    JSON.stringify(f);
    untrack(() => {
      list = EMPTY;
      more(true);
    });
  });
  const shown = $derived(list.books.filter((b) => fitsLength(b, f.len)));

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
  const star = (b, on) => change(withBook(st, b, on), on ? t('«{what}» is now under My audiobooks.', { what: b.title }) : t('«{what}» is no longer under My audiobooks.', { what: b.title }));

  const langName = $derived(f.lang === 'all' ? t('in all languages') : t('in {lang}', { lang: t(langOf(f.lang).name) }));
  const listSub = $derived(
    f.len
      ? t(list.done ? '{n} fitting · {total} {lang} without the length' : '{n} fitting so far · {total} {lang} without the length', { n: shown.length, total: list.total, lang: langName })
      : `${tn(list.total, '{n} audiobook', '{n} audiobooks')} ${langName} · ${t(sortOf(f.sort).name)}`,
  );
</script>

{#snippet rows(books, attr, withMenu = false)}
  <ul class="card slist" {...{ [attr]: '' }}>
    {#each books as b (b.id)}
      <BookRow {b} mine={isMyBook(st, b.id)} onstar={star} at={atOf(b.id)} verbs={withMenu ? { remove: () => change(withBook(st, b, false), t('«{what}» is no longer under My audiobooks.', { what: b.title })) } : null} />
    {/each}
  </ul>
{/snippet}

<div class="books" data-hoeren-books>
  <form class="find" role="search" onsubmit={search}>
    <input type="search" bind:this={field} bind:value={kept.typed} placeholder={t('Title, author or voice')} aria-label={t('Search audiobooks')} enterkeyhint="search" maxlength="60" data-books-q />
    <Btn icon={Search} label={t('Search')} explain={t('Searches the free audiobooks of LibriVox; only the words go out')} onclick={search} disabled={!cleanWords(kept.typed) && !f.q} data-books-search />
  </form>
  {#if filtered}
    <div class="chosen" data-books-chosen>
      {#each chipsOf(f) as c (c.key)}
        <button type="button" class="cchip" onclick={() => dropChip(c.key)} aria-label={t('Remove the filter «{what}»', { what: c.text ?? t(c.name) })} data-books-chip={c.key}>{c.text ? `«${c.text}»` : t(c.name)} <X size={14} aria-hidden="true" /></button>
      {/each}
      <Btn kind="quiet" label={t('Show all')} explain={t('Removes the search and the filters')} onclick={reset} data-books-reset />
    </div>
  {/if}

  {#if !filtered && tourBooks.length}
    <div data-books-tour>
      <Section title={t('Fits your tour {day}', { day: ride.day })} sub={t('About {time} riding · books about as long, long ones last for several rides', { time: lengthOf(ride.min) })}>
        <ul class="rail">
          {#each tourBooks as b (b.id)}<BuchKachel {b} note={rideNoteText(b.min, ride.min)} onopen={(x) => (info = x)} />{/each}
        </ul>
      </Section>
    </div>
  {/if}

  {#if going.length}
    <Section title={t('Go on listening')} sub={t('The chapter you are at stays on this device')}>
      {@render rows(going.map((g) => mine.find((b) => b.id === g.id) ?? { ...g, min: 0 }), 'data-books-going')}
    </Section>
  {/if}

  {#if mine.length}
    <Section title={t('My audiobooks')} sub={tn(mine.length, '{n} audiobook', '{n} audiobooks')}>
      {@render rows(mine, 'data-books-mine', true)}
    </Section>
  {/if}

  <div class="kat" class:two={cols.matches} data-books-catalog>
    {#if cols.matches}<BuchFilter {f} onchange={setF} side />{/if}
    <div class="main">
      {#if !cols.matches}<BuchFilter {f} onchange={setF} />{/if}

      {#if !filtered && !(shelvesFailed && !shelves)}
        {#if !shelves}
          <Skeleton kind="list" rows={2} />
        {:else}
          {#if stale}<p class="quiet" data-books-stale><WifiOff size={14} aria-hidden="true" /> {t('No connection. These are the audiobooks from the last time.')}</p>{/if}
          {#each PAGE_SHELVES as id (id)}
            {@const books = shelves[id] ?? []}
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
        <Section title={filtered ? t('Found') : t('All audiobooks')} sub={list.page ? listSub : ''}>
          {#if failed && !list.books.length}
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

  <p class="quiet">{t('Read by LibriVox volunteers, free of copyright, from the Internet Archive (archive.org). Only your search words go out.')}</p>
</div>

<style>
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
