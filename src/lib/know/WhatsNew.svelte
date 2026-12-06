<script>
  /**
   * v0.35.0 (Noah, every release from now on): "New in the last updates" at the top of "What the
   * app can do". The last versions open, each with 1-4 points in plain words and "Try it" to the
   * exact place; the older versions fold away (whatsnew.js), back to the first version, in calm
   * groups by version range (each folded again). A version is a small neutral badge; the date
   * shows only when it differs from the version above (no repeated labels).
   */
  import { ChevronRight, Star } from '@lucide/svelte';
  import { t, locale } from '../i18n.svelte.js';
  import { goOf, hrefOf } from './newsgo.js';
  import { goNews } from './newsRun.js';
  import { WHATS_NEW as NEWEST, NEWS_INDEX_ALL, splitNews, groupOlder, shortVersion } from '../whatsnew.js';

  // «Tempo» (Noah «1a-5a» 05.12.2026): the card starts with the newest versions and the number of the older ones (the short list of the
  // start). The whole list (every text of all versions, 800 KB) loads when «Older updates» is opened, not with the page.
  const { recent } = splitNews(NEWEST);
  const olderCount = NEWS_INDEX_ALL.length - recent.length;
  let groups = $state([]);
  const opened = typeof location !== 'undefined' && /[?&]news\b/.test(location.hash);
  const day = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' });
  // «Ausprobieren» (Noah 27.10.2026 «1a»): each line to its exact place (know/newsgo.js)
  const go = (p, e) => goNews(p, e);
  const linkOf = (p) => hrefOf(goOf(p)) ?? (goOf(p) ? '#/me/news' : null);
  // The older updates are drawn when their fold is opened. Folded, the 400 versions made 22'000 elements and blocked the phone for
  // 2 to 3 seconds (measured) before the page was there; each range draws its versions when it is opened.
  let olderOpen = $state(false);
  let rangeOpen = $state({});
  async function openOlder(on) {
    olderOpen = on;
    if (on && !groups.length) groups = groupOlder(splitNews((await import('../whatsnew-all.js')).WHATS_NEW).older);
  }
</script>

{#snippet version(e, prev)}
  <div class="ver" data-version={e.version}>
    <h3>
      <span class="badge num"><span class="sr">{t('Version {v}', { v: shortVersion(e.version) })}</span><span aria-hidden="true">{shortVersion(e.version)}</span></span>
      {#if !prev || prev.date !== e.date}<span class="date">{day(e.date)}</span>{/if}
    </h3>
    <ul>
      {#each e.points as p (p.text)}
        <!-- v0.40.0 (design check R2): the whole row leads to the place, only a ›; no "Try it" on every row. -->
        <li>
          {#if linkOf(p)}
            <a class="try" href={linkOf(p)} onclick={(ev) => go(p, ev)}><span class="pt">{t(p.text)}</span><ChevronRight size={16} aria-hidden="true" /></a>
          {:else}
            <span class="pt">{t(p.text)}</span>
          {/if}
        </li>
      {/each}
    </ul>
  </div>
{/snippet}

{#snippet list(entries)}
  <div class="vers">
    {#each entries as e, i (`${e.version}-${i}`)}{@render version(e, entries[i - 1])}{/each}
  </div>
{/snippet}

<!-- v0.40.0 (Noah 9a, design check R1): the list is one row "New in 0.40 · 0.39 · 0.38  12 ›", folded;
     it opens by itself when Today's "New in the app" leads here (#/features?news). -->
<section class="news" id="news" aria-labelledby="news-h">
  <details class="newsfold" open={opened}>
  <summary class="lrow">
    <span class="ic" aria-hidden="true"><Star size={20} /></span>
    <h2 id="news-h" class="m t">{t('New in {versions}', { versions: recent.map((e) => shortVersion(e.version)).join(' · ') })}</h2>
    <span class="nbadge num">{recent.reduce((n, e) => n + e.points.length, 0)}</span>
    <ChevronRight class="chev" size={20} aria-hidden="true" />
  </summary>
  <div class="in">
  {@render list(recent)}
  {#if olderCount > 0}
    <details class="older" ontoggle={(e) => openOlder(e.currentTarget.open)}>
      <summary><span>{t('Older updates')}</span><span class="n num">{olderCount}</span><ChevronRight class="chev" size={20} aria-hidden="true" /></summary>
      {#if olderOpen}{#each groups as g (g.key)}
        <details class="range" data-range={g.key} ontoggle={(e) => (rangeOpen[g.key] = e.currentTarget.open)}>
          <summary>
            <span class="num">{g.from === g.to ? g.from : t('{from} to {to}|versions', { from: g.from, to: g.to })}</span>
            <span class="n num">{g.entries.length}</span>
            <ChevronRight class="chev" size={20} aria-hidden="true" />
          </summary>
          {#if rangeOpen[g.key]}{@render list(g.entries)}{/if}
        </details>
      {/each}{/if}
    </details>
  {/if}
  </div>
  </details>
</section>

<style>
  .news {
    margin: 0 0 8px;
    border: 1px solid var(--line);
    border-radius: 8px;
    background: var(--paper);
    overflow: hidden;
  }
  .newsfold > summary {
    list-style: none;
  }
  .newsfold > summary::-webkit-details-marker {
    display: none;
  }
  .newsfold[open] > summary {
    background: var(--paper-2);
  }
  .lrow h2.t {
    margin: 0;
    font-size: var(--fs-card);
    font-weight: 600;
  }
  .in {
    padding: 0 12px 8px;
  }
  .vers {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 380px), 1fr));
    gap: 4px 24px;
  }
  .ver {
    min-width: 0;
  }
  h3 {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 10px;
    min-height: 24px;
    margin: 12px 0 2px;
    font-size: var(--fs-small);
    font-weight: 400;
  }
  /* A small neutral badge for the version. */
  .badge {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: 99px;
    background: var(--paper-2);
    color: var(--ink-2);
    font-size: var(--fs-tiny);
    font-weight: 600;
    white-space: nowrap;
  }
  .date {
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: var(--tap);
    padding: 8px 0;
    border-top: 1px solid var(--line);
    box-sizing: border-box;
  }
  .pt {
    min-width: 0;
    font-size: var(--fs-body);
    color: var(--ink-2);
    overflow-wrap: anywhere;
  }
  /* Quiet: a text link with a chevron, a 44 px tap area. */
  .try {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: var(--tap);
    margin: -8px 0;
    color: var(--ink);
    text-decoration: none;
  }
  .try:hover .pt {
    color: var(--ink);
  }
  .try :global(svg) {
    color: var(--ink-3);
  }
  .try:focus-visible {
    outline: var(--focus-ring);
  }
  .older {
    margin-top: 12px;
    border-top: 1px solid var(--line);
  }
  summary {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--tap);
    cursor: pointer;
    list-style: none;
  }
  .older > summary {
    font-weight: 600;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary .n {
    margin-left: auto;
    font-weight: 400;
    color: var(--ink-3);
  }
  summary :global(.chev) {
    flex: none;
    color: var(--ink-3);
    transition: transform 0.15s;
  }
  details[open] > summary :global(.chev) {
    transform: rotate(90deg);
  }
  summary:focus-visible {
    outline: var(--focus-ring);
  }
  /* The version ranges: light rows inside "Older updates", each folded again. */
  .range {
    border-top: 1px solid var(--line);
  }
  .range > summary {
    padding-left: 12px;
    font-size: var(--fs-body);
    font-weight: 500;
    color: var(--ink-2);
  }
  .range[open] {
    padding-bottom: 8px;
  }
  .range > .vers {
    padding-left: 12px;
  }
</style>
