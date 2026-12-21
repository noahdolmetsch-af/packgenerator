<script>
  /**
   * «Videos einfacher» (Noah 20.12.2026 «videos mit youtube ist noch zu kompliziert»): one video from YouTube as a card with its picture
   * (straight from YouTube, thumbSrc; Noah 20.12.2026 «1a»), its length, title, channel and day. A tap on the picture or
   * the title plays it on top of the tab; ☆ keeps it under «My videos» without copying a link.
   * x: { id, title, channel, published, sec }; on: is it the one on top; kept: is it under My videos; onwatch(); onkeep(on).
   */
  import { Play, Star } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { thumbSrc, lengthText } from './yt-api.js';
  import NextButton from './NextButton.svelte';
  import { fromVideo } from './queue.js';

  let { x, on = false, kept = false, onwatch, onkeep } = $props();
  let broken = $state(false);
  const len = $derived(lengthText(x.sec));
  const day = $derived(x.published ? x.published.split('-').reverse().join('.') : '');
</script>

<li class="vc card" class:on data-yt-card={x.id} data-on={on ? '' : undefined}>
  <button type="button" class="pic" onclick={onwatch} aria-label={t('Play «{what}»', { what: x.title })} data-yt-play>
    {#if !broken && thumbSrc(x.id)}<img src={thumbSrc(x.id)} alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror={() => (broken = true)} />{/if}
    <span class="pl" aria-hidden="true"><Play size={20} /></span>
    {#if len}<span class="len num">{len}</span>{/if}
  </button>
  <div class="meta">
    <button type="button" class="tt" onclick={onwatch} tabindex="-1"><b>{x.title}</b></button>
    <small>{[x.channel, day].filter(Boolean).join(' · ')}</small>
  </div>
  <span class="acts">
  <button type="button" class="favstar" class:is={kept} onclick={() => onkeep(!kept)} aria-pressed={kept} aria-label={kept ? t('«{what}» is under My videos. Tap to remove.', { what: x.title }) : t('Keep «{what}» under My videos', { what: x.title })} data-explain={kept ? t('Under My videos. Tap to remove.') : t('Keeps the video under «My videos»')} data-yt-keep><Star size={20} fill={kept ? 'currentColor' : 'none'} aria-hidden="true" /></button>
  <NextButton q={fromVideo(x)} />
  </span>
</li>

<style>
  .vc {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-rows: auto auto;
    overflow: hidden;
    padding: 0;
    list-style: none;
  }
  .vc.on {
    outline: 2px solid var(--accent, var(--brand));
  }
  .pic {
    grid-column: 1 / -1;
    position: relative;
    display: grid;
    place-items: center;
    aspect-ratio: 16 / 9;
    border: 0;
    padding: 0;
    background: var(--paper-2);
    cursor: pointer;
  }
  .pic img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .pl {
    position: relative;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: var(--hi);
    color: var(--hi-ink);
  }
  .len {
    position: absolute;
    right: 8px;
    bottom: 8px;
    padding: 1px 6px;
    border-radius: var(--r-1);
    background: var(--scrim);
    color: var(--hi-ink);
    font-size: var(--fs-small);
  }
  .meta {
    display: grid;
    gap: 2px;
    min-width: 0;
    padding: var(--sp-2) 0 var(--sp-2) var(--sp-3);
  }
  .tt {
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    text-align: left;
    overflow-wrap: break-word;
    cursor: pointer;
  }
  .meta small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .acts {
    display: flex;
    flex-direction: column;
    align-self: start;
    padding: var(--sp-1);
  }
  .favstar {
    display: grid;
    place-items: center;
    align-self: start;
    width: var(--tap-sq);
    height: var(--tap-sq);
    border: 0;
    border-radius: 50%;
    background: transparent;
    color: var(--ink-2);
    cursor: pointer;
  }
  .favstar:hover {
    background: var(--line);
  }
  .favstar.is {
    color: var(--accent-ink, var(--brand));
  }
  /* phone: a row with a small picture left, so six videos fit without long scrolling */
  @media (max-width: 719px) {
    .vc {
      grid-template-columns: 128px minmax(0, 1fr) auto;
      grid-template-rows: auto;
      align-items: start;
    }
    .pic {
      grid-column: 1;
      width: 128px;
      height: 100%;
      min-height: 72px;
      aspect-ratio: auto;
    }
    .pl {
      width: 32px;
      height: 32px;
    }
  }
</style>
