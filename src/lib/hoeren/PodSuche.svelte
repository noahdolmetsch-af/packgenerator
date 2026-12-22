<script>
  /**
   * «Suche über alle Podcasts» (Noah 21.12.2026, answer «Dazu fyyd», which includes the free search): one field on top of Podcasts searches
   * the whole free Apple directory for shows and episodes, and fyyd.de (free German directory, through our server) for more shows. A show opens its window with all its episodes (SendungSheet); an episode plays
   * like on the page (the page's rows). Only the search word goes out. × clears the results.
   * rows: the page's snippet for a list of episodes; onshow({ id, name }).
   */
  import { Search, X, WifiOff, ChevronRight } from '@lucide/svelte';
  import { t, tn } from '../i18n.svelte.js';
  import Btn from '../ui/Btn.svelte';
  import Section from '../ui/Section.svelte';
  import Empty from '../ui/Empty.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import { searchAll } from './api.js';

  let { rows, onshow } = $props();
  let typed = $state('');
  let asked = $state('');
  let res = $state.raw(null);
  let busy = $state(false);
  let failed = $state(false);
  let field = $state(null);
  let ask = 0;
  async function search(ev) {
    ev?.preventDefault();
    const q = typed.trim();
    if (q.length < 2) return;
    const mine = ++ask;
    asked = q;
    busy = true;
    failed = false;
    try {
      const r = await searchAll(q);
      if (mine === ask) res = r;
    } catch {
      if (mine === ask) failed = true;
    } finally {
      if (mine === ask) busy = false;
    }
  }
  function clear() {
    ask++;
    typed = '';
    asked = '';
    res = null;
    busy = false;
    failed = false;
  }
</script>

<div class="ps" data-pod-search>
  <form class="find" role="search" onsubmit={search}>
    <input type="search" bind:this={field} bind:value={typed} placeholder={t('Search all podcasts')} aria-label={t('Search all podcasts')} enterkeyhint="search" maxlength="60" data-pod-q />
    <Btn icon={Search} label={t('Search')} explain={t('Searches Apple Podcasts and the German directory fyyd; only the word goes out')} onclick={search} disabled={typed.trim().length < 2} data-pod-go />
  </form>

  {#if asked}
    <div class="res" data-pod-results>
      <div class="head">
        <b>{t('Results for «{what}»', { what: asked })}</b>
        <Btn kind="quiet" icon={X} label={t('Close search')} explain={t('Removes the results')} onclick={clear} data-pod-clear />
      </div>
      {#if busy}
        <Skeleton kind="list" rows={3} />
      {:else if failed}
        <Empty icon={WifiOff} size="klein" text={t('The directory could not be reached. Probably there is no connection right now.')} action={{ label: t('Try again'), onclick: search }} />
      {:else if res && !res.shows.length && !res.eps.length}
        <Empty size="klein" text={t('Nothing found. Try another word.')} action={{ label: t('Search again'), onclick: () => field?.focus() }} />
      {:else if res}
        {#if res.shows.length}
          <Section title={t('Shows')} sub={tn(res.shows.length, '{n} show', '{n} shows')}>
            <ul class="card slist" data-pod-shows>
              {#each res.shows as s (s.id)}
                <li><button type="button" class="srow sbtn" onclick={() => onshow({ id: s.id, name: s.name })} data-pod-show={s.id}><span class="sm"><b>{s.name}</b>{#if s.maker || s.src}<small>{[s.maker, s.src === 'fyyd' ? 'fyyd' : ''].filter(Boolean).join(' · ')}</small>{/if}</span><ChevronRight size={16} aria-hidden="true" /></button></li>
              {/each}
            </ul>
          </Section>
        {/if}
        {#if res.eps.length}
          <Section title={t('Episodes')} sub={tn(res.eps.length, '{n} episode', '{n} episodes')}>
            {@render rows(res.eps)}
          </Section>
        {/if}
      {/if}
    </div>
  {/if}
</div>

<style>
  .ps {
    display: grid;
    gap: var(--sp-3);
  }
  .find {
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
  .res {
    display: grid;
    gap: var(--sp-3);
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--sp-2);
  }
  .sbtn {
    width: 100%;
    border: 0;
    background: transparent;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
</style>
