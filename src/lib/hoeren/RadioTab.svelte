<script module>
  import { START_FILTERS } from './radio-katalog.js';
  // the filters stay while the app is open (back from another tab, the list is as you left it)
  const kept = $state({ f: START_FILTERS, typed: '' });
</script>

<script>
  /**
   * «Radio» on Hören (Noah 19.12.2026 «1a»): radio stations live in the player of Hören, in the background too, with the sleep timer.
   * «My stations» (the ones you starred; Change the name and Delete with Undo in their «…»), the start list «Stations for you» (SRF, Radio Swiss
   * Pop/Classic/Jazz, Deutschlandfunk) and «All stations» of the open directory Radio Browser (Noah 21.12.2026, answer c): searched by name and
   * filtered by country (Switzerland at the start), language and kind, 24 at a time with «Load more» (only the word and the filters go out; the
   * filters: computer a column left, phone one closed line). A search word puts the list right under the search field. A stream of the
   * start list that does not play is looked up once by its name in the directory (radio-api.js). Rules: radio.js, radio-katalog.js.
   * «Catch up on shows» (RadioSendungen.svelte) lists shows of SRF and Deutschlandfunk and opens the show's window of Podcasts (onshow).
   * st: the state of Hören (stateOf); onput(next): saves it; this part offers the Undo.
   */
  import { untrack } from 'svelte';
  import { Search, WifiOff, X } from '@lucide/svelte';
  import { t, tn } from '../i18n.svelte.js';
  import { cols } from '../media.svelte.js';
  import Section from '../ui/Section.svelte';
  import Btn from '../ui/Btn.svelte';
  import Empty from '../ui/Empty.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import RenameSheet from '../ui/RenameSheet.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import StationRow from './StationRow.svelte';
  import { START_STATIONS, uniqueStations, isMine, withStation, withStationRenamed, NAME_MAX, startStation } from './radio.js';
  import { loadMore, streamFor } from './radio-api.js';
  import RadioFilter from './RadioFilter.svelte';
  import RadioSendungen from './RadioSendungen.svelte';
  import { START_FILTERS as START, cleanWord, filtersOf, isFiltered, chipsOf, withoutChip, countryOf, sortOf } from './radio-katalog.js';
  import { pl, restream } from './player.svelte.js';

  let { st, onput, onshow } = $props();

  const mine = $derived(st.stations ?? []);
  const f = $derived(kept.f);
  const filtered = $derived(isFiltered(f));
  const setF = (next) => (kept.f = filtersOf(next));
  let field = $state(null);
  const toField = () => { field?.focus(); field?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  let renaming = $state(null);

  async function change(next, text) {
    const before = JSON.parse(JSON.stringify(st));
    await onput(next);
    offerDone(text, () => onput(before));
  }
  const star = (s, on) => change(withStation(st, s, on), on ? t('«{what}» is now under My stations.', { what: s.name }) : t('«{what}» is no longer under My stations.', { what: s.name }));

  function search(ev) {
    ev?.preventDefault();
    const word = cleanWord(kept.typed);
    if (word.length === 1) return;
    setF({ ...f, q: word });
  }
  function dropChip(key) {
    if (key === 'q') kept.typed = '';
    setF(withoutChip(f, key));
  }
  function reset() {
    kept.typed = '';
    setF({ ...START, sort: f.sort });
  }

  // the list: a new choice starts it again; «Load more» adds a page
  const EMPTY = { stations: [], offset: 0, done: false };
  let list = $state.raw(EMPTY);
  let first = $state(true); // the first page of this choice is on its way
  let busy = $state(false);
  let failed = $state(false);
  let ask = 0;
  async function more(reset = false) {
    const mine = ++ask;
    busy = true;
    failed = false;
    try {
      const next = await loadMore(f, reset ? EMPTY : list);
      if (mine === ask) list = next;
    } catch {
      if (mine === ask) failed = true;
    } finally {
      if (mine === ask) (busy = false), (first = false);
    }
  }
  $effect(() => {
    JSON.stringify(f);
    untrack(() => {
      list = EMPTY;
      first = true;
      more(true);
    });
  });

  // a station of the start list that does not play: ask the directory once for its current stream
  const tried = new Set();
  $effect(() => {
    const e = pl.e;
    if (!pl.failed || !e?.live || tried.has(e.id)) return;
    tried.add(e.id);
    const s0 = startStation(e.station);
    streamFor(s0?.q ?? e.title).then((url) => {
      if (url && url !== e.audio && pl.e?.id === e.id) restream(url);
    });
  });

  // nothing twice (impeccable 29.12.2026 F2): the start list above is not repeated in «All stations», and a station in two sound formats stands once
  const stations = $derived(uniqueStations(list.stations, f.q ? [] : START_STATIONS.map((s) => s.name)));
  const showOf = (s) => (s.note ? t(s.note) : s.info || t('Radio live'));
</script>

{#snippet catalog()}
  <div class="kat" class:two={cols.matches} data-radio-catalog>
    {#if cols.matches}<RadioFilter {f} onchange={setF} side />{/if}
    <div class="main">
      {#if !cols.matches}<RadioFilter {f} onchange={setF} />{/if}
      {#if filtered}
        <div class="chosen" data-radio-chosen>
          {#each chipsOf(f) as c (c.key)}
            <button type="button" class="cchip" onclick={() => dropChip(c.key)} aria-label={t('Remove the filter «{what}»', { what: c.text ?? t(c.name) })} data-radio-chip={c.key}>{c.text ? `«${c.text}»` : t(c.name)} <X size={14} aria-hidden="true" /></button>
          {/each}
          <Btn kind="quiet" label={t('Show all')} explain={t('Removes the search and the filters')} onclick={reset} data-radio-reset />
        </div>
      {/if}
      <div data-radio-all>
        <Section title={filtered ? t('Found') : t('All stations')} sub={list.stations.length ? `${tn(list.stations.length, '{n} station|radio', '{n} stations|radio')} · ${t(countryOf(f.country).name)} · ${t(sortOf(f.sort).name)}` : ''}>
          {#if failed && !list.stations.length}
            <p class="quiet" role="alert" data-radio-failed><WifiOff size={14} aria-hidden="true" /> {t('The station directory does not answer right now. Probably there is no connection.')}</p>
            <Btn label={t('Try again')} explain={t('Asks the station directory again')} onclick={() => more(true)} />
          {:else if first}
            <Skeleton kind="list" rows={5} />
          {:else if stations.length}
            <ul class="card slist" data-radio-list>
              {#each stations as s (s.id)}<StationRow {s} show={showOf(s)} mine={isMine(st, s.id)} onstar={star} />{/each}
            </ul>
            {#if !list.done}
              <div class="more">
                <Btn label={busy ? t('Loading …') : t('Load more')} explain={t('Shows more stations of this list')} onclick={() => more()} disabled={busy} data-radio-more />
                {#if failed}<p class="quiet" role="alert">{t('No more could be loaded. Probably there is no connection.')}</p>{/if}
              </div>
            {/if}
          {:else}
            <Empty size="klein" text={f.q ? t('No station with a safe stream found. Try another word.') : t('No station with these filters. Try fewer filters or another country.')} action={f.q ? { label: t('Search again'), onclick: toField } : { label: t('Show all'), onclick: reset }} />
          {/if}
        </Section>
      </div>
    </div>
  </div>
{/snippet}

<div class="radio" data-hoeren-radio>
  <form class="find" role="search" onsubmit={search}>
    <input type="search" bind:this={field} bind:value={kept.typed} placeholder={t('Search stations')} aria-label={t('Search stations')} enterkeyhint="search" maxlength="60" data-radio-q />
    <Btn icon={Search} label={t('Search')} explain={t('Searches the open station directory; only the word goes out')} onclick={search} disabled={cleanWord(kept.typed).length < 2 && !f.q} data-radio-search />
  </form>
  {#if f.q}{@render catalog()}{/if}

  {#if mine.length}
    <Section title={t('My stations')} sub={tn(mine.length, '{n} station|radio', '{n} stations|radio')}>
      <ul class="card slist" data-radio-mine>
        {#each mine as s (s.id)}
          <StationRow
            {s}
            show={showOf(startStation(s.id) ?? s)}
            mine
            onstar={star}
            verbs={{ rename: () => (renaming = s), remove: () => change(withStation(st, s, false), t('«{what}» is no longer under My stations.', { what: s.name })) }}
          />
        {/each}
      </ul>
    </Section>
  {/if}

  <Section title={t('Stations for you')} sub={t('Public radio from Switzerland and Germany')}>
    <ul class="card slist" data-radio-start>
      {#each START_STATIONS as s (s.id)}<StationRow {s} show={t(s.note)} mine={isMine(st, s.id)} onstar={star} />{/each}
    </ul>
  </Section>

  {#if onshow}<RadioSendungen {onshow} />{/if}

  {#if !f.q}{@render catalog()}{/if}

  <p class="quiet">{t('The stream comes straight from the station. The list asks the open directory radio-browser.info; only the word and the filters you choose go out.')}</p>
</div>

{#if renaming}
  <RenameSheet
    kicker={t('My stations')}
    title={t('Rename station')}
    value={renaming.name}
    hint={t('The stream stays as it is.')}
    max={NAME_MAX}
    onsave={(n) => {
      const name = n.trim();
      if (!name) return t('The station needs a name.');
      change(withStationRenamed(st, renaming.id, name), t('Station renamed to «{name}».', { name }));
    }}
    onclose={() => (renaming = null)}
  />
{/if}

<style>
  .radio {
    display: grid;
    gap: var(--sp-4);
  }
  .find {
    display: flex;
    gap: var(--sp-2);
  }
  .radio > *,
  .main > * {
    min-width: 0;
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
  .quiet {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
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
  .more {
    display: grid;
    justify-items: center;
    gap: var(--sp-2);
    margin-top: var(--sp-3);
  }
</style>
