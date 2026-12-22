<script>
  /**
   * «Freie Filme» on Hören › Videos (Noah 21.12.2026 «c»): old films from the Internet Archive that play right in the app. One row of places
   * (Classics, Silent films, Educational films, Cartoons, All), a field that searches the chosen place, the films
   * as cards with the archive's picture, and «More films» (the next page of the archive). A tap plays the film on top of the tab, in the
   * archive's own player (loaded only after the tap). Why only these places: filme.js.
   * onwatch(stage): the tab puts the film on its stage (filmStage); stageId: the film on top.
   */
  import { untrack } from 'svelte';
  import { Search, Play, WifiOff } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import Seg from '../ui/Seg.svelte';
  import Btn from '../ui/Btn.svelte';
  import Empty from '../ui/Empty.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import { ARTEN, artOf, wordOf, filmStage, posterUrl, lengthParts } from './filme.js';
  import { firstFilms, filmPage, moreFilms } from './filme-api.js';

  let { onwatch, stageId = '' } = $props();
  let art = $state('klassiker');
  let q = $state('');
  let asked = $state(''); // the word that is searched now
  let r = $state.raw(null); // { films, total, page, done, stale }
  let failed = $state(false);
  let busy = $state(false);
  let moreFailed = $state(false);
  let broken = $state.raw({}); // films whose picture did not come
  const options = $derived(ARTEN.map((a) => ({ key: a.id, name: t(a.name) })));
  const canSearch = $derived(wordOf(q).length >= 2);

  let seq = 0;
  async function load(force = false) {
    const my = ++seq;
    r = null;
    failed = false;
    moreFailed = false;
    try {
      const a = asked ? await filmPage(art, { word: asked }) : await firstFilms(art, { force });
      if (my === seq) r = a;
    } catch {
      if (my === seq) failed = true;
    }
  }
  $effect(() => {
    void art;
    void asked;
    untrack(() => load(false));
  });
  function submit(ev) {
    ev?.preventDefault();
    const w = wordOf(q);
    if (w) asked = w;
  }
  function clear() {
    q = '';
    asked = '';
  }
  async function more() {
    if (!r || busy || r.done) return;
    busy = true;
    const my = seq;
    try {
      const next = await moreFilms(art, r, { word: asked });
      if (my === seq) r = { ...r, ...next };
    } catch {
      moreFailed = true;
    }
    busy = false;
  }
  const line = (f) => {
    const l = lengthParts(f.min);
    const len = l ? (l.h ? `${l.h} h ${l.m} min` : `${l.m} min`) : '';
    return [f.year || '', len].filter(Boolean).join(' · ');
  };
</script>

<div class="filme" data-filme>
  <Seg options={options} value={art} onchange={(k) => (art = k)} label={t('Free films')} chips full={false} />
  <form class="find" role="search" onsubmit={submit}>
    <div class="row">
      <input type="search" bind:value={q} placeholder={t('Search films')} aria-label={t('Search free films')} enterkeyhint="search" maxlength="60" data-filme-q />
      <Btn kind="hi" icon={Search} label={t('Search')} explain={t('Searches the chosen place of free films; only the word goes out')} onclick={submit} disabled={!canSearch} data-filme-go />
    </div>
  </form>
  {#if asked}
    <p class="quiet" data-filme-asked>
      {t('Films for «{q}» in «{place}»', { q: asked, place: t(artOf(art).name) })}
      <Btn kind="quiet" label={t('Show all films')} explain={t('Ends the search and shows the films of this place again')} onclick={clear} data-filme-clear />
    </p>
  {/if}

  {#if failed}
    <Empty size="klein" icon={WifiOff} text={t('The films could not be loaded. Probably there is no connection right now.')} action={{ label: t('Try again'), onclick: () => load(true) }} />
  {:else if !r}
    <Skeleton kind="list" rows={3} />
  {:else if !r.films.length}
    <Empty size="klein" text={t('No free film found for this word in this place.')} action={{ label: t('Show all films'), onclick: clear }} />
  {:else}
    {#if r.stale}<p class="quiet" data-filme-stale><WifiOff size={14} aria-hidden="true" /> {t('No connection. These are the films from the last time.')}</p>{/if}
    <ul class="grid" data-filme-list>
      {#each r.films as f (f.id)}
        <li class="fc card" class:on={stageId === `f-${f.id}`} data-film-card={f.id}>
          <button type="button" class="pic" onclick={() => onwatch(filmStage(f))} aria-label={t('Play «{what}»', { what: f.title })} data-film-play>
            {#if !broken[f.id]}<img src={posterUrl(f.id)} alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror={() => (broken = { ...broken, [f.id]: true })} />{/if}
            <span class="pl" aria-hidden="true"><Play size={20} /></span>
          </button>
          <div class="meta">
            <b>{f.title}</b>
            {#if line(f) || f.maker}<small>{[line(f), f.maker].filter(Boolean).join(' · ')}</small>{/if}
          </div>
        </li>
      {/each}
    </ul>
    {#if moreFailed}<p class="quiet" role="status">{t('The films could not be loaded. Probably there is no connection right now.')}</p>{/if}
    {#if !r.done}<div class="more"><Btn label={t('More films')} explain={t('Shows the next films of this place')} onclick={more} disabled={busy} aria-busy={busy ? 'true' : undefined} data-filme-more /></div>{/if}
  {/if}
  <p class="quiet">{t('Old films the Internet Archive offers free of charge. Many are silent or in English. The pictures come straight from archive.org, so the archive sees when this part is open; a film plays only after your tap.')}</p>
</div>

<style>
  .filme {
    display: grid;
    gap: var(--sp-3);
  }
  .filme > * {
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
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 13rem), 1fr));
    gap: var(--sp-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .fc {
    display: grid;
    grid-template-rows: auto 1fr;
    overflow: hidden;
    padding: 0;
  }
  .fc.on {
    outline: 2px solid var(--accent, var(--brand));
  }
  .pic {
    position: relative;
    display: grid;
    place-items: center;
    aspect-ratio: 4 / 3;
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
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: var(--hi);
    color: var(--hi-ink);
  }
  .meta {
    display: grid;
    align-content: start;
    gap: 2px;
    min-width: 0;
    padding: var(--sp-2) var(--sp-3);
  }
  .meta b {
    overflow-wrap: break-word;
    font-size: var(--fs-small);
  }
  .meta small {
    color: var(--ink-2);
    font-size: var(--fs-small);
    overflow-wrap: break-word;
  }
  .more {
    display: flex;
    justify-content: center;
  }
  .quiet {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  /* phone: two small cards side by side, so twelve films do not make a very long page */
  @media (max-width: 719px) {
    .grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--sp-2);
    }
  }
</style>
