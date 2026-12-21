<script>
  /**
   * «Videos einfacher» (Noah 20.12.2026 «4b»: one long page with a section per topic): the videos of one topic as cards (VideoCard.svelte).
   * The section asks YouTube (yt-api.js, through the app's server, kept a day on this device) only when it comes near the screen, so the long
   * page costs no more searches than the person looks at. At first FIRST cards (phone 3, computer 4), «More videos» shows the next ones.
   * x: { id, name, term, why }; eager: ask at once (the first sections); keptIds: ids under My videos; stageId: the video on top;
   * onwatch(item); onkeep(item, on); onfield(): puts the cursor into the search field (the empty states offer it); onclose: a ✕ (the search);
   * onoff(): the server has no key yet (the tab then shows one quiet hint instead of the sections).
   */
  import { untrack } from 'svelte';
  import { WifiOff, X } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import Section from '../ui/Section.svelte';
  import Btn from '../ui/Btn.svelte';
  import Empty from '../ui/Empty.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import VideoCard from './VideoCard.svelte';
  import { ytSuggest, asVideo } from './yt-api.js';
  import { phone } from '../media.svelte.js';

  // a phone shows three (the long page stays short enough), a computer one row of four
  const FIRST = phone.matches ? 3 : 4;
  let { x, eager = false, keptIds, stageId = '', onwatch, onkeep, onfield, onclose = null, onoff = null } = $props();
  let box = $state(null);
  let near = $state(false);
  let r = $state.raw(null); // { items, state, term }
  let shown = $state(FIRST);
  $effect(() => {
    if (eager || near || !box) return;
    if (typeof IntersectionObserver === 'undefined') return void (near = true);
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && (near = true), { rootMargin: '400px 0px' });
    io.observe(box);
    return () => io.disconnect();
  });
  function ask(term) {
    r = null;
    shown = FIRST;
    ytSuggest(term).then((a) => {
      if (x.term !== term) return;
      r = { ...a, term };
      if (a.state === 'off') onoff?.();
    });
  }
  $effect(() => {
    const term = x.term;
    if (!term || !(eager || near)) return;
    untrack(() => {
      if (r?.term !== term) ask(term);
    });
  });
</script>

<div bind:this={box} data-videos-topic={x.id}>
  <Section title={x.name} sub={x.why ?? ''}>
    {#snippet more()}{#if onclose}<Btn kind="quiet" icon={X} label={t('Close')} explain={t('Back to the topics')} onclick={onclose} data-videos-search-close />{/if}{/snippet}
    {#if !r}
      <Skeleton kind="list" rows={2} />
    {:else if r.state === 'off'}
      <Empty size="klein" text={t('The video suggestions are not switched on on the server yet. A YouTube link in the field above still plays here.')} action={{ label: t('Paste a link'), onclick: onfield }} />
    {:else if r.state === 'quota' && !r.items.length}
      <Empty size="klein" icon={WifiOff} text={t('YouTube has answered enough for today. Tomorrow there are new suggestions.')} action={{ label: t('My videos'), onclick: () => document.querySelector('[data-videos-mine-sec]')?.scrollIntoView({ behavior: 'smooth' }) }} />
    {:else if r.state === 'offline' && !r.items.length}
      <Empty size="klein" icon={WifiOff} text={t('The suggestions could not be loaded. Probably there is no connection right now.')} action={{ label: t('Try again'), onclick: () => ask(x.term) }} />
    {:else if !r.items.length}
      <Empty size="klein" text={t('YouTube has no video for this topic right now.')} action={{ label: t('Search again'), onclick: onfield }} />
    {:else}
      {#if r.state === 'stale'}<p class="quiet"><WifiOff size={14} aria-hidden="true" /> {t('No connection. These are the videos from the last time.')}</p>{/if}
      <ul class="grid" data-videos-yt>
        {#each r.items.slice(0, shown) as v (v.id)}
          <VideoCard x={v} on={stageId === asVideo(v).id} kept={keptIds.has(v.id)} onwatch={() => onwatch(v)} onkeep={(on) => onkeep(v, on)} />
        {/each}
      </ul>
      {#if r.items.length > shown}<div class="more"><Btn label={t('More videos')} explain={t('Shows the next videos of this topic')} onclick={() => (shown += FIRST)} data-videos-more /></div>{/if}
    {/if}
  </Section>
</div>

<style>
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
    gap: var(--sp-3);
    margin: 0;
    padding: 0;
  }
  .more {
    display: flex;
    justify-content: center;
    margin-top: var(--sp-2);
  }
  .quiet {
    margin: 0 0 var(--sp-2);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
