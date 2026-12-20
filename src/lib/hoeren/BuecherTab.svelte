<script>
  /**
   * «Hörbücher» on Hören (Noah 19.12.2026 «3a und weiter ausbauen»): free audiobooks of LibriVox, played chapter by chapter in the player of
   * Hören. On top the search (title or author, German or English); then «Go on listening» (the books you are in, the chapter you are at),
   * «My audiobooks» (starred; Delete with Undo in their «…») and the shelves «Popular in German», «Adventure and travel», «In English: adventure».
   * Rules: buecher.js; the archive: buecher-api.js.
   * st: the state of Hören (stateOf); onput(next): saves it; this part offers the Undo.
   */
  import { untrack } from 'svelte';
  import { liveQuery } from 'dexie';
  import { Search, WifiOff } from '@lucide/svelte';
  import { db } from '../db.js';
  import { t, tn } from '../i18n.svelte.js';
  import { phone } from '../media.svelte.js';
  import Section from '../ui/Section.svelte';
  import Btn from '../ui/Btn.svelte';
  import Seg from '../ui/Seg.svelte';
  import Empty from '../ui/Empty.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import BookRow from './BookRow.svelte';
  import { BOOK_SHELVES, BOOKPOS_KEY, goingOn, isMyBook, withBook, searchQuery } from './buecher.js';
  import { bookShelves, findBooks } from './buecher-api.js';

  let { st, onput } = $props();

  const posQ = liveQuery(async () => (await db.meta.get(BOOKPOS_KEY))?.value ?? {});
  const pos = $derived($posQ ?? {});
  const going = $derived(goingOn(pos));
  const mine = $derived(st.books ?? []);
  const atOf = (id) => Number(pos?.[id]?.ch) || 0;

  let shelves = $state.raw(null);
  let stale = $state(false);
  let failed = $state(false);
  async function loadShelves(force = false) {
    failed = false;
    try {
      const r = await bookShelves({ force });
      shelves = r.byShelf;
      stale = r.stale;
    } catch {
      failed = true;
    }
  }
  $effect(() => {
    untrack(() => loadShelves(false));
  });

  let q = $state('');
  let lang = $state('deu');
  let asked = $state('');
  let found = $state.raw(null);
  let busy = $state(false);
  let searchFailed = $state(false);
  let field = $state(null);
  const toField = () => { field?.focus(); field?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  async function search(ev) {
    ev?.preventDefault();
    const query = searchQuery(q);
    if (!query) return;
    busy = true;
    searchFailed = false;
    asked = q.trim();
    try {
      found = await findBooks(query, lang);
    } catch {
      found = null;
      searchFailed = true;
    } finally {
      busy = false;
    }
  }

  async function change(next, text) {
    const before = JSON.parse(JSON.stringify(st));
    await onput(next);
    offerDone(text, () => onput(before));
  }
  const star = (b, on) => change(withBook(st, b, on), on ? t('«{what}» is now under My audiobooks.', { what: b.title }) : t('«{what}» is no longer under My audiobooks.', { what: b.title }));
</script>

{#snippet list(books, attr, withMenu = false)}
  <ul class="card slist" {...{ [attr]: '' }}>
    {#each books as b (b.id)}
      <BookRow {b} mine={isMyBook(st, b.id)} onstar={star} at={atOf(b.id)} verbs={withMenu ? { remove: () => change(withBook(st, b, false), t('«{what}» is no longer under My audiobooks.', { what: b.title })) } : null} />
    {/each}
  </ul>
{/snippet}

<div class="books" data-hoeren-books>
  <form class="find" role="search" onsubmit={search}>
    <input type="search" bind:this={field} bind:value={q} placeholder={t('Title or author, e.g. Jules Verne')} aria-label={t('Search audiobooks')} enterkeyhint="search" maxlength="60" data-books-q />
    <Btn icon={Search} label={busy ? t('Searching …') : t('Search')} explain={t('Searches the free audiobooks of LibriVox; only the words go out')} onclick={search} disabled={busy || !searchQuery(q)} data-books-search />
  </form>
  <Seg small options={[{ key: 'deu', name: t('German') }, { key: 'eng', name: t('English') }]} value={lang} onchange={(v) => (lang = v)} label={t('Language of the audiobooks')} full={false} />

  {#if searchFailed}
    <p class="quiet" role="alert" data-books-failed><WifiOff size={14} aria-hidden="true" /> {t('The archive does not answer right now. Probably there is no connection.')}</p>
  {:else if found}
    <Section title={t('Audiobooks for «{q}»', { q: asked })} sub={tn(found.length, '{n} audiobook', '{n} audiobooks')}>
      {#if found.length}{@render list(found, 'data-books-found')}{:else}<Empty size="klein" text={t('No audiobook found. Try another word or the other language.')} action={{ label: t('Search again'), onclick: toField }} />{/if}
    </Section>
  {/if}

  {#if going.length}
    <Section title={t('Go on listening')} sub={t('The chapter you are at stays on this device')}>
      {@render list(going.map((g) => mine.find((b) => b.id === g.id) ?? { ...g, min: 0 }), 'data-books-going')}
    </Section>
  {/if}

  {#if mine.length}
    <Section title={t('My audiobooks')} sub={tn(mine.length, '{n} audiobook', '{n} audiobooks')}>
      {@render list(mine, 'data-books-mine', true)}
    </Section>
  {/if}

  {#if failed && !shelves}
    <Empty icon={WifiOff} text={t('The audiobooks could not be loaded. Probably there is no connection right now.')} action={{ label: t('Try again'), onclick: () => loadShelves(true) }} />
  {:else if !shelves}
    <Skeleton kind="list" rows={5} />
  {:else}
    {#if stale}<p class="quiet" data-books-stale><WifiOff size={14} aria-hidden="true" /> {t('No connection. These are the audiobooks from the last time.')}</p>{/if}
    {#each BOOK_SHELVES as s, i (s.id)}
      {@const books = shelves[s.id] ?? []}
      {#if books.length}
        <div data-books-shelf={s.id}>
          <Section title={t(s.name)} sub={tn(books.length, '{n} audiobook', '{n} audiobooks')} fold={phone.matches && i >= 1} count={books.length}>
            {@render list(books, 'data-books-list')}
          </Section>
        </div>
      {/if}
    {/each}
  {/if}

  <p class="quiet">{t('Read by LibriVox volunteers, free of copyright, from the Internet Archive (archive.org). Only your search words go out.')}</p>
</div>

<style>
  .books {
    display: grid;
    gap: var(--sp-4);
  }
  .books > * {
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
  .quiet {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
