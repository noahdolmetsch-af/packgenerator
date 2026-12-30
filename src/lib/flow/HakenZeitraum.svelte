<script>
  /**
   * «Ein Schalter für alles» (Noah 27.11.2026 «2a»): the period of the cards under it on Auswerten › Woche (Haken-Verlauf, Tagestotal,
   * Wochenpensum, Gesundheit). The choice stays on this device (flow/haken-zeitraum.svelte.js). The report further
   * down keeps its own calendar period (Woche, Monat, Jahr), because it counts whole calendar periods.
   * Since Noah «alle Funde» 29.12.2026 (Fund F3) the switch is no card of its own any more: it stands as one row of chips under the title of the card
   * «Haken-Verlauf» (the same choice), and once more, small and with the word «Period», above the day total in «Period and report» (copy).
   */
  import ChipChoice from '../ui/ChipChoice.svelte';
  import { hakenSpan, pickSpan } from './haken-zeitraum.svelte.js';
  import { t } from '../i18n.svelte.js';

  let { copy = false } = $props();

  const OPTIONS = $derived([
    { value: 10, label: t('10 days|hv') },
    { value: 30, label: t('30 days|hv') },
    { value: 90, label: t('3 months|hv') },
    { value: 365, label: t('Year|hv') },
  ]);
</script>

<div class="hz" class:copy data-haken-zeitraum={copy ? undefined : ''} data-haken-zeitraum-copy={copy ? '' : undefined}>
  {#if copy}<span class="cap">{t('Period')}</span>{/if}
  <ChipChoice options={OPTIONS} value={hakenSpan.v} onchange={pickSpan} aria-label={t('Period of the tick history')} data-hz-span />
</div>

<style>
  .hz {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--sp-1) var(--sp-2);
    min-width: 0;
  }
  /* the four chips stand in one row on a phone (390 px): a little less room inside and between them (Impeccable-Test 29.12.2026) */
  .hz :global(.chipc) {
    gap: 4px;
  }
  .hz :global(.chipc-c) {
    padding-inline: 10px;
  }
  .cap {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
</style>
