<script>
  /**
   * «Für dich» on Hören › Audiobooks (Hörbuch-Idee 4, Noah 22.12.2026): a shelf of books like the ones you liked (same author, same voice,
   * same kind), learnt from your thumbs up and your heard books (fuerdich.js). It stands only when there is something to learn from; a cover
   * opens the book's window. st: the state of Hören; lang: the language of the page; onopen(b): opens the window.
   */
  import { untrack } from 'svelte';
  import { WifiOff } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import Section from '../ui/Section.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import Empty from '../ui/Empty.svelte';
  import BuchKachel from './BuchKachel.svelte';
  import { seedsOf, tasteKey } from './fuerdich.js';
  import { artOf } from './katalog.js';

  let { st, lang, onopen, onfind } = $props();

  const seeds = $derived(seedsOf(st));
  const key = $derived(tasteKey(st, lang));
  let shelf = $state.raw(null); // null: loading
  let stale = $state(false);
  let failed = $state(false);
  let asked = '';
  async function load(k, force = false) {
    asked = k;
    failed = false;
    try {
      const { forYou } = await import('./fuerdich-api.js');
      const r = await forYou(st, lang, { force });
      if (asked !== k) return;
      shelf = r.books;
      stale = r.stale;
    } catch {
      if (asked === k) failed = true;
    }
  }
  $effect(() => {
    const k = key;
    const on = seeds.length > 0;
    untrack(() => {
      if (on && k !== asked) load(k);
    });
  });

  const why = (b) =>
    b.why?.k === 'author' ? t('By {name}', { name: b.why.name }) : b.why?.k === 'reader' ? t('Read by {name}', { name: b.why.name }) : b.why?.k === 'kind' && artOf(b.why.id) ? t('Like your {kind}', { kind: t(artOf(b.why.id).name) }) : '';
  const sub = $derived(seeds.length === 1 ? t('Like «{what}»', { what: seeds[0].title }) : t('Like your thumbs up and heard books'));
</script>

{#if seeds.length && !(failed && !shelf)}
  <div class="fy" data-books-foryou>
    <Section title={t('For you')} {sub}>
      {#if stale}<p class="quiet" data-books-foryou-stale><WifiOff size={14} aria-hidden="true" /> {t('No connection. These are the suggestions from the last time.')}</p>{/if}
      {#if !shelf}
        <Skeleton kind="list" rows={1} />
      {:else if shelf.length}
        <ul class="rail">
          {#each shelf as b (b.id)}<BuchKachel {b} note={why(b)} {onopen} />{/each}
        </ul>
      {:else}
        <Empty size="klein" text={t('Nothing like your books found yet. A thumb up on another heard book gives new suggestions.')} action={{ label: t('Find a book'), onclick: onfind }} />
      {/if}
    </Section>
  </div>
{/if}

<style>
  /* a grid item of the page: the rail scrolls inside instead of widening the page */
  .fy {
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
  .quiet {
    display: flex;
    align-items: center;
    gap: var(--sp-1);
    margin: 0 0 var(--sp-2);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
