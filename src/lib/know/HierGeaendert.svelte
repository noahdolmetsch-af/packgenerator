<script>
  /**
   * «Das hat sich hier geändert» (Noah «1a 2a 3a 4a 5a» 30.11.2026, question 5a): one closed line in the «?» window of a page with the
   * newest updates that touch this page, each leading to its place in Me › What is new. Nothing stands there when no update touches the
   * page (Content first: no new block, only this line, closed).
   *   <HierGeaendert {rows} {prOf} {newest} onpick={close} />
   * newest: the version of the newest update (it is the top card, so its link carries no search).
   * rows: the updates (know/hiergeaendert.js changedHere), newest first.
   */
  import { ChevronRight } from '@lucide/svelte';
  import { t, locale } from '../i18n.svelte.js';
  import { newsWhen } from './neudatum.js';

  let { rows = [], prOf = () => null, newest = null, onpick = null } = $props();
  // the newest update is the card on top of the page, not a row of the list: it has no search to find it by
  const find = (e) => (e.version === newest ? '#/me/news' : `#/me/news?find=${encodeURIComponent(prOf(e) ?? e.version)}`);
</script>

{#if rows.length}
  <details class="hg" data-here-changed>
    <summary>{t('What changed here')}<span class="num">{rows.length}</span></summary>
    <ul>
      {#each rows as e (e.version)}
        <li>
          <a href={find(e)} onclick={() => onpick?.()} data-here-row={e.version}>
            <span><b>{t(e.title)}</b><small>{newsWhen(e.date, e.time, locale())}{prOf(e) ? ` · ${t('PR {n}', { n: prOf(e) })}` : ''}</small></span>
            <ChevronRight size={16} aria-hidden="true" />
          </a>
        </li>
      {/each}
    </ul>
  </details>
{/if}

<style>
  .hg {
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
  }
  .hg summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: var(--tap);
    cursor: pointer;
    font-weight: 600;
    color: var(--ink);
  }
  .hg .num {
    color: var(--ink-3);
    font-weight: 500;
  }
  .hg ul {
    list-style: none;
    margin: 0 0 8px;
    padding: 0;
  }
  .hg li + li {
    border-top: 1px solid var(--line);
  }
  .hg a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: var(--tap);
    padding: 6px 0;
    color: inherit;
    text-decoration: none;
  }
  .hg span {
    display: grid;
    gap: 2px;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .hg small {
    color: var(--ink-3);
  }
</style>
