<script>
  /**
   * «Vorschläge der App» (Noah 05.12.2026 «2a»): one quiet row in the «?» window of a page that fits a theme: «Links of the
   * app on «Ski tours and avalanches» · 6 links ›». A tap opens Inspiration with that theme chosen. Only a suggestion: it
   * is not on the page, only in the window (Content first), and it follows the choices on Inspiration («Only German»,
   * links put away). It is not shown on Inspiration itself.
   */
  import { liveQuery } from 'dexie';
  import { t } from '../i18n.svelte.js';
  import { db } from '../db.js';
  import { APP_KEY, THEME, appState, countOf, themeOfHash, themeHref } from './appvorschlaege.js';
  import { Compass } from '@lucide/svelte';

  // hash: the page the «?» window belongs to; onpick: the window closes when the link is taken
  let { hash = '', onpick = () => {} } = $props();
  const theme = $derived(hash.startsWith('#/inspiration') ? null : themeOfHash(hash));
  const stateQ = liveQuery(async () => appState((await db.settings.get(APP_KEY))?.value));
  const n = $derived(theme && $stateQ ? countOf(theme, $stateQ) : 0);
</script>

{#if theme && n > 0}
  <a class="vz" href={themeHref(theme)} onclick={onpick} data-vorschlag-row={theme}>
    <Compass size={16} aria-hidden="true" />
    <span>{t('Links of the app on «{theme}»', { theme: t(THEME[theme].name) })}</span>
    <b>{t('{n} links ›', { n })}</b>
  </a>
{/if}

<style>
  .vz {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--tap);
    padding: 6px 12px;
    border: 1px dashed var(--line);
    border-radius: var(--radius-card);
    color: var(--ink-2);
    font-size: var(--fs-small);
    text-decoration: none;
  }
  .vz span {
    flex: 1;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .vz b {
    flex: none;
    font-weight: 600;
    color: var(--ink);
  }
  .vz :global(svg) {
    flex: none;
  }
</style>
