<script>
  /**
   * «Warum» pro Update (Noah «1a 2a 3a 4a 5a» 30.11.2026, question 2a): under an update of Me › What is new, why it was built and what
   * Noah decided, read at the build from its own release and decision file (scripts/news.mjs parseWarum, news/warum.gen.js).
   *   <Warum id={entry.id} />
   * Nothing stands there when the files say nothing. The texts are Noah's own words from the project files (German), so they do not go
   * through t(); only the two small labels do. Loaded with the page of the whole list, never with the start.
   */
  import { t } from '../i18n.svelte.js';
  import { NEWS_WARUM } from '../news/warum.gen.js';

  let { id = '' } = $props();
  const w = $derived(NEWS_WARUM[id] ?? null);
</script>

{#if w}
  <div class="wy" data-warum>
    {#if w.t}<p data-warum-why><b>{t('Why|update')}</b><span>{w.t}</span></p>{/if}
    {#if w.a}<p data-warum-order><b>{t('What you decided')}</b><span>{w.d ? `${w.d} · ` : ''}{w.a}</span></p>{/if}
  </div>
{/if}

<style>
  .wy {
    display: grid;
    gap: 6px;
    margin: 10px 0 0;
    padding: 10px 14px;
    border-radius: var(--r-ctl);
    background: var(--paper-2);
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .wy p {
    display: grid;
    gap: 2px;
    margin: 0;
    overflow-wrap: break-word;
  }
  .wy b {
    color: var(--ink);
    font-weight: 600;
  }
</style>
