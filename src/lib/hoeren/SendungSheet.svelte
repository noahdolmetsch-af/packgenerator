<script>
  /**
   * «Mehr Folgen» (Noah 21.12.2026, answer c): one show as a window with all the episodes Apple's free directory lists (up to 200, newest first),
   * 20 at a time with «Load more»; each episode plays, can be saved and kept on the phone like on the page (the page's rows). In the foot the
   * star (favourite show) and «Close». Only the show's number goes out (api.js showAll).
   * show: { id, name }; fav: is it a favourite; onfav(show, on) (none for a show of fyyd: favourites are asked at Apple); rows: the page's
   * snippet for a list of episodes; onclose.
   * «Ältere Folgen» (Noah 21.12.2026 «Dazu alle Folgen per RSS»): at the end of the list our server reads the show's own feed (api.js feedAll),
   * which has the episodes Apple does not list any more. A show of fyyd (id «fy…», «Dazu fyyd») loads its episodes page by page from fyyd.
   */
  import { untrack } from 'svelte';
  import { X, Star, Loader, WifiOff, Headphones, History } from '@lucide/svelte';
  import { t, tn } from '../i18n.svelte.js';
  import { backClose } from '../ui/backclose.js';
  import Btn from '../ui/Btn.svelte';
  import Section from '../ui/Section.svelte';
  import { showAll, feedAll, fyydShow } from './api.js';
  import { SHOW_ALL, isFyyd, withOlder } from './hoeren.js';

  let { show, fav = false, onfav = undefined, rows, onclose } = $props();
  const STEP = 20;
  let dialog;
  let data = $state.raw(null);
  let failed = $state(false);
  let n = $state(STEP);
  let artOk = $state(true);
  // the older episodes: 'idle' (button), 'busy', 'failed', 'done' (all there)
  let older = $state('idle');
  const fy = isFyyd(show.id);

  async function load() {
    failed = false;
    try {
      data = fy ? await fyydShow(show.id, 0) : await showAll(show.id);
    } catch {
      failed = true;
    }
  }
  async function loadOlder() {
    older = 'busy';
    try {
      if (fy) {
        const r = await fyydShow(show.id, data.next);
        data = { ...data, eps: withOlder(data.eps, r.eps).eps, next: r.next };
        older = 'idle';
      } else {
        const m = withOlder(data.eps, await feedAll(show.id, name));
        data = { ...data, eps: m.eps };
        older = 'done';
      }
      n += STEP;
    } catch {
      older = 'failed';
    }
  }
  const canOlder = $derived(!!data && (fy ? data.next != null : !!data.feed && older !== 'done'));
  $effect(() => {
    if (dialog && !dialog.open) dialog.showModal();
    untrack(load);
  });
  const name = $derived(data?.name || show.name);
</script>

<dialog class="sheet vdlg ss" bind:this={dialog} use:backClose {onclose} aria-labelledby="ss-h" data-sendung={show.id}>
  <div class="vd-head">
    <div class="vd-t top">
      {#if data?.art && artOk}<img class="art" src={data.art} alt="" width="64" height="64" loading="lazy" onerror={() => (artOk = false)} />{:else}<span class="art none" aria-hidden="true"><Headphones size={24} /></span>{/if}
      <div class="tt">
        <h2 id="ss-h">{name}</h2>
        {#if data}<small data-sendung-count>{[data.maker, tn(fy && data.n > data.eps.length ? data.n : data.eps.length, '{n} episode', '{n} episodes')].filter(Boolean).join(' · ')}</small>{/if}
      </div>
    </div>
    <button type="button" class="vd-x" aria-label={t('Close')} onclick={() => dialog.close()}><X size={20} aria-hidden="true" /></button>
  </div>

  {#if failed}
    <p class="quiet" role="alert" data-sendung-failed><WifiOff size={14} aria-hidden="true" /> {t('The episodes could not be loaded. Probably there is no connection right now.')}</p>
    <Btn label={t('Try again')} explain={t('Asks the directory again')} onclick={load} />
  {:else if !data}
    <p class="quiet"><Loader size={14} aria-hidden="true" /> {t('Loading …')}</p>
  {:else if !data.eps.length}
    <p class="quiet" data-sendung-empty>{t('The directory lists no episode of this show right now.')}</p>
  {:else}
    <div data-sendung-list><Section title={t('Episodes')}>{@render rows(data.eps.slice(0, n))}</Section></div>
    {#if n < data.eps.length}
      <div class="more"><Btn label={t('Load more')} explain={t('Shows more episodes of this show')} onclick={() => (n += STEP)} data-sendung-more /></div>
    {:else if older === 'busy'}
      <p class="quiet" data-sendung-older-busy><Loader size={14} aria-hidden="true" /> {t('Looking for older episodes …')}</p>
    {:else if older === 'failed'}
      <p class="quiet" role="alert" data-sendung-older-failed><WifiOff size={14} aria-hidden="true" /> {t('The older episodes could not be loaded right now.')}</p>
      <div class="more"><Btn label={t('Try again')} explain={t('Asks for the older episodes again')} onclick={loadOlder} /></div>
    {:else if canOlder}
      <div class="more"><Btn icon={History} label={fy ? t('Load more') : t('Load older episodes')} explain={fy ? t('Shows more episodes of this show') : t('Reads all episodes from the show’s own feed; only the show’s number goes to our server')} onclick={loadOlder} data-sendung-older /></div>
    {:else if fy || older === 'done' || data.eps.length < SHOW_ALL}
      <p class="quiet" data-sendung-end>{t('These are all episodes of this show.')}</p>
    {:else}
      <p class="quiet" data-sendung-end>{t('These are the newest 200 episodes the directory lists.')}</p>
    {/if}
  {/if}

  <div class="vd-foot">
    {#if onfav}<button type="button" class="btn star" class:is={fav} onclick={() => onfav({ id: show.id, name }, !fav)} aria-pressed={fav} data-sendung-fav><Star size={16} fill={fav ? 'currentColor' : 'none'} aria-hidden="true" /> {fav ? t('Favourite show') : t('Make a favourite')}</button>{/if}
    <button type="button" class="btn hi" onclick={() => dialog.close()}>{t('Done')}</button>
  </div>
</dialog>

<style>
  .ss {
    width: min(640px, calc(100vw - 24px));
  }
  .top {
    display: flex;
    align-items: center;
    gap: var(--sp-3);
    min-width: 0;
  }
  .art {
    flex: none;
    width: 64px;
    height: 64px;
    border-radius: var(--r-2);
    object-fit: cover;
    background: var(--paper-2);
  }
  .art.none {
    display: grid;
    place-items: center;
    color: var(--ink-2);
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
  .more {
    display: flex;
    justify-content: center;
    margin-top: var(--sp-3);
  }
  .star.is {
    color: var(--accent-ink, var(--brand));
  }
</style>
