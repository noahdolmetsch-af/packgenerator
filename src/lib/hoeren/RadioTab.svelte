<script>
  /**
   * «Radio» on Hören (Noah 19.12.2026 «1a»): radio stations live in the player of Hören, in the background too, with the sleep timer.
   * «My stations» (the ones you starred; Change the name and Delete with Undo in their «…»), the start list «Stations for you» (SRF, Radio Swiss
   * Pop/Classic/Jazz, Deutschlandfunk) and «Search stations» in the open directory Radio Browser (only the search word goes out). A stream of the
   * start list that does not play is looked up once by its name in the directory (radio-api.js). Rules: radio.js.
   * st: the state of Hören (stateOf); onput(next): saves it; this part offers the Undo.
   */
  import { Search, WifiOff } from '@lucide/svelte';
  import { t, tn } from '../i18n.svelte.js';
  import Section from '../ui/Section.svelte';
  import Btn from '../ui/Btn.svelte';
  import Empty from '../ui/Empty.svelte';
  import RenameSheet from '../ui/RenameSheet.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import StationRow from './StationRow.svelte';
  import { START_STATIONS, isMine, withStation, withStationRenamed, NAME_MAX, startStation } from './radio.js';
  import { searchStations, streamFor } from './radio-api.js';
  import { pl, restream } from './player.svelte.js';

  let { st, onput } = $props();

  const mine = $derived(st.stations ?? []);
  let q = $state('');
  let asked = $state('');
  let found = $state.raw(null);
  let busy = $state(false);
  let failed = $state(false);
  let field = $state(null);
  const toField = () => { field?.focus(); field?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  let renaming = $state(null);

  async function change(next, text) {
    const before = JSON.parse(JSON.stringify(st));
    await onput(next);
    offerDone(text, () => onput(before));
  }
  const star = (s, on) => change(withStation(st, s, on), on ? t('«{what}» is now under My stations.', { what: s.name }) : t('«{what}» is no longer under My stations.', { what: s.name }));

  async function search(ev) {
    ev?.preventDefault();
    const word = q.trim();
    if (word.length < 2) return;
    busy = true;
    failed = false;
    asked = word;
    try {
      found = await searchStations(word);
    } catch {
      found = null;
      failed = true;
    } finally {
      busy = false;
    }
  }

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

  const showOf = (s) => (s.note ? t(s.note) : s.info || t('Radio live'));
</script>

<div class="radio" data-hoeren-radio>
  <form class="find" role="search" onsubmit={search}>
    <input type="search" bind:this={field} bind:value={q} placeholder={t('Search stations, e.g. Jazz or Radio 24')} aria-label={t('Search stations')} enterkeyhint="search" maxlength="60" data-radio-q />
    <Btn icon={Search} label={busy ? t('Searching …') : t('Search')} explain={t('Searches the open station directory; only the word goes out')} onclick={search} disabled={busy || q.trim().length < 2} data-radio-search />
  </form>

  {#if failed}
    <p class="quiet" role="alert" data-radio-failed><WifiOff size={14} aria-hidden="true" /> {t('The station directory does not answer right now. Probably there is no connection.')}</p>
  {:else if found}
    <Section title={t('Stations for «{q}»', { q: asked })} sub={tn(found.length, '{n} station|radio', '{n} stations|radio')}>
      {#if found.length}
        <ul class="card slist" data-radio-found>
          {#each found as s (s.id)}<StationRow {s} show={showOf(s)} mine={isMine(st, s.id)} onstar={star} />{/each}
        </ul>
      {:else}
        <Empty size="klein" text={t('No station with a safe stream found. Try another word.')} action={{ label: t('Search again'), onclick: toField }} />
      {/if}
    </Section>
  {/if}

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

  <p class="quiet">{t('The stream comes straight from the station. A search asks the open directory radio-browser.info; only the word you type goes out.')}</p>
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
  .radio > * {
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
</style>
