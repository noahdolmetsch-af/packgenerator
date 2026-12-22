<script>
  /**
   * «Hörbücher» big page: a book from a shelf, first as a window (Noah 21.12.2026, card «Erst Kapitel und Info»): cover, title, author and
   * length, the short text of the archive (who reads it), the chapters each to play on its own; in the foot «Listen» (from where you stopped)
   * and the star (on the shelf «My bookshelf»). The text and the chapters come from the Internet Archive on opening (buecher-api.js bookInfo).
   * With a tour within a week (idea 1, answer 4a) a line «For your tour …» with «Save for the tour» stands above the chapters (TourLaden).
   * Its bookmarks (Hörbuch-Idee 3, Noah 22.12.2026 «Knopf im Player, Liste im Buch», schlaf.js) stand above the chapters: a tap plays from there,
   * ⋯ deletes with Undo (lesezeichen-db.js removeBookmark, offerDone).
   * b: { id, title, author, min }; at: the chapter you are at (or 0); mine: starred; ride: { min, day } of the tour or null; onstar(b, on); onclose.
   */
  import { untrack } from 'svelte';
  import { liveQuery } from 'dexie';
  import { X, Play, Pause, Star, Loader, WifiOff, Bookmark } from '@lucide/svelte';
  import { db } from '../db.js';
  import ItemMenu from '../ui/ItemMenu.svelte';
  import { HOEREN_KEY, stateOf } from './hoeren.js';
  import { bookmarksOfBook } from './schlaf.js';
  import { removeBookmark, markPlace } from './lesezeichen-db.js';
  import { t } from '../i18n.svelte.js';
  import { backClose } from '../ui/backclose.js';
  import Btn from '../ui/Btn.svelte';
  import { pl, play } from './player.svelte.js';
  import { clock } from './player.js';
  import { hoursOf } from './buecher.js';
  import { bookInfo } from './buecher-api.js';
  import Cover from './BuchCover.svelte';
  import NextButton from './NextButton.svelte';
  import TourLaden from './TourLaden.svelte';
  import { fromItem } from './queue.js';

  let { b, at = 0, mine = false, ride = null, onstar, onclose } = $props();
  let dialog;
  let info = $state.raw(null);
  let failed = $state(false);
  const on = $derived(pl.e?.book === b.id);
  const playing = $derived(on && pl.playing);

  async function load() {
    failed = false;
    try {
      info = await bookInfo(b);
      if (!info.items.length) failed = true;
    } catch {
      failed = true;
    }
  }
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
    untrack(load);
  });
  function listen() {
    if (on) return play(pl.e);
    if (!info?.items.length) return;
    play(info.items[Math.min(Math.max(1, at || 1), info.items.length) - 1]);
  }
  const stQ = liveQuery(async () => stateOf((await db.settings.get(HOEREN_KEY))?.value));
  const marks = $derived($stQ ? bookmarksOfBook($stQ, b.id) : []);
  // a bookmark plays its chapter from the list of the book (so the next chapter follows), else as it was kept
  const playMark = (m) => play(info?.items.find((c) => c.chapter === m.e.chapter) ?? m.e, { at: m.t });
  const label = $derived(playing ? t('Pause') : on ? t('Go on') : at > 1 ? t('Go on at chapter {n}', { n: at }) : t('Listen'));
</script>

