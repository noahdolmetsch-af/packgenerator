<script>
  /**
   * «Zahl mit Weg» (UI-Prüfung 07.11.2026, Rang 1): a number that leads to its value in Analyse. Wrap the number (or the whole
   * tile) in it. key: the value of the Analyse catalogue, range: its period ('d', 'w', 'm', 'm3', 'y', 'all'), or day:
   * 'YYYY-MM-DD' for the sheet of one day; src: the source key (fitbit, strava, check, aktiv) for a number without an analysis, it then leads to the source page (Noah «2b»); to: a page of the app that is no Analyse value (a bike's care, its year), as an address; what: the name of the number (for people who hear the page). Without a way
   * (no key, no valid day) it is a plain span, so a page can use it for every number and add the way later.
   * Any data-* attribute passes through.
   */
  import { ChevronRight } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { numHref } from '../analyse/zahlweg.js';

  let { key = null, range = null, day = null, src = null, to = null, what = '', children, ...rest } = $props();
  const href = $derived(numHref({ key, range, day, src, to }));
  const toSource = $derived(!to && !key && !(day && href?.includes('?tag=')) && !!href);
</script>

{#if href}
  <a class="numlink" {href} {...rest}>{@render children?.()}<ChevronRight class="numlink-chev" size={16} strokeWidth={2.5} aria-hidden="true" />{#if what}<span class="numlink-sr">{to ? t('Open «{what}»', { what }) : toSource ? t('Open «{what}» at its source', { what }) : t('Open «{what}» in Analyse', { what })}</span>{/if}</a>
{:else}
  <span class="numlink plain" {...rest}>{@render children?.()}</span>
{/if}

<style>
  .numlink {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    min-height: var(--tap); /* a number is a small thing: the tap area is not */
    /* a way must look like one (Noah 07.11.2026 «1a»): calm green, underlined, with a dark arrow */
    color: var(--accent);
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 3px;
  }
  .numlink:hover {
    text-decoration-thickness: 2px;
  }
  .numlink :global(.numlink-chev) {
    flex: none;
    color: var(--ink);
  }
  .numlink.plain {
    min-height: 0;
    color: inherit;
    text-decoration: none;
  }
  .numlink-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
