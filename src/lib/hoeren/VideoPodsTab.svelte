<script>
  /**
   * «Video podcasts» on Hören › Videos (Noah 21.12.2026 «c»: an own part; before it was a closed line at the end of the YouTube part):
   * episodes of Apple's free podcast directory that are videos, for the topics of Hören (asked when the part opens, kept a few hours on this
   * device) and for a word of your own (the field). Four per topic at first, «More videos» shows the next ones. A tap plays the episode on top.
   * st: the state of Hören (its topics); onwatch(stage): the tab puts it on its stage (podStage); stageId: the episode on top.
   */
  import { untrack } from 'svelte';
  import { Search, WifiOff } from '@lucide/svelte';
  import { t, tn } from '../i18n.svelte.js';
  import Section from '../ui/Section.svelte';
  import Btn from '../ui/Btn.svelte';
  import Empty from '../ui/Empty.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import VideoRow from './VideoRow.svelte';
  import { podStage, videoTopics, POD_FIRST, POD_STEP, POD_SEARCH } from './videos.js';
  import { topicVideos, findVideoEpisodes } from './videos-api.js';

  let { st, onwatch, stageId = '' } = $props();
  const topics = $derived(videoTopics(st));
  let byTopic = $state.raw(null);
  let stale = $state(false);
  let failed = $state(false);
  let shown = $state.raw({}); // how many episodes of a topic are shown
  async function load(force = false) {
    failed = false;
    try {
      const a = await topicVideos(st, { force });
      byTopic = a.byTopic;
      stale = a.stale;
    } catch {
      failed = true;
    }
  }
  $effect(() => {
    untrack(() => load(false));
  });

  // a word of your own: its own list on top (✕ closes it)
  let q = $state('');
  let word = $state('');
  let found = $state.raw(null); // null while asking
  let findFailed = $state(false);
  let foundShown = $state(POD_FIRST);
  async function submit(ev) {
    ev?.preventDefault();
    const w = q.trim();
    if (w.length < 2) return;
    word = w;
    found = null;
    findFailed = false;
    foundShown = POD_FIRST;
    try {
      const list = await findVideoEpisodes(w, POD_SEARCH);
      if (word === w) found = list;
    } catch {
      if (word === w) findFailed = true;
    }
  }
  function closeSearch() {
    word = '';
    q = '';
    found = null;
  }
  const podShow = (e) => [e.show, e.min ? `${e.min} min` : '', e.date].filter(Boolean).join(' · ');
  const showOf = (id) => shown[id] ?? POD_FIRST;
</script>

<div class="pods" data-videos-pods>
  <form class="find" role="search" onsubmit={submit}>
    <div class="row">
      <input type="search" bind:value={q} placeholder={t('Search video podcasts')} aria-label={t('Search video podcasts')} enterkeyhint="search" maxlength="80" data-pods-q />
      <Btn kind="hi" icon={Search} label={t('Search')} explain={t('Searches the free podcast directory of Apple for episodes that are videos; only the word goes out')} onclick={submit} disabled={q.trim().length < 2} data-pods-go />
    </div>
  </form>

  {#if word}
    <Section title={t('Video podcasts for «{q}»', { q: word })} sub={found ? tn(found.length, '{n} video', '{n} videos') : ''}>
      {#snippet more()}<Btn kind="quiet" label={t('Close')} explain={t('Back to the topics')} onclick={closeSearch} data-pods-search-close />{/snippet}
      {#if findFailed}
        <Empty size="klein" icon={WifiOff} text={t('The video podcasts could not be loaded. Probably there is no connection right now.')} action={{ label: t('Try again'), onclick: submit }} />
      {:else if !found}
        <Skeleton kind="list" rows={2} />
      {:else if !found.length}
        <Empty size="klein" text={t('Apple has no video podcast for this word right now.')} action={{ label: t('Close'), onclick: closeSearch }} />
      {:else}
        <ul class="card slist" data-pods-found>
          {#each found.slice(0, foundShown) as e (e.id)}<VideoRow v={e} show={podShow(e)} on={stageId === e.id} onwatch={() => onwatch(podStage(e))} />{/each}
        </ul>
        {#if found.length > foundShown}<div class="more"><Btn label={t('More videos')} explain={t('Shows the next video episodes')} onclick={() => (foundShown += POD_STEP)} data-pods-more /></div>{/if}
      {/if}
    </Section>
  {/if}

  {#if failed && !byTopic}
    <Empty size="klein" icon={WifiOff} text={t('The video podcasts could not be loaded. Probably there is no connection right now.')} action={{ label: t('Try again'), onclick: () => load(true) }} />
  {:else if !byTopic}
    <Skeleton kind="list" rows={2} />
  {:else if topics.some((x) => byTopic[x.id]?.length)}
    {#if stale}<p class="quiet" data-videos-stale><WifiOff size={14} aria-hidden="true" /> {t('No connection. These are the videos from the last time.')}</p>{/if}
    {#each topics.filter((x) => byTopic[x.id]?.length) as x (x.id)}
      <Section title={x.name} sub={tn(byTopic[x.id].length, '{n} video', '{n} videos')}>
        <ul class="card slist" data-videos-list>
          {#each byTopic[x.id].slice(0, showOf(x.id)) as e (e.id)}<VideoRow v={e} show={podShow(e)} on={stageId === e.id} onwatch={() => onwatch(podStage(e))} />{/each}
        </ul>
        {#if byTopic[x.id].length > showOf(x.id)}<div class="more"><Btn label={t('More videos')} explain={t('Shows the next video episodes of this topic')} onclick={() => (shown = { ...shown, [x.id]: showOf(x.id) + POD_STEP })} data-videos-pods-more /></div>{/if}
      </Section>
    {/each}
  {:else}
    <Empty size="klein" text={t('Apple has no video podcast for your topics right now.')} />
  {/if}
  <p class="quiet">{t('Video podcasts come from the free podcast directory of Apple. A video plays only after your tap.')}</p>
</div>

<style>
  .pods {
    display: grid;
    gap: var(--sp-3);
  }
  .pods > * {
    min-width: 0;
  }
  .find .row {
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
  .more {
    display: flex;
    justify-content: center;
    margin-top: var(--sp-2);
  }
  .quiet {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