<dialog class="sheet vdlg bi" bind:this={dialog} use:backClose {onclose} aria-labelledby="bi-h" data-book-info={b.id}>
  <div class="vd-head">
    <div class="vd-t top">
      <Cover id={b.id} size={72} />
      <div class="tt">
        <h2 id="bi-h">{b.title}</h2>
        <small>{[b.author, hoursOf(b.min)].filter(Boolean).join(' · ')}</small>
      </div>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  {#if marks.length}
    <h3 class="chh">{t('Bookmarks')}</h3>
    <ul class="chs" data-book-marks>
      {#each marks as m (`${m.e.id}-${m.at}`)}
        <li data-book-mark={m.e.chapter}>
          <button type="button" class="ch" onclick={() => playMark(m)} aria-label={t('Play from {place}', { place: markPlace(m) })} data-book-mark-play>
            <Bookmark size={16} aria-hidden="true" />
            <span class="ct">{m.e.title}</span>
            <span class="num len">{markPlace(m)}</span>
          </button>
          <ItemMenu name={`${m.e.title} · ${markPlace(m)}`} verbs={{ remove: () => removeBookmark(m) }} />
        </li>
      {/each}
    </ul>
  {/if}

  {#if failed}
    <p class="quiet" role="alert" data-book-info-failed><WifiOff size={14} aria-hidden="true" /> {t('The chapters could not be loaded. Probably there is no connection.')}</p>
    <Btn label={t('Try again')} explain={t('Asks the archive again')} onclick={load} />
  {:else if !info}
    <p class="quiet"><Loader size={14} aria-hidden="true" /> {t('Loading …')}</p>
  {:else}
    {#if info.about}<p class="about" data-book-about>{info.about}</p>{/if}
    {#if ride}<TourLaden {b} {at} rideMin={ride.min} day={ride.day} />{/if}
    <h3 class="chh">{t('{n} chapters', { n: info.items.length })}</h3>
    <ol class="chs" data-book-info-list>
      {#each info.items as c (c.id)}
        {@const cOn = pl.e?.id === c.id}
        <li class:on={cOn} data-chapter={c.chapter}>
          <button type="button" class="ch" onclick={() => play(c)} data-chapter-play aria-label={cOn && pl.playing ? t('Pause') : t('Play «{what}»', { what: c.title })}>
            {#if cOn && pl.playing}<Pause size={16} aria-hidden="true" />{:else}<Play size={16} aria-hidden="true" />{/if}
            <span class="ct">{c.title}</span>
            {#if c.sec}<span class="num len">{clock(c.sec)}</span>{/if}
          </button>
          <NextButton q={fromItem(c)} />
        </li>
      {/each}
    </ol>
  {/if}

  <div class="vd-foot">
    <button type="button" class="btn star" class:is={mine} onclick={() => onstar(b, !mine)} aria-pressed={mine} data-book-info-star><Star size={16} fill={mine ? 'currentColor' : 'none'} aria-hidden="true" /> {mine ? t('On your shelf') : t('Keep|book')}</button>
    <button type="button" class="btn hi" onclick={listen} disabled={!info?.items.length} data-book-info-play>{#if playing}<Pause size={16} aria-hidden="true" />{:else}<Play size={16} aria-hidden="true" />{/if} {label}</button>
  </div>
</dialog>

<style>
  .bi {
    width: min(560px, calc(100vw - 24px));
  }
  .top {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    min-width: 0;
  }
  .tt {
    display: grid;
    min-width: 0;
  }
  .tt h2 {
    margin: 0;
    font-size: var(--fs-section);
    overflow-wrap: break-word;
  }
  .tt small,
  .quiet {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .quiet {
    margin: 0 0 var(--sp-2);
  }
  .about {
    margin: 0 0 var(--sp-3);
    font-size: var(--fs-small);
    line-height: 1.45;
  }
  .chh {
    margin: 0 0 var(--sp-1);
    font-size: var(--fs-label);
    color: var(--ink-2);
  }
  .chs {
    display: grid;
    gap: 2px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .chs li {
    display: flex;
    align-items: center;
    gap: 2px;
  }
  .ch {
    display: flex;
    align-items: center;
    gap: var(--sp-2);
    width: 100%;
    min-height: var(--tap);
    padding: 0 var(--sp-2);
    border: 0;
    border-radius: var(--r-3);
    background: transparent;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .ch:hover {
    background: var(--line);
  }
  .chs li.on .ch {
    background: var(--accent-soft, var(--paper-2));
    font-weight: 600;
  }
  .ct {
    flex: 1;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .len {
    flex: none;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .star.is {
    color: var(--accent-ink, var(--brand));
  }
</style>
