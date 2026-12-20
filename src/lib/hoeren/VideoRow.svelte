<script>
  /**
   * «Videos» on Hören: one video as a row (a YouTube link of yours or a video podcast). «Watch» shows it in the video stage on top of the tab.
   * A video of yours has the one menu of the app (Change the name, Delete with Undo), given by the list (`verbs`).
   * v: { id, title }; show: the quiet line (already written); on: is it the one in the stage; onwatch(); verbs: for ItemMenu or null.
   * A suggestion from YouTube (not yours yet) has a star instead (onkeep(): keeps it under «My videos»; kept: it is there already).
   */
  import { SquarePlay, Clapperboard, Play, Star } from '@lucide/svelte';
  import Btn from '../ui/Btn.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { t } from '../i18n.svelte.js';

  import NextButton from './NextButton.svelte'; // «Als Nächstes» (Noah 20.12.2026 «4a»): next: the entry (queue.js fromVideo) or null
  let { v, show = '', on = false, yt = false, onwatch, verbs = null, onkeep = null, kept = false, next = null } = $props();
</script>

<li class="srow vr" class:on data-video={v.id} data-on={on ? '' : undefined}>
  <span class="sib info" aria-hidden="true">{#if yt}<SquarePlay size={20} />{:else}<Clapperboard size={20} />{/if}</span>
  <span class="sm"><b>{v.title}</b>{#if show}<small>{show}</small>{/if}</span>
  <span class="rowacts">
    <Btn kind="hi" icon={Play} label={t('Watch|video')} explain={t('Shows the video here on top of the tab')} onclick={onwatch} disabled={on} data-video-play />
    {#if next}<NextButton q={next} />{/if}
    {#if verbs}<ItemMenu name={v.title} {verbs} />{/if}
    {#if onkeep}<button type="button" class="favstar" class:is={kept} onclick={onkeep} disabled={kept} aria-pressed={kept} aria-label={kept ? t('«{what}» is under My videos', { what: v.title }) : t('Keep «{what}» under My videos', { what: v.title })} data-explain={kept ? t('Already under «My videos»') : t('Keeps the video under «My videos»')} data-video-keep><Star size={20} fill={kept ? 'currentColor' : 'none'} aria-hidden="true" /></button>{/if}
  </span>
</li>

<style>
  .vr.on { background: var(--accent-soft, var(--bg-soft)); }
  .favstar { display: grid; place-items: center; flex: none; width: var(--tap-sq); height: var(--tap-sq); border: 0; border-radius: 50%; background: transparent; color: var(--ink-2); cursor: pointer; }
  .favstar:hover:not(:disabled) { background: var(--line); }
  .favstar.is { color: var(--accent-ink, var(--brand)); cursor: default; }
</style>
