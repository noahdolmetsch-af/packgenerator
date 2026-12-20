<script>
  /**
   * «Videos» on Hören (Noah 19.12.2026 «2b»): videos play right in the app. On top the stage (the video you chose: YouTube embedded with
   * «youtube-nocookie», or the MP4 of a video podcast); then one field for a YouTube link or a search word, «My videos» (your links; Change
   * the name and Delete with Undo in their «…»), «Video podcasts» for the topics of Hören, and «Search on YouTube» (links that open YouTube).
   * A video and the player of Hören never play together: a video pauses the player, the player closes the video.
   * Rules: videos.js; the directory: videos-api.js. st: the state of Hören; onput(next): saves it; this part offers the Undo.
   * hash: the address; `yt=<word>` (from the tour or the bike care, ytthemen.js videosHref) puts that word first among the suggestions.
   */
  import { untrack } from 'svelte';
  import { Search, Plus, X, ExternalLink, WifiOff } from '@lucide/svelte';
  import { t, tn } from '../i18n.svelte.js';
  import { phone } from '../media.svelte.js';
  import Section from '../ui/Section.svelte';
  import Btn from '../ui/Btn.svelte';
  import Empty from '../ui/Empty.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import RenameSheet from '../ui/RenameSheet.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import VideoRow from './VideoRow.svelte';
  import { pl, toggle } from './player.svelte.js';
  import { ytOf, looksLikeYoutube, newVideo, withVideo, withVideoRenamed, withoutVideo, ytStage, podStage, ytSearchUrl, videoTopics } from './videos.js';
  import { topicVideos, findVideoEpisodes } from './videos-api.js';
  import { ytSuggest, asVideo } from './yt-api.js';
  import { termFromHash } from './ytthemen.js';

  let { st, onput, hash = '' } = $props();
  const mine = $derived(st.videos ?? []);
  const topics = $derived(videoTopics(st));

  // the stage: one video at a time; the player of Hören steps aside, and when it plays again the video closes
  let stage = $state.raw(null);
  function watch(s) {
    if (pl.playing) toggle(false);
    stage = s;
  }
  $effect(() => {
    if (pl.playing) untrack(() => (stage = null));
  });

  // video podcasts for the topics (asked once a few hours)
  let byTopic = $state.raw(null);
  let stale = $state(false);
  let failed = $state(false);
  async function loadTopics(force = false) {
    failed = false;
    try {
      const r = await topicVideos(st, { force });
      byTopic = r.byTopic;
      stale = r.stale;
    } catch {
      failed = true;
    }
  }
  $effect(() => {
    untrack(() => loadTopics(false));
  });
  // suggestions from YouTube (with Noah's key on the server): one topic at a time, the first one at the start
  const fromHash = $derived(termFromHash(hash));
  const ytTopics = $derived(fromHash ? [{ id: 'asked', name: fromHash, term: fromHash }, ...topics] : topics);
  let ytTopic = $state('');
  let yt = $state.raw(null); // { items, state } of the chosen topic, null while it loads
  let ytTick = $state(0); // «Try again»
  const ytTerm = $derived(ytTopics.find((x) => x.id === ytTopic)?.term ?? ytTopics[0]?.term ?? '');
  $effect(() => {
    const term = ytTerm;
    void ytTick;
    untrack(() => {
      yt = null;
      ytSuggest(term).then((r) => {
        if (term === ytTerm) yt = r;
      });
    });
  });
  const keptYt = $derived(new Set(mine.filter((v) => !v.list && v.video).map((v) => v.video)));
  function keepYt(x) {
    change(withVideo(st, { id: `v-${Date.now().toString(36)}`, title: x.title.slice(0, 80), list: '', video: x.id }), t('«{what}» is now under My videos.', { what: x.title }));
  }
  const anyTopic = $derived(byTopic && topics.some((x) => byTopic[x.id]?.length));

  // one field: a YouTube link goes to My videos, a word searches video podcasts
  let q = $state('');
  let name = $state('');
  const isLink = $derived(looksLikeYoutube(q));
  const linkOk = $derived(isLink && !!ytOf(q));
  let asked = $state('');
  let found = $state.raw(null);
  let busy = $state(false);
  let searchFailed = $state(false);
  let wrongLink = $state(false);
  let field = $state(null);
  const toField = () => { field?.focus(); field?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
  async function submit(ev) {
    ev?.preventDefault();
    wrongLink = false;
    if (isLink) {
      const v = newVideo(q, name);
      if (!v) return (wrongLink = true);
      const fallback = v.video ? t('Video') : t('Playlist');
      const next = withVideo(st, v, fallback);
      if (next === st) {
        q = '';
        return;
      }
      await change(next, t('«{what}» is now under My videos.', { what: next.videos[0].title }));
      q = '';
      name = '';
      watch(ytStage(next.videos[0]));
      return;
    }
    if (q.trim().length < 2) return;
    busy = true;
    searchFailed = false;
    asked = q.trim();
    try {
      found = await findVideoEpisodes(asked);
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
  let renaming = $state(null);
  const kindOf = (v) => (v.video && v.list ? t('Video in a playlist') : v.video ? t('YouTube video') : t('YouTube playlist'));
  const podShow = (e) => [e.show, e.min ? `${e.min} min` : '', e.date].filter(Boolean).join(' · ');
</script>

{#snippet pods(list, attr)}
  <ul class="card slist" {...{ [attr]: '' }}>
    {#each list as e (e.id)}<VideoRow v={e} show={podShow(e)} on={stage?.id === e.id} onwatch={() => watch(podStage(e))} />{/each}
  </ul>
{/snippet}

<div class="videos" data-hoeren-videos>
  {#if stage}
    <section class="card stage" aria-label={t('Video')} data-video-stage={stage.kind}>
      <div class="frame">
        {#if stage.kind === 'yt'}
          <iframe title={t('Player: {name}', { name: stage.title })} src={stage.src} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
        {:else}
          <!-- svelte-ignore a11y_media_has_caption -->
          <video src={stage.src} controls autoplay playsinline preload="metadata" onplay={() => pl.playing && toggle(false)}></video>
        {/if}
      </div>
      <div class="sthead">
        <span class="sm"><b>{stage.title}</b>{#if stage.show}<small>{stage.show}</small>{/if}</span>
        <span class="rowacts">
          {#if stage.open}<a class="btn" href={stage.open} target="_blank" rel="noopener noreferrer" data-explain={stage.kind === 'yt' ? t('Opens the video in YouTube') : t('Opens the episode in Apple Podcasts')}><ExternalLink size={16} aria-hidden="true" /> {stage.kind === 'yt' ? t('YouTube') : t('Podcast app')}</a>{/if}
          <Btn icon={X} label={t('Close')} explain={t('Closes the video')} onclick={() => (stage = null)} data-video-close />
        </span>
      </div>
    </section>
  {/if}

  <form class="find" onsubmit={submit}>
    <div class="row">
      <input type="search" bind:this={field} bind:value={q} placeholder={t('YouTube link or a word, e.g. Bikepacking')} aria-label={t('YouTube link or search word')} enterkeyhint="go" maxlength="300" data-videos-q />
      <Btn icon={isLink ? Plus : Search} label={isLink ? t('Add') : busy ? t('Searching …') : t('Search')} explain={isLink ? t('Keeps the video under «My videos» and shows it') : t('Searches video podcasts in Apple’s free directory; only the word goes out')} onclick={submit} disabled={busy || (isLink ? !linkOk : q.trim().length < 2)} data-videos-go />
    </div>
    {#if isLink}
      <input type="text" bind:value={name} placeholder={t('Name (optional)')} aria-label={t('Name of the video')} maxlength="80" data-videos-name />
      {#if !linkOk}<p class="quiet" data-videos-wrong>{t('This YouTube address cannot be shown here. Copy the link of a video or playlist (Share › Copy link).')}</p>{/if}
    {/if}
    {#if wrongLink}<p class="quiet" role="alert">{t('This YouTube address cannot be shown here. Copy the link of a video or playlist (Share › Copy link).')}</p>{/if}
  </form>

  {#if searchFailed}
    <p class="quiet" role="alert" data-videos-failed><WifiOff size={14} aria-hidden="true" /> {t('The podcast directory does not answer right now. Probably there is no connection.')}</p>
  {:else if found}
    <Section title={t('Video podcasts for «{q}»', { q: asked })} sub={tn(found.length, '{n} video', '{n} videos')}>
      {#if found.length}{@render pods(found, 'data-videos-found')}{:else}<Empty size="klein" text={t('No video podcast found. Try another word, or paste a YouTube link.')} action={{ label: t('Search again'), onclick: toField }} />{/if}
    </Section>
  {/if}

  <Section title={t('My videos')} sub={mine.length ? tn(mine.length, '{n} video', '{n} videos') : ''}>
    {#if mine.length}
      <ul class="card slist" data-videos-mine>
        {#each mine as v (v.id)}
          <VideoRow
            {v}
            yt
            show={kindOf(v)}
            on={stage?.id === v.id}
            onwatch={() => watch(ytStage(v))}
            verbs={{ rename: () => (renaming = v), remove: () => change(withoutVideo(st, v.id), t('«{what}» is no longer under My videos.', { what: v.title })) }}
          />
        {/each}
      </ul>
    {:else}
      <Empty size="klein" text={t('No videos of yours yet. In YouTube tap Share › Copy link and paste it in the field above: it plays right here.')} action={{ label: t('Paste a link'), onclick: toField }} />
    {/if}
  </Section>

  {#if yt?.state !== 'off' && ytTopics.length}
    <div data-videos-suggest>
      <Section title={t('From YouTube for you')} sub={t('Suggestions for the topics of Hören, found with your own key')}>
        <ul class="chips" data-videos-suggest-topics>
          {#each ytTopics as x (x.id)}
            <li><button type="button" class="chip" class:on={(ytTopic || ytTopics[0]?.id) === x.id} aria-pressed={(ytTopic || ytTopics[0]?.id) === x.id} onclick={() => (ytTopic = x.id)} data-suggest-topic={x.id}>{x.name}</button></li>
          {/each}
        </ul>
        {#if !yt}
          <Skeleton kind="list" rows={3} />
        {:else if yt.items.length}
          {#if yt.state === 'stale'}<p class="quiet"><WifiOff size={14} aria-hidden="true" /> {t('No connection. These are the videos from the last time.')}</p>{/if}
          <ul class="card slist" data-videos-suggest-list>
            {#each yt.items as x (x.id)}
              <VideoRow v={{ id: `yt-${x.id}`, title: x.title }} yt show={x.channel} on={stage?.id === `yt-${x.id}`} onwatch={() => watch(ytStage(asVideo(x)))} onkeep={() => keepYt(x)} kept={keptYt.has(x.id)} />
            {/each}
          </ul>
        {:else if yt.state === 'quota'}
          <Empty size="klein" text={t('YouTube has answered enough for today. Tomorrow there are new suggestions.')} action={{ label: t('Search on YouTube'), onclick: () => window.open(ytSearchUrl(ytTerm), '_blank', 'noopener') }} />
        {:else if yt.state === 'offline'}
          <Empty size="klein" icon={WifiOff} text={t('The suggestions could not be loaded. Probably there is no connection right now.')} action={{ label: t('Try again'), onclick: () => ytTick++ }} />
        {:else}
          <Empty size="klein" text={t('YouTube has no video for this topic right now.')} action={{ label: t('Search on YouTube'), onclick: () => window.open(ytSearchUrl(ytTerm), '_blank', 'noopener') }} />
        {/if}
      </Section>
    </div>
  {/if}

  {#if failed && !byTopic}
    <Empty icon={WifiOff} text={t('The video podcasts could not be loaded. Probably there is no connection right now.')} action={{ label: t('Try again'), onclick: () => loadTopics(true) }} />
  {:else if !byTopic}
    <Skeleton kind="list" rows={3} />
  {:else if anyTopic}
    {#if stale}<p class="quiet" data-videos-stale><WifiOff size={14} aria-hidden="true" /> {t('No connection. These are the videos from the last time.')}</p>{/if}
    {#each topics.filter((x) => byTopic[x.id]?.length) as x, i (x.id)}
      <div data-videos-topic={x.id}>
        <Section title={t('Video podcasts: {topic}', { topic: x.name })} sub={tn(byTopic[x.id].length, '{n} video', '{n} videos')} fold={phone.matches && i >= 1} count={byTopic[x.id].length}>
          {@render pods(byTopic[x.id], 'data-videos-list')}
        </Section>
      </div>
    {/each}
  {/if}

  <Section title={t('Search on YouTube')} sub={t('Opens YouTube; copy the link of a video you like and paste it above')}>
    <ul class="chips" data-videos-yt>
      {#each topics as x (x.id)}
        <li><a class="chip" href={ytSearchUrl(x.term)} target="_blank" rel="noopener noreferrer" data-yt-search={x.id}><ExternalLink size={14} aria-hidden="true" /> {x.name}</a></li>
      {/each}
    </ul>
  </Section>

  <p class="quiet">{t('YouTube videos play in YouTube’s player; YouTube sees them only after your tap. Video podcasts come from Apple’s directory.')}</p>
</div>

{#if renaming}
  <RenameSheet
    kicker={t('My videos')}
    title={t('Rename video')}
    value={renaming.title}
    hint={t('The link stays as it is.')}
    max={80}
    onsave={(n) => {
      const nm = n.trim();
      if (!nm) return t('The video needs a name.');
      change(withVideoRenamed(st, renaming.id, nm), t('Video renamed to «{name}».', { name: nm }));
    }}
    onclose={() => (renaming = null)}
  />
{/if}

<style>
  .videos {
    display: grid;
    gap: var(--sp-4);
  }
  .videos > * {
    min-width: 0;
  }
  .stage {
    display: grid;
    gap: var(--sp-2);
    padding: var(--sp-2);
  }
  .frame {
    position: relative;
    aspect-ratio: 16 / 9;
    border-radius: var(--r-3);
    overflow: hidden;
    background: var(--ink);
  }
  .frame iframe,
  .frame video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
  }
  .sthead {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-2);
    padding: 0 var(--sp-1);
  }
  .sthead .sm {
    display: grid;
    gap: 2px;
    flex: 1 1 12rem;
    min-width: 0;
  }
  .sthead small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .find {
    display: grid;
    gap: var(--sp-2);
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
  .find > input {
    width: auto;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 0 var(--sp-3);
    border: 1px solid var(--line);
    border-radius: var(--r-pill);
    background: var(--paper);
    color: var(--ink);
    font-weight: 600;
    text-decoration: none;
  }
  .chip:hover {
    border-color: var(--accent);
  }
  button.chip {
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .chip.on {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
  [data-videos-suggest-topics] {
    margin-bottom: var(--sp-2);
  }
  /* phone: small chips like ui/LinkRow (32 px tall, the tap area stays 44 px with an invisible border) */
  @media (max-width: 700px) {
    .chip {
      position: relative;
      min-height: 32px;
      padding: 0 10px;
      font-size: var(--fs-small);
    }
    .chip::after {
      content: '';
      position: absolute;
      inset: -6px -2px;
    }
  }
  .quiet {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
