<script>
  /**
   * «Hörbücher» big page: one book on a shelf (cover, title, author and length). A tap opens the book's window first (Noah 21.12.2026, card
   * «Erst Kapitel und Info»: BuchInfo.svelte with text, chapters and «Listen»). The sign on the cover shows when it plays.
   * b: { id, title, author, min }; onopen(b); note: a short line under it (the tour shelf: «About one ride», «Enough for 3 rides»);
   * place: the tour shelf found it by the place of the tour (fuerdich.js; only marks it for the tests).
   */
  import { Play, Pause } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { pl } from './player.svelte.js';
  import { hoursOf } from './buecher.js';
  import Cover from './BuchCover.svelte';

  let { b, onopen, note = '', place = false } = $props();
  const on = $derived(pl.e?.book === b.id);
  const playing = $derived(on && pl.playing);
</script>

<li class="kach" data-shelf-book={b.id} data-on={on ? '' : undefined} data-shelf-place={place ? '' : undefined}>
  <button type="button" class="kb" onclick={() => onopen(b)} aria-label={t('«{what}»: chapters and info', { what: b.title })} data-explain={t('Shows what the book is about and its chapters; «Listen» plays it')}>
    <span class="kc">
      <Cover id={b.id} size={120} />
      {#if on}<span class="kp" aria-hidden="true">{#if playing}<Pause size={16} />{:else}<Play size={16} />{/if}</span>{/if}
    </span>
    <b class="kt">{b.title}</b>
    <small class="ka">{[b.author, hoursOf(b.min)].filter(Boolean).join(' · ')}</small>
    {#if note}<small class="kn" data-shelf-note>{note}</small>{/if}
  </button>
</li>

<style>
  .kach {
    display: grid;
    align-content: start;
    gap: var(--sp-1);
    width: 120px;
    flex: none;
    scroll-snap-align: start;
  }
  .kb {
    display: grid;
    gap: var(--sp-1);
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .kc {
    position: relative;
    display: block;
  }
  .kach[data-on] .kc {
    outline: 3px solid var(--hi);
    outline-offset: 2px;
    border-radius: var(--r-2);
  }
  .kp {
    position: absolute;
    right: var(--sp-1);
    bottom: var(--sp-1);
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: var(--hi);
    color: var(--hi-ink);
    box-shadow: var(--shadow-1);
  }
  .kt {
    font-size: var(--fs-small);
    line-height: 1.25;
    overflow-wrap: break-word;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .kn {
    color: var(--accent-ink, var(--brand));
    font-size: var(--fs-tiny);
    font-weight: 600;
  }
  .ka {
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
</style>
