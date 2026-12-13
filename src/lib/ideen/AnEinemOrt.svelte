<script>
  /**
   * «Eine Liste für Träume, Wunschliste, Ideen» (Noah «2b» 13.12.2026, Navigationstest Vorschlag 3): one quiet line on every place where a
   * dream, a wish or an idea lives (Kompass, Abenteuer › Träume, Material › Wunschliste): how many there are in ALL places, and the way to
   * the one list, filtered to this word. So the Kompass no longer says «0» while the list says «5». Only reads (lib/ideen/data.js).
   */
  import { ChevronRight } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';
  import { watchIdeen } from './data.js';
  import { ideenHref } from './uebersicht.js';

  let { word = 'dreams' } = $props();
  const TEXT = { dreams: 'All your dreams in one place', wishes: 'All your wishes in one place', ideas: 'All your ideas in one place' };
  let n = $state(null);
  $effect(() => watchIdeen((v) => (n = v?.[word]?.n ?? 0)));
</script>

{#if n != null}
  <a class="aeo" href={ideenHref(word)} data-an-einem-ort={word}>
    <span>{t(TEXT[word] ?? TEXT.dreams)}</span><b class="num">{n}</b><ChevronRight size={16} aria-hidden="true" />
  </a>
{/if}

<style>
  .aeo {
    display: inline-flex;
    align-items: center;
    gap: var(--sp-2);
    min-height: var(--tap);
    color: var(--ink-2);
    font-size: var(--fs-small);
    text-decoration: none;
  }
  .aeo b {
    color: var(--ink);
  }
  .aeo:hover span,
  .aeo:focus-visible span {
    text-decoration: underline;
  }
</style>
