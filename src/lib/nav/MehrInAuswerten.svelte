<script>
  /**
   * «Mehr in Auswerten» (Noah «a» 01.12.2026, Vereinfachungen): at the end of an evaluation that stands outside Auswerten (the training, the wear of
   * a bike, the meditation log …) one quiet line that leads into Auswerten, so you never get stuck. Never above the content (Content first).
   * The list is src/lib/auswerten/alle.js (`MEHR`); it sits beside «Weiter zu …» (WeiterZu.svelte) and uses its look.
   */
  import { t } from '../i18n.svelte.js';
  import { mehrOf } from '../auswerten/alle.js';

  let { hash = '' } = $props();
  const way = $derived(mehrOf(hash));
</script>

{#if way}
  <nav class="mehr" aria-label={t('More in Auswerten')} data-mehr-auswerten>
    <span class="mehr-t">{t('More in Auswerten')}</span>
    <a href={way.href}>{t(way.title)}</a>
    <a href="#/auswerten" data-mehr-alle>{t('All analyses')}</a>
  </nav>
{/if}

<style>
  .mehr {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 0.75rem;
    margin: 1.25rem 0 0.5rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--line);
    font-size: var(--fs-small);
  }
  .mehr-t {
    color: var(--muted);
  }
  a {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
    padding: 0 0.9rem;
    border: 1px solid var(--line);
    border-radius: 999px;
    color: inherit;
    text-decoration: none;
  }
  a:hover,
  a:focus-visible {
    border-color: var(--accent);
  }
</style>
