<script>
  /**
   * «Playlist» on the meditation page (Noah 30.11.2026 «1a 2a 3a 4a 5b»): the user's own YouTube playlists as
   * a card right under the timer. Several lists with a name (rename, remove with Undo), the player loads only
   * after a tap (youtube-nocookie), «Start with playlist» runs the timer along (the session counts as
   * meditation, kind «Guided», soft end bell), «Open in YouTube» is the way to hear it with the screen locked.
   * One calm sentence «Maybe today» (time of day, today's session, battery or mood), never a must.
   * Rules: src/lib/medplaylist.js. Nothing is preset: the links are the user's own and stay on this device.
   */
  import { onMount } from 'svelte';
  import { Play, ExternalLink, X, ChevronDown } from '@lucide/svelte';
  import { liveQuery } from 'dexie';
  import RenameSheet from '../ui/RenameSheet.svelte';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { offerRename, offerDone } from '../ui/rename.svelte.js';
  import { db } from '../db.js';
  import { putSetting } from '../flowdb.js';
  import { zurichHour } from '../flowms.js';
  import { beginMed } from '../flow/hobby/medstart.js';
  import { PLAYLISTS_KEY, SUGGEST_KEY, GUIDED_ART, playlistsOf, curOf, newPlaylist, addPlaylist, pickPlaylist, renamePlaylist, removePlaylist, restorePlaylist, embedUrl, openUrl, YT_ORIGIN, SKIP_MAX, ytError, isBlocked, YT_LISTEN, YT_NEXT, suggestOf, medSuggest, SUGGEST_TEXT, playlistParams, cleanHash, withImported } from '../medplaylist.js';
  import { t, tn } from '../i18n.svelte.js';

  // flat: a part of the card «Klang und Audio» (Meditation page): no card of its own, a h3, a hairline above (Noah 29.12.2026 «alle befunde bauen»)
  let { data, actId = 'meditation', minutes = 20, today, done = false, flat = false } = $props();

  const setQ = liveQuery(() => db.settings.bulkGet([PLAYLISTS_KEY, SUGGEST_KEY]));
  const ansQ = $derived(liveQuery(() => (db.abAnswers ? db.abAnswers.where('day').equals(today).toArray().catch(() => []) : [])));
  const store = $derived(playlistsOf($setQ?.[0]?.value));
  const cur = $derived(curOf(store));
  const sug = $derived(medSuggest({ hour: zurichHour(new Date().toISOString()), done, rows: $ansQ ?? [], today, setting: $setQ?.[1]?.value }));

  const save = (v) => putSetting(db, PLAYLISTS_KEY, v);
  const fresh = async () => playlistsOf((await db.settings.get(PLAYLISTS_KEY))?.value);
  let playing = $state(false);
  let frame = $state(null);
  let skipped = $state(0);
  let adding = $state(false);
  let renaming = $state(false);
  let fTitle = $state('');
  let fUrl = $state('');
  let bad = $state(false);
  let online = $state(typeof navigator === 'undefined' ? true : navigator.onLine !== false);
  $effect(() => {
    const up = () => (online = true);
    const down = () => (online = false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  });

  // A blocked video (the owner forbids embedding) is skipped by itself (Noah 22.12.2026 «a»): the player reports the error, the page asks for the next video
  $effect(() => {
    if (!playing) return;
    skipped = 0;
    const onMsg = (e) => {
      if (e.origin !== YT_ORIGIN || !frame || e.source !== frame.contentWindow) return;
      const code = ytError(e.data);
      if (code == null || !isBlocked(code) || skipped >= SKIP_MAX) return;
      skipped += 1;
      frame.contentWindow.postMessage(YT_NEXT, YT_ORIGIN);
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  });
  const listen = () => frame?.contentWindow?.postMessage(YT_LISTEN, YT_ORIGIN);

  // «Add by address» (Noah 21.12.2026 «c»): #/flow/act/meditation?playlist=<address>&name=<name> adds that list once, then the address is clean again
  onMount(async () => {
    const want = playlistParams(location.hash);
    if (!want) return;
    history.replaceState(history.state, '', cleanHash(location.hash));
    const was = await fresh();
    const r = withImported(was, want.url, want.name, t('Playlist'));
    if (!r) {
      offerDone(t('That is not a YouTube link.'));
      return;
    }
    await save(r.store);
    if (!r.added) {
      offerDone(t('«{name}» is already in your playlists.', { name: r.pl.title }));
      return;
    }
    const name = r.store.items.find((x) => x.id === r.pl.id)?.title ?? r.pl.title;
    offerDone(t('«{name}» added to your playlists.', { name }), async () => save(was));
  });

  const pick = (id) => {
    playing = false;
    return save(pickPlaylist(store, id));
  };
  async function add(e) {
    e.preventDefault();
    const pl = newPlaylist(fTitle, fUrl);
    bad = !pl;
    if (!pl) return;
    playing = false;
    await save(addPlaylist(store, pl, t('Playlist')));
    fTitle = '';
    fUrl = '';
    adding = false;
  }
  async function rename(name) {
    const was = cur.title;
    const id = cur.id;
    await save(renamePlaylist(store, id, name));
    offerRename(name.trim(), async () => save(renamePlaylist(await fresh(), id, was)));
  }
  async function remove() {
    const pl = cur;
    const at = store.items.findIndex((x) => x.id === pl.id);
    playing = false;
    await save(removePlaylist(store, pl.id));
    offerDone(t('«{name}» removed.', { name: pl.title }), async () => save(restorePlaylist(await fresh(), pl, at)));
  }

  /** The session: the timer runs along, the video plays on this page (the running view opens above it). */
  function startWith(min) {
    if (!cur) return;
    playing = true;
    beginMed(actId, data, { minutes: min, bowl: { mode: 'none' }, sound: 'bell', endSound: 'bell', art: GUIDED_ART, name: cur.title });
  }
  const hideToday = () => putSetting(db, SUGGEST_KEY, { ...suggestOf($setQ?.[1]?.value), day: today });
  const turnOff = () => putSetting(db, SUGGEST_KEY, { ...suggestOf($setQ?.[1]?.value), off: true });
</script>

<section class="{flat ? 'flat' : 'surf pad'} pl" class:slim={!store.items.length && !adding} aria-labelledby="m-pl" data-playlist-card>
  {#if !store.items.length && !adding}
    <!-- empty: one short row that says why and what to do (Fertig-Regel 4); it keeps the page calm until a list is added -->
    <div class="srow">
      <div class="st">
        <svelte:element this={flat ? 'h3' : 'h2'} id="m-pl" class="h2">{t('Playlist')}</svelte:element>
        <p class="hint" data-empty>{t('No playlist yet.')}</p>
      </div>
      <button type="button" class="btn" onclick={() => (adding = true)} data-playlist-first>{t('+ Playlist')}</button>
    </div>
  {:else}
    <div class="hl"><svelte:element this={flat ? 'h3' : 'h2'} id="m-pl" class="h2">{t('Playlist')}</svelte:element>{#if cur}<ItemMenu name={cur.title} verbs={{ rename: () => (renaming = true), remove }} />{/if}</div>
    {#if store.items.length}
      <div class="chips" role="group" aria-label={t('Your playlists')}>
        {#each store.items as x (x.id)}
          <button type="button" class="chip" class:on={x.id === store.cur} aria-pressed={x.id === store.cur} onclick={() => pick(x.id)} data-playlist={x.id}>{x.title}</button>
        {/each}
        <button type="button" class="chip new" onclick={() => (adding = !adding)} aria-expanded={adding} data-playlist-add>{t('+ Playlist')}</button>
      </div>
    {/if}

    {#if adding}
      <form class="add" onsubmit={add} data-playlist-form>
        <label><span class="flbl">{t('Name')}</span><input class="inp" bind:value={fTitle} maxlength="60" placeholder={t('for example Morning')} /></label>
        <label><span class="flbl">{t('YouTube link')}</span><input class="inp" type="url" inputmode="url" bind:value={fUrl} placeholder="https://" /></label>
        {#if bad}<p class="bad">{t('That is not a YouTube link.')}</p>{/if}
        <p class="hint">{t('A playlist or a single video. The link stays on this device.')}</p>
        <div class="row2"><button type="submit" class="btn hi">{t('Add playlist')}</button><button type="button" class="btn" onclick={() => ((adding = false), (bad = false))}>{t('Cancel')}</button></div>
      </form>
    {/if}

    {#if cur}
      {#if sug}
        <div class="sug" data-playlist-suggest>
          <p>{t(SUGGEST_TEXT[sug.key], { n: sug.minutes })}</p>
          <p class="acts"><button type="button" class="lk" onclick={() => startWith(sug.minutes)} data-suggest-start>{t('Start · {n} min', { n: sug.minutes })}</button>
          <button type="button" class="lk quiet" onclick={hideToday} data-suggest-hide>{t('Not today')}</button>
          <button type="button" class="lk quiet" onclick={turnOff} data-suggest-off>{t('Turn off')}</button></p>
        </div>
      {/if}
      <button type="button" class="btn go" onclick={() => startWith(minutes)} data-playlist-start>
        <Play size={24} aria-hidden="true" />{t('Start with playlist · {n} min', { n: minutes })}
      </button>
      <div class="two">
        {#if !playing}<button type="button" class="btn" onclick={() => (playing = true)} data-playlist-play><Play size={16} aria-hidden="true" />{t('Just play')}</button>{/if}
        <a class="btn" href={openUrl(cur)} target="_blank" rel="noopener noreferrer" data-playlist-open><ExternalLink size={16} aria-hidden="true" />{t('Open in YouTube')}</a>
      </div>

      {#if playing}
        {#if online}
          <div class="vid" data-playlist-player>
            <iframe bind:this={frame} onload={listen} title={t('Player: {name}', { name: cur.title })} src={embedUrl(cur, { api: location.origin })} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
          </div>
          <p class="hint" data-playlist-blocked>{#if skipped}{tn(skipped, '{n} blocked video skipped.', '{n} blocked videos skipped.')}{' '}{/if}{t('Does the player say «This video is unavailable»? Then the owner of that video has blocked embedding. The player skips such videos by itself; if it stays stuck, use «Open in YouTube».')}</p>
        {:else}
          <p class="hint" data-playlist-offline>{t('You are offline. The player needs the internet; the timer works without it.')}</p>
        {/if}
        <button type="button" class="lk" onclick={() => (playing = false)}><X size={16} aria-hidden="true" />{t('Close the player')}</button>
      {/if}

      <details class="fine" data-playlist-note>
        <summary>{t('Good to know about the player')}<ChevronDown size={16} aria-hidden="true" /></summary>
        <p class="hint">{t('The player loads only after you tap. With the screen locked the video stops; to listen in the background, use «Open in YouTube».')}</p>
      </details>
    {/if}
  {/if}
</section>

{#if renaming && cur}<RenameSheet kicker={t('Playlist')} title={t('Rename playlist')} value={cur.title} max={60} onsave={rename} onclose={() => (renaming = false)} />{/if}

<style>
  .pad {
    padding: 16px 18px;
    min-width: 0;
  }
  .hl {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    margin-bottom: 10px;
  }
  .slim:not(.flat) {
    padding-top: 10px;
    padding-bottom: 10px;
  }
  .fine {
    margin-top: 8px;
    font-size: var(--fs-small);
    color: var(--ink-2);
  }
  .fine summary {
    display: flex;
    align-items: center;
    gap: 4px;
    list-style: none;
    min-height: var(--tap);
    cursor: pointer;
  }
  .fine .hint {
    margin: 0 0 8px;
  }
  .srow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .st .hint {
    margin: 0;
  }
  .h2 {
    margin: 0;
    font: 700 var(--fs-sub)/1.2 var(--font-brand);
  }
  .hl p {
    margin: 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 12px;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--tap);
    padding: 0 16px;
    border: 1.5px solid var(--line-strong);
    border-radius: 999px;
    background: var(--paper);
    color: var(--ink);
    font: 600 var(--fs-body)/1.2 var(--font-body);
    cursor: pointer;
  }
  .chip.on {
    background: var(--ink);
    border-color: var(--ink);
    color: var(--paper);
  }
  .chip.new {
    border-style: dashed;
    color: var(--ink-2);
    font-weight: 500;
  }
  .add {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 0 0 14px;
    padding: 12px;
    border-radius: 12px;
    background: var(--paper-2);
  }
  .flbl {
    display: block;
    margin-bottom: 4px;
    font-size: var(--fs-small);
    font-weight: 600;
  }
  .row2 {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .bad {
    margin: 0;
    color: var(--bad);
    font-size: var(--fs-small);
  }
  .hint {
    margin: 10px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .add .hint {
    margin: 0;
  }
  .sug {
    margin: 0 0 12px;
    font-size: var(--fs-body);
  }
  .sug p {
    margin: 0;
    line-height: 1.5;
  }
  .sug .acts {
    display: flex;
    flex-wrap: wrap;
    column-gap: 14px;
    margin-top: 2px;
  }
  .lk {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: var(--tap);
    padding: 0 8px 0 0;
    border: 0;
    background: none;
    color: var(--ink);
    font: 600 var(--fs-small)/1.2 var(--font-body);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  .lk.quiet {
    color: var(--ink-2);
    font-weight: 500;
  }
  .go {
    width: 100%;
    min-height: 64px;
    gap: 10px;
    border-radius: var(--r-4);
    font: 700 var(--fs-sub)/1.2 var(--font-body);
  }
  .two {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-top: 10px;
  }
  .two .btn {
    flex: 1 1 0;
    padding-inline: 10px;
    white-space: nowrap;
  }
  .vid {
    position: relative;
    aspect-ratio: 16 / 9;
    margin-top: 12px;
    border-radius: 12px;
    background: var(--ink);
    overflow: hidden;
  }
  .vid iframe {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
  }
</style>
