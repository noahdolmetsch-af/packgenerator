<script>
  /**
   * «Kursblick» ruhiger Wochensatz in the day card (Noah «5b» 19.12.2026, thread «Kursblick mit ruhigem Wochensatz»): on a Saturday, outside
   * the night, one quiet line with the sentence of the week; a tap opens Kursblick. Only from the prices kept on this device
   * (kurse/heutesatz.js, loaded with import() only on a Saturday); nothing shows before Kursblick has fetched prices once, and nothing
   * goes out from Heute. The person's own sentence stays in Kursblick.
   */
  import { TrendingUp, ChevronRight } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';

  let { now = new Date() } = $props();
  const samstag = $derived(now.getDay() === 6);
  let satz = $state(null);

  $effect(() => {
    if (!samstag) {
      satz = null;
      return;
    }
    let live = true;
    import('../kurse/heutesatz.js')
      .then((m) => m.heuteSatz())
      .then((s) => live && (satz = s))
      .catch(() => {});
    return () => (live = false);
  });
</script>

{#if satz}
  <a class="kw" href="#/kurse" data-kurs-woche-heute data-art={satz.art}>
    <TrendingUp size={20} aria-hidden="true" />
    <span class="tx"><small>{t('Kursblick')} · {satz.kopf}</small><b>{satz.text}</b></span>
    <ChevronRight class="chev" size={16} aria-hidden="true" />
  </a>
{/if}

<style>
  .kw {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: var(--row);
    padding: 8px 14px;
    border: 1px solid var(--card-line);
    border-radius: var(--r-3);
    background: var(--paper);
    color: var(--ink);
    text-decoration: none;
  }
  .kw > :global(svg) {
    flex: none;
    color: var(--ink-3);
  }
  .tx {
    display: grid;
    flex: 1;
    min-width: 0;
    gap: 2px;
    overflow-wrap: break-word;
  }
  small {
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  b {
    font-weight: 600;
  }
</style>
