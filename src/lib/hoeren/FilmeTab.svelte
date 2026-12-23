<script>
  /**
   * «Freie Filme» on Hören › Videos (Noah 21.12.2026 «c»): old films from the Internet Archive that play right in the app. One row of places
   * (Classics, Silent films, Educational films, Cartoons, All), a field that searches the chosen place, the films
   * as cards with the archive's picture, and «More films» (the next page of the archive). A tap plays the film on top of the tab, in the
   * archive's own player (loaded only after the tap). Why only these places: filme.js.
   * onwatch(stage): the tab puts the film on its stage (filmStage); stageId: the film on top.
   * A star at a card keeps the film under «My films» (the last chip; it needs no connection) and in the tab Favourites (Noah 23.12.2026 «D»):
   * st: the state of Hören (field `films`, the kept films), onput(next): saves it; this part offers the Undo. A kept film has the one menu of the
   * app (Change the name, Delete with Undo).
   */
  import { untrack } from 'svelte';
  import { Search, Play, WifiOff, Star } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import Seg from '../ui/Seg.svelte';
  import Btn from '../ui/Btn.svelte';
  import Empty from '../ui/Empty.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import RenameSheet from '../ui/RenameSheet.svelte';
  import { offerDone } from '../ui/rename.svelte.js';
  import { withFilm, withFilmRenamed, withoutFilm } from './meinefilme.js';
  import { ARTEN, artOf, wordOf, filmStage, posterUrl, lengthParts } from './filme.js';
  import { firstFilms, filmPage, moreFilms } from './filme-api.js';

  let { st, onput, onwatch, stageId = '', start = '' } = $props();
  const mine = $derived(st.films ?? []);
  // svelte-ignore state_referenced_locally
  let art = $state(start || 'klassiker'); // `start`: 'mine' when the address asks for a kept film
  let q = $state('');
  let asked = $state(''); // the word that is searched now
  let r = $state.raw(null); // { films, total, page, done, stale }
  let failed = $state(false);
  let busy = $state(false);
  let moreFailed = $state(false);
  let broken = $state.raw({}); // films whose picture did not come
  const options = $derived([...ARTEN.map((a) => ({ key: a.id, name: t(a.name) })), { key: 'mine', name: t('My films') }]);
  const inMine = $derived(art === 'mine');
  const keptIds = $derived(new Set(mine.map((f) => f.id)));
  const canSearch = $derived(wordOf(q).length >= 2);

  let seq = 0;
  async function load(force = false) {
    const my = ++seq;
    if (art === 'mine') return;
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
  // a star keeps a film under «My films» (and in the tab Favourites); the same star takes it out again, both with Undo
  async function change(next, text) {
    const before = JSON.parse(JSON.stringify(st));
    await onput(next);
    offerDone(text, () => onput(before));
  }
  function onkeep(f, on) {
    if (on) return change(withFilm(st, f), t('«{what}» is now under My films.', { what: f.title }));
    if (mine.some((x) => x.id === f.id)) return change(withoutFilm(st, f.id), t('«{what}» is no longer under My films.', { what: f.title }));
  }
  let renaming = $state(null);
  const line = (f) => {
    const l = lengthParts(f.min);
    const len = l ? (l.h ? `${l.h} h ${l.m} min` : `${l.m} min`) : '';
    return [f.year || '', len].filter(Boolean).join(' · ');
  };
</script>

<div class="filme" data-filme>
  <Seg options={options} value={art} onchange={(k) => (art = k)} label={t('Free films')} chips full={false} />
  {#if !inMine}
  <form class="find" role="search" onsubmit={submit}>
    <div class="row">
      <input type="search" bind:value={q} placeholder={t('Search films')} aria-label={t('Search free films')} enterkeyhint="search" maxlength="60" data-filme-q />
      <Btn kind="hi" icon={Search} label={t('Search')} explain={t('Searches the chosen place of free films; only the word goes out')} onclick={submit} disabled={!canSearch} data-filme-go />
    </div>
  </form>
  {/if}
  {#if asked && !inMine}
    <p class="quiet" data-filme-asked>
      {t('Films for «{q}» in «{place}»', { q: asked, place: t(artOf(art).name) })}
      <Btn kind="quiet" label={t('Show all films')} explain={t('Ends the search and shows the films of this place again')} onclick={clear} data-filme-clear />
    </p>
  {/if}

  {#if inMine}
    {#if mine.length}
      <p class="quiet">{t('Your kept films. They stay on this device and in your backup; a film plays from the archive after your tap.')}</p>
      <ul class="grid" data-filme-mine>
        {#each mine as f (f.id)}{@render card(f)}{/each}
      </ul>
    {:else}
      <Empty size="klein" text={t('Tap ☆ at a film: it stays here and in the tab «Favourites».')} action={{ label: t('Show all films'), onclick: () => (art = 'klassiker') }} />
    {/if}
  {:else if failed}
    <Empty size="klein" icon={WifiOff} text={t('The films could not be loaded. Probably there is no connection right now.')} action={{ label: t('Try again'), onclick: () => load(true) }} />
  {:else if !r}
    <Skeleton kind="list" rows={3} />
  {:else if !r.films.length}
    <Empty size="klein" text={t('No free film found for this word in this place.')} action={{ label: t('Show all films'), onclick: clear }} />
  {:else}
    {#if r.stale}<p class="quiet" data-filme-stale><WifiOff size={14} aria-hidden="true" /> {t('No connection. These are the films from the last time.')}</p>{/if}
    <ul class="grid" data-filme-list>
      {#each r.films as f (f.id)}{@render card(f)}{/each}
    </ul>
    {#if moreFailed}<p class="quiet" role="status">{t('The films could not be loaded. Probably there is no connection right now.')}</p>{/if}
    {#if !r.done}<div class="more"><Btn label={t('More films')} explain={t('Shows the next films of this place')} onclick={more} disabled={busy} aria-busy={busy ? 'true' : undefined} data-filme-more /></div>{/if}
  {/if}
  <p class="quiet">{t('Old films the Internet Archive offers free of charge. Many are silent or in English. The pictures come straight from archive.org, so the archive sees when this part is open; a film plays only after your tap.')}</p>
</div>

{#snippet card(f)}
  {@const kept = keptIds.has(f.id)}
  <li class="fc card" class:on={stageId === `f-${f.id}`} data-film-card={f.id}>
    <button type="button" class="pic" onclick={() => onwatch(filmStage(f))} aria-label={t('Play «{what}»', { what: f.title })} data-film-play>
      {#if !broken[f.id]}<img src={posterUrl(f.id)} alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror={() => (broken = { ...broken, [f.id]: true })} />{/if}
      <span class="pl" aria-hidden="true"><Play size={20} /></span>
    </button>
    <button type="button" class="favstar" class:is={kept} onclick={() => onkeep(f, !kept)} aria-pressed={kept} aria-label={kept ? t('«{what}» is under My films. Tap to take it out.', { what: f.title }) : t('Keep «{what}» under My films', { what: f.title })} data-explain={kept ? t('Under «My films». Tap to take it out.') : t('Keeps the film under «My films» and in the tab Favourites')} data-film-star><Star size={20} fill={kept ? 'currentColor' : 'none'} aria-hidden="true" /></button>
    <div class="meta">
      <span class="tx">
        <b>{f.title}</b>
        {#if line(f) || f.maker}<small>{[line(f), f.maker].filter(Boolean).join(' · ')}</small>{/if}
      </span>
      {#if kept}<span class="mn"><ItemMenu name={f.title} verbs={{ rename: () => (renaming = f), remove: () => onkeep(f, false) }} /></span>{/if}
    </div>
  </li>
{/snippet}

{#if renaming}
  <RenameSheet
    kicker={t('My films')}
    title={t('Rename film')}
    value={renaming.title}
    hint={t('The film itself stays as it is.')}
    max={90}
    onsave={(n) => {
      const nm = n.trim();
      if (!nm) return t('The film needs a name.');
      change(withFilmRenamed(st, renaming.id, nm), t('Film renamed to «{name}».', { name: nm }));
    }}
    onclose={() => (renaming = null)}
  />
{/if}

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
    position: relative;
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
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--sp-1);
    min-width: 0;
    padding: var(--sp-2) var(--sp-3);
  }
  .mn {
    flex: none;
  }
  .tx {
    display: grid;
    align-content: start;
    gap: 2px;
    min-width: 0;
  }
  .favstar {
    position: absolute;
    top: var(--sp-1);
    right: var(--sp-1);
    display: grid;
    place-items: center;
    width: var(--tap-sq);
    height: var(--tap-sq);
    border: 0;
    border-radius: 50%;
    background: color-mix(in srgb, var(--paper) 88%, transparent);
    color: var(--ink-2);
    cursor: pointer;
  }
  .favstar.is {
    color: var(--accent-ink, var(--brand));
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
