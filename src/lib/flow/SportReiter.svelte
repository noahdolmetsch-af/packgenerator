<script>
  /**
   * «Eine Seite pro Sportart» (Noah «2b» 13.12.2026, Vorschlag 2): one row of tabs on every page of one activity
   * (src/lib/flow/sportreiter.js), right under the head, so the four pages read as one: Erfassen · Verlauf · Jahr · Rückblick.
   * The open page is filled (like the pages of a place, PlaceTabs .psubs). Nothing is drawn without an activity.
   */
  import { t } from '../i18n.svelte.js';
  import { sportTabs } from './sportreiter.js';

  let { actId = '', here = '', name = '', med = false } = $props();
  const tabs = $derived(sportTabs(actId, { med }));
</script>

{#if tabs.length}
  <nav class="sreiter noswipe" aria-label={t('Pages of {place}', { place: name })} data-sport-reiter={here}>
    {#each tabs as x (x.key)}
      <a href={x.href} aria-current={here === x.key ? 'page' : undefined} data-sport-tab={x.key}>{t(x.label)}</a>
    {/each}
  </nav>
{/if}

<style>
  .sreiter {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
    margin: var(--sp-2) 0 var(--sp-3);
  }
  a {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 var(--sp-3);
    border: 1px solid var(--line);
    border-radius: 999px;
    color: var(--ink-2);
    font: 500 var(--fs-body) / 1.2 var(--font-body);
    text-decoration: none;
  }
  a:visited {
    color: var(--ink-2);
  }
  /* «gewählt ist gefüllt» (Noah 23.11.2026 «2a»): the open page is filled in the place's colour */
  a[aria-current='page'],
  a[aria-current='page']:visited {
    border-color: var(--pc);
    background: var(--pc);
    color: var(--pc-ink);
    font-weight: 700;
  }
  @media (max-width: 719px) {
    .sreiter {
      flex-wrap: nowrap;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .sreiter::-webkit-scrollbar {
      display: none;
    }
    a {
      flex: none;
    }
  }
</style>
