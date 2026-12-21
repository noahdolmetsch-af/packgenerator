<script>
  /**
   * «Hörbücher» big page: one book on a shelf (cover, title, author and length). A tap plays it in the player of Hören, from the chapter where
   * you stopped (like «Listen» in a row); the round sign on the cover says so. b: { id, title, author, min }; at: the chapter you are at (or 0).
   */
  import { Play, Pause, Loader } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { pl, play } from './player.svelte.js';
  import { hoursOf } from './buecher.js';
  import { bookItems } from './buecher-api.js';
  import Cover from './BuchCover.svelte';

  let { b, at = 0 } = $props();
  let busy = $state(false);
  let failed = $state(false);
  const on = $derived(pl.e?.book === b.id);
  const playing = $derived(on && pl.playing);

  async function listen() {
    if (on) return play(pl.e);
    busy = true;
    failed = false;
    try {
      const list = await bookItems(b);
      if (!list.length) return (failed = true);
      play(list[Math.min(Math.max(1, at || 1), list.length) - 1]);
    } catch {
      failed = true;
    } finally {
      busy = false;
    }
  }
</script>

<li class="kach" data-shelf-book={b.id} data-on={on ? '' : undefined}>
  <button type="button" class="kb" onclick={listen} disabled={busy} aria-label={playing ? t('Pause «{what}»', { what: b.title }) : t('Listen to «{what}»', { what: b.title })} data-explain={t('Plays the audiobook here, from where you stopped; it goes on in the background')}>
    <span class="kc">
      <Cover id={b.id} size={120} />
      <span class="kp" aria-hidden="true">{#if busy}<Loader size={16} />{:else if playing}<Pause size={16} />{:else}<Play size={16} />{/if}</span>
    </span>
    <b class="kt">{b.title}</b>
    <small class="ka">{[b.author, hoursOf(b.min)].filter(Boolean).join(' · ')}</small>
  </button>
  {#if failed}<small class="bad" role="alert">{t('The chapters could not be loaded. Probably there is no connection.')}</small>{/if}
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
  .ka,
  .bad {
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
</style>
