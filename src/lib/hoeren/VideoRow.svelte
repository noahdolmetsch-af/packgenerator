<script>
  /**
   * «Videos» on Hören: one video as a row (a YouTube link of yours or a video podcast). «Watch» shows it in the video stage on top of the tab.
   * A video of yours has the one menu of the app (Change the name, Delete with Undo), given by the list (`verbs`).
   * v: { id, title }; show: the quiet line (already written); on: is it the one in the stage; onwatch(); verbs: for ItemMenu or null.
   */
  import { SquarePlay, Clapperboard, Play } from '@lucide/svelte';
  import Btn from '../ui/Btn.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { t } from '../i18n.svelte.js';

  let { v, show = '', on = false, yt = false, onwatch, verbs = null } = $props();
</script>

<li class="srow vr" class:on data-video={v.id} data-on={on ? '' : undefined}>
  <span class="sib info" aria-hidden="true">{#if yt}<SquarePlay size={20} />{:else}<Clapperboard size={20} />{/if}</span>
  <span class="sm"><b>{v.title}</b>{#if show}<small>{show}</small>{/if}</span>
  <span class="rowacts">
    <Btn kind="hi" icon={Play} label={t('Watch|video')} explain={t('Shows the video here on top of the tab')} onclick={onwatch} disabled={on} data-video-play />
    {#if verbs}<ItemMenu name={v.title} {verbs} />{/if}
  </span>
</li>

<style>
  .vr.on { background: var(--accent-soft, var(--bg-soft)); }
</style>
