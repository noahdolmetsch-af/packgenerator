<script>
  /**
   * «Träume und Wünsche» ist eine Seite mit Reitern (Noah «1a» 30.12.2026, Impeccable-Test F3): «Alle · Träume · Wunschliste · Ideen».
   * The row stands on both pages that belong to it: the overview (#/me/ideen) and the dream tours (#/trips/dreams, the page «Träume»
   * unchanged below the row). Counts come from lib/ideen/data.js (every place a dream, a wish or an idea lives in).
   */
  import { watchIdeen } from './data.js';
  import { IDEEN_HASH, ideenHref } from './uebersicht.js';
  import { t } from '../i18n.svelte.js';

  /** '' = Alle, else 'dreams' | 'wishes' | 'ideas' */
  let { active = '' } = $props();
  let data = $state(null);
  $effect(() => watchIdeen((v) => (data = v)));
  const TABS = [
    { key: 'dreams', title: 'Dreams|page' },
    { key: 'wishes', title: 'Wishlist|put' },
    { key: 'ideas', title: 'Ideas|compass' },
  ];
  const total = $derived(data ? data.dreams.n + data.wishes.n + data.ideas.n : null);
</script>

<nav class="wu-filter" aria-label={t('Show|wuensche')} data-wuensche-filter={active || 'all'}>
  <a href={IDEEN_HASH} aria-current={!active ? 'page' : undefined} data-zeige="">{t('All|wuensche')}{#if total != null}{' '}<span class="num">{total}</span>{/if}</a>
  {#each TABS as w (w.key)}<a href={ideenHref(w.key)} aria-current={active === w.key ? 'page' : undefined} data-zeige={w.key}>{t(w.title)}{#if data}{' '}<span class="num">{data[w.key].n}</span>{/if}</a>{/each}
</nav>

<style>
  /* one swipeable row on a phone (not two lines with a lonely chip), wrapped on a computer */
  .wu-filter {
    display: flex;
    flex-wrap: wrap;
    gap: var(--sp-2);
    margin: 0 0 var(--sp-3);
  }
  @media (max-width: 899px) {
    .wu-filter {
      flex-wrap: nowrap;
      overflow-x: auto;
      scrollbar-width: none;
      margin-inline: calc(-1 * var(--sp-4, 16px));
      padding-inline: var(--sp-4, 16px);
    }
    .wu-filter::-webkit-scrollbar {
      display: none;
    }
  }
  .wu-filter a {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: var(--sp-1);
    min-height: var(--tap);
    padding: 0 var(--sp-3);
    border: 1px solid var(--line);
    border-radius: 999px;
    color: var(--ink-2);
    text-decoration: none;
  }
  /* «gewählt ist gefüllt» (Noah 23.11.2026 «2a») */
  .wu-filter a[aria-current='page'] {
    border-color: var(--hi);
    background: var(--hi);
    color: var(--hi-ink);
    font-weight: 700;
  }
</style>
