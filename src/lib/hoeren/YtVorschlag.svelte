<script>
  /**
   * «Video-Vorschläge» where the need arises (Noah 20.12.2026 «3a»): one closed line («Videos: Bikepacking tips ›», «Video: how to, chain ›»);
   * a tap opens it and only then asks YouTube (yt-api.js, through the app's server with Noah's key; kept a day on the device). Three videos,
   * each plays right here (youtube-nocookie, after the tap); «More in Hören ›» opens the Videos tab with this word first (ytthemen.js).
   * No pictures from YouTube in the list: YouTube sees nothing before the tap. Nothing shows while the server has no key ('off'). term: the search word (general words only); label: the line; place: data marker.
   */
  import { untrack } from 'svelte';
  import { SquarePlay, Play, X, WifiOff } from '@lucide/svelte';
  import KlappZeile from '../ui/KlappZeile.svelte';
  import Btn from '../ui/Btn.svelte';
  import { t } from '../i18n.svelte.js';
  import { pl, toggle } from './player.svelte.js';
  import { ytSuggest, asVideo } from './yt-api.js';
  import { ytStage, ytSearchUrl } from './videos.js';
  import { videosHref } from './ytthemen.js';

  let { term, label, place = 'tour' } = $props();
  let open = $state(false);
  let r = $state.raw(null); // { items, state } once asked
  let off = $state(false);
  let stage = $state.raw(null);
  $effect(() => {
    if (!open || r) return;
    untrack(() =>
      ytSuggest(term).then((x) => {
        r = { ...x, items: x.items.slice(0, 3) };
        off = x.state === 'off';
      }),
    );
  });
  function watch(x) {
    if (pl.playing) toggle(false);
    stage = ytStage(asVideo(x));
  }
  $effect(() => {
    if (pl.playing) untrack(() => (stage = null));
  });
</script>

{#if !off}
  <details class="ytv" bind:open data-yt-vorschlag={place}>
    <KlappZeile><SquarePlay size={16} aria-hidden="true" /> {label}</KlappZeile>
    {#if stage}
      <div class="frame" data-yt-vorschlag-stage>
        <iframe title={t('Player: {name}', { name: stage.title })} src={stage.src} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
      </div>
      <div class="close"><Btn kind="quiet" icon={X} label={t('Close')} explain={t('Closes the video')} onclick={() => (stage = null)} /></div>
    {/if}
    {#if !r}
      <p class="quiet">{t('Loading …')}</p>
    {:else if r.items.length}
      {#if r.state === 'stale'}<p class="quiet"><WifiOff size={14} aria-hidden="true" /> {t('No connection. These are the videos from the last time.')}</p>{/if}
      <ul class="list">
        {#each r.items as x (x.id)}
          <li class:on={stage?.id === `yt-${x.id}`}>
            <button type="button" class="row" onclick={() => watch(x)} data-yt-vorschlag-play={x.id}>
              <span class="ph" aria-hidden="true"><Play size={20} /></span>
              <span class="tx"><b>{x.title}</b><small>{x.channel}</small></span>
            </button>
          </li>
        {/each}
      </ul>
      <a class="more" href={videosHref(term)} data-yt-vorschlag-more>{t('More in Hören ›')}</a>
    {:else if r.state === 'quota'}
      <p class="quiet">{t('YouTube has answered enough for today.')} <a href={ytSearchUrl(term)} target="_blank" rel="noopener noreferrer">{t('Search on YouTube')}</a></p>
    {:else}
      <p class="quiet">{r.state === 'offline' ? t('No connection right now.') : t('YouTube has no video for this right now.')} <a href={ytSearchUrl(term)} target="_blank" rel="noopener noreferrer">{t('Search on YouTube')}</a></p>
    {/if}
  </details>
{/if}

<style>
  .ytv { display: grid; gap: var(--sp-2); }
  .ytv[open] { padding-bottom: var(--sp-2); }
  .list { margin: 0; padding: 0; list-style: none; display: grid; gap: 2px; }
  .row { display: flex; align-items: center; gap: var(--sp-3); width: 100%; min-height: var(--row); padding: 4px; border: 0; border-radius: var(--r-2); background: transparent; color: var(--ink); font: inherit; text-align: left; cursor: pointer; }
  .row:hover { background: var(--line); }
  .list li.on .row { background: var(--accent-soft, var(--bg-soft)); }
  .ph { flex: none; display: grid; place-items: center; width: 36px; height: 36px; border-radius: var(--r-1); background: var(--accent-soft, var(--bg-soft)); color: var(--accent); }
  .tx { flex: 1; min-width: 0; display: grid; }
  .tx b { font-weight: 600; overflow-wrap: break-word; }
  .tx small { color: var(--ink-2); font-size: var(--fs-small); }
  .frame { position: relative; aspect-ratio: 16 / 9; border-radius: var(--r-2); overflow: hidden; background: var(--ink); }
  .frame iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
  .close { display: flex; justify-content: flex-end; }
  .more { justify-self: start; font-size: var(--fs-small); }
  .quiet { margin: 0; color: var(--ink-2); font-size: var(--fs-small); }
</style>
