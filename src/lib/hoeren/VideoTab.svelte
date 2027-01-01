<script>
  /**
   * «Videos» on Hören (Noah 19.12.2026 «2b»; «Videos einfacher», Noah 20.12.2026 «1a 2b 3a 4b 5a»): videos from YouTube right in the app,
   * without copying links. On top the stage (the video you chose, YouTube embedded with «youtube-nocookie», only after the tap; «Full
   * screen»). Then one field that searches YouTube in the app (a pasted YouTube link goes to «My videos»), then one long page with a section
   * per topic (YtSection.svelte: «For you» first, the topics of Hören, bike care; each asks YouTube only when it comes near the screen), the
   * videos as cards with picture and length (VideoCard.svelte; the pictures come straight from YouTube, «1a»). ☆ keeps a video under «My
   * videos» (Change the name and Delete with Undo in their «…»; also in the tab «Favourites»). The same star at a free film (FilmeTab) keeps it
   * under «My films» (setting `hoeren`, field `films`, meinefilme.js). At the end, closed, the video podcasts of
   * Apple's free directory («2b», videos-api.js; asked only when opened).
   * A video and the player of Hören never play together: a video pauses the player, the player closes the video.
   * st: the state of Hören; onput(next): saves it; this part offers the Undo. hash: the address (&watch=<id> plays a video of yours,
   * &yt=<word> puts a search word first, ytthemen.js). forYou: { term, why } the search word that fits now (Hoeren.svelte), or null.
   */
  import { untrack } from 'svelte';
  import { Search, Plus, X, ExternalLink, Maximize } from '@lucide/svelte';
  import { t, tn } from '../i18n.svelte.js';
  import Section from '../ui/Section.svelte';
  import Btn from '../ui/Btn.svelte';
  import Empty from '../ui/Empty.svelte';
  import Seg from '../ui/Seg.svelte';
  import RenameSheet from '../ui/RenameSheet.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import VideoRow from './VideoRow.svelte';
  import YtSection from './YtSection.svelte';
  import FilmeTab from './FilmeTab.svelte';
  import VideoPodsTab from './VideoPodsTab.svelte';
  import { pl, toggle } from './player.svelte.js';
  import { ytOf, looksLikeYoutube, newVideo, withVideo, withVideoRenamed, withoutVideo, ytStage, podStage, videoTopics } from './videos.js';
  import { srcOf, filmStage } from './filme.js';
  import { filmFromHash } from './meinefilme.js';
  import { asVideo, hash36 } from './yt-api.js';
    import { termFromHash } from './ytthemen.js';
  import { watchOf } from './favoriten.js';
  import { qs, loadQueue, dropNext } from './queue.svelte.js';
  import { nextOf, fromVideo } from './queue.js';

  let { st, onput, hash = '', forYou = null } = $props();
  const mine = $derived(st.videos ?? []);
  const myFilms = $derived(st.films ?? []);
  const CARE = { id: 'velopflege', name: 'Bike care', term: 'Velo Pflege Tipps' };

  // the stage: one video at a time; the player of Hören steps aside, and when it plays again the video closes
  let stage = $state.raw(null);
  let frame = $state(null);
  function watch(s) {
    if (pl.playing) toggle(false);
    stage = s;
    queueMicrotask(() => frame?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }));
  }
  $effect(() => {
    if (pl.playing) untrack(() => (stage = null));
  });
  const full = () => frame?.requestFullscreen?.().catch(() => {});
  // from the tab «Favourites» (#/hoeren?tab=videos&watch=<id>): that video of yours plays on top, once per address
  let watched = '';
  $effect(() => {
    const id = watchOf(hash);
    if (!id || id === watched) return;
    const v = mine.find((x) => x.id === id);
    if (!v) return;
    watched = id;
    untrack(() => watch(ytStage(v)));
  });

  // from the tab «Favourites» (#/hoeren?tab=videos&src=filme&film=<id>): that kept film plays on top, once per address
  let filmed = '';
  $effect(() => {
    const id = filmFromHash(hash);
    if (!id || id === filmed) return;
    const f = myFilms.find((x) => x.id === id);
    if (!f) return;
    filmed = id;
    untrack(() => watch(filmStage(f)));
  });

  // from «Als Nächstes» (#/hoeren?tab=videos&next=<qid>): that video plays on top and leaves the list
  let nexted = '';
  $effect(() => {
    const qid = nextOf(hash);
    if (!qid || qid === nexted) return;
    nexted = qid;
    untrack(() =>
      loadQueue().then(() => {
        const q = qs.list.find((x) => x.qid === qid && x.kind === 'video');
        if (!q) return;
        watch({ ...ytStage({ id: `q-${hash36(qid)}`, title: q.title, video: q.v.video, list: q.v.list }), show: q.sub });
        dropNext(qid, { quiet: true });
      }),
    );
  });

  // the sections: a word from the address (the tour, the bike care: «More in Hören ›») first, «For you», the topics of Hören, bike care
  const fromHash = $derived(termFromHash(hash));
  const sections = $derived.by(() => {
    const out = [];
    if (fromHash) out.push({ id: 'asked', name: t('Videos for «{q}»', { q: fromHash }), term: fromHash });
    const first = forYou?.term ?? videoTopics(st, 1)[0]?.term;
    if (first) out.push({ id: 'foryou', name: t('For you'), term: first, why: forYou?.why ?? '' });
    for (const x of videoTopics(st, 8)) out.push(x);
    out.push({ ...CARE, name: t(CARE.name) });
    return out.filter((x, i, a) => a.findIndex((y) => y.term === x.term) === i);
  });
  let asked = $state(''); // a word typed in the field: its own section on top
  let off = $state(false); // the server has no YouTube key yet: one quiet hint instead of the sections
  const watchYt = (x) => watch({ ...ytStage(asVideo(x)), show: x.channel });
  const keptIds = $derived(new Set(mine.map((v) => v.video).filter(Boolean)));

  // one field: a YouTube link goes to My videos, a word searches YouTube
  let q = $state('');
  let wrongLink = $state(false);
  let field = $state(null);
  const isLink = $derived(looksLikeYoutube(q));
  const linkOk = $derived(isLink && !!ytOf(q));
  const toField = () => {
    field?.focus();
    field?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
  async function submit(ev) {
    ev?.preventDefault();
    wrongLink = false;
    if (isLink) {
      const v = newVideo(q, '');
      if (!v) return (wrongLink = true);
      const next = withVideo(st, v, v.video ? t('Video') : t('Playlist'));
      q = '';
      if (next === st) return;
      await change(next, t('«{what}» is now under My videos.', { what: next.videos[0].title }));
      watch(ytStage(next.videos[0]));
      return;
    }
    if (q.trim().length < 2) return;
    asked = q.trim();
  }

  async function change(next, text) {
    const before = JSON.parse(JSON.stringify(st));
    await onput(next);
    offerDone(text, () => onput(before));
  }
  function keep(x, on) {
    if (on) return change(withVideo(st, asVideo(x)), t('«{what}» is now under My videos.', { what: x.title }));
    const v = mine.find((y) => y.video === x.id);
    if (v) return change(withoutVideo(st, v.id), t('«{what}» is no longer under My videos.', { what: v.title }));
  }
  let renaming = $state(null);

  // the three parts: YouTube (the page below), free films, video podcasts; the address can open one (&src=filme|pods)
  let part = $state(srcOf(hash));
  let hashed = srcOf(hash);
  $effect(() => {
    const h = srcOf(hash);
    if (h === hashed) return;
    hashed = h;
    untrack(() => (part = h));
  });
  const parts = $derived([
    { key: 'youtube', name: t('YouTube') },
    { key: 'filme', name: t('Free films') },
    { key: 'pods', name: t('Video podcasts') },
  ]);
  const kindOf = (v) => (v.video && v.list ? t('Video in a playlist') : v.video ? t('YouTube video') : t('YouTube playlist'));
</script>

{#snippet myVideos()}
  <div data-videos-mine-sec>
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
              next={v.video ? fromVideo(v) : null}
              verbs={{ rename: () => (renaming = v), remove: () => change(withoutVideo(st, v.id), t('«{what}» is no longer under My videos.', { what: v.title })) }}
            />
          {/each}
        </ul>
      {:else}
        <Empty size="klein" text={t('Tap ☆ at a video above: it stays here and in the tab «Favourites».')} action={{ label: t('Search videos'), onclick: toField }} />
      {/if}
    </Section>
  </div>
{/snippet}

<div class="videos" data-hoeren-videos>
  {#if stage}
    <section class="card stage" aria-label={t('Video')} data-video-stage={stage.kind}>
      <div class="frame" bind:this={frame}>
        {#if stage.kind === 'yt' || stage.kind === 'ia'}
          <iframe title={t('Player: {name}', { name: stage.title })} src={stage.src} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
        {:else}
          <!-- svelte-ignore a11y_media_has_caption -->
          <video src={stage.src} controls autoplay playsinline preload="metadata" onplay={() => pl.playing && toggle(false)}></video>
        {/if}
      </div>
      <div class="sthead">
        <span class="sm"><b>{stage.title}</b>{#if stage.show}<small>{stage.show}</small>{/if}</span>
        <span class="rowacts">
          <Btn icon={Maximize} label={t('Full screen')} explain={t('Shows the video on the whole screen')} onclick={full} data-video-full />
          {#if stage.open}<a class="btn" href={stage.open} target="_blank" rel="noopener noreferrer" data-explain={stage.kind === 'yt' ? t('Opens the video in YouTube') : stage.kind === 'ia' ? t('Opens the film in the Internet Archive') : t('Opens the episode in Apple Podcasts')}><ExternalLink size={16} aria-hidden="true" /> {stage.kind === 'yt' ? t('YouTube') : stage.kind === 'ia' ? t('Internet Archive') : t('Podcast app')}</a>{/if}
          <Btn icon={X} label={t('Close')} explain={t('Closes the video')} onclick={() => (stage = null)} data-video-close />
        </span>
      </div>
    </section>
  {/if}

  <div data-videos-parts><Seg options={parts} value={part} onchange={(k) => (part = k)} label={t('Where videos come from')} /></div>

  {#if part === 'filme'}
    <FilmeTab {st} {onput} start={filmFromHash(hash) ? 'mine' : ''} stageId={stage?.id ?? ''} onwatch={watch} />
  {:else if part === 'pods'}
    <VideoPodsTab {st} stageId={stage?.id ?? ''} onwatch={watch} />
  {:else}
  <form class="find" role="search" onsubmit={submit}>
    <div class="row">
      <input type="search" bind:this={field} bind:value={q} placeholder={t('Search videos or link')} aria-label={t('Search videos or paste a YouTube link')} enterkeyhint="search" maxlength="300" data-videos-q />
      <Btn kind={isLink ? 'hi' : 'normal'} icon={isLink ? Plus : Search} label={isLink ? t('Add') : t('Search')} explain={isLink ? t('Keeps the video under «My videos» and shows it') : t('Searches YouTube here in the app; only the word goes out')} onclick={submit} disabled={isLink ? !linkOk : q.trim().length < 2} data-videos-go />
    </div>
    {#if (isLink && !linkOk) || wrongLink}<p class="quiet" role="alert" data-videos-wrong>{t('This YouTube address cannot be shown here. Copy the link of a video or playlist (Share › Copy link).')}</p>{/if}
  </form>

  <!-- impeccable 29.12.2026 F9 (Noah «5a»): what you kept stands on top as soon as there is something; empty, it stays at the end -->
  {#if mine.length && !asked}{@render myVideos()}{/if}

  <div class="secs" data-videos-results>
    {#if off}
      <Empty size="klein" text={t('The video suggestions are not switched on on the server yet. A YouTube link in the field above still plays here.')} action={{ label: t('Paste a link'), onclick: toField }} />
    {:else}
      {#if asked}
        {#key asked}<YtSection x={{ id: 'search', name: t('Videos for «{q}»', { q: asked }), term: asked }} eager {keptIds} stageId={stage?.id ?? ''} onwatch={watchYt} onkeep={keep} onfield={toField} onclose={() => (asked = '')} onoff={() => (off = true)} />{/key}
      {/if}
      {#each sections as x, i (x.id)}
        <YtSection {x} eager={i < 2} {keptIds} stageId={stage?.id ?? ''} onwatch={watchYt} onkeep={keep} onfield={toField} onoff={() => (off = true)} />
      {/each}
    {/if}
  </div>

  {#if !mine.length || asked}{@render myVideos()}{/if}

  <p class="quiet">{t('The pictures come straight from YouTube, so YouTube sees when this tab is open. A video plays only after your tap.')}</p>
  {/if}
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
  /* three parts in one line at 390 px: «Video-Podcasts» no longer breaks in two lines (impeccable 29.12.2026 F5) */
  @media (max-width: 719px) {
    [data-videos-parts] :global(.seg button) {
      padding-inline: 4px;
      font-size: var(--fs-small);
      white-space: nowrap;
    }
  }
  .videos {
    display: grid;
    gap: var(--sp-4);
  }
  .videos > * {
    min-width: 0;
  }
  .stage {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--sp-2);
    min-width: 0;
    padding: var(--sp-2);
  }
  .frame {
    position: relative;
    width: 100%;
    max-width: var(--w-text);
    aspect-ratio: 16 / 9;
    border-radius: var(--r-3);
    overflow: hidden;
    background: var(--ink);
  }
  .frame iframe {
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
  .sthead b {
    overflow-wrap: break-word;
  }
  .sthead small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  /* phone: the three buttons under the video keep their natural width and wrap to a second line instead of cutting
     «Ganzer Bildschirm» (live test 21.12.2026, 390 px) */
  @media (max-width: 719px) {
    .sthead .rowacts {
      flex-wrap: wrap;
    }
    .sthead .rowacts > :global(.btn) {
      flex: 1 1 auto;
    }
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
  .secs {
    display: grid;
    gap: var(--sp-4);
  }
  .secs > * {
    min-width: 0;
  }
  .pods {
    display: grid;
    gap: var(--sp-2);
  }
  .frame video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    background: var(--ink);
  }
  .quiet {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
