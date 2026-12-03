<script>
  /**
   * The choice «Mountain bike | Ski tours» on top of the page «Tour suggestions» (Noah «1a»): the same address, the choice stays on this device.
   * sport: 'mtb' | 'ski'; onpick(sport).
   */
  import { t } from '../i18n.svelte.js';
  let { sport = 'mtb', onpick } = $props();
  const SPORTS = [
    { key: 'mtb', name: 'Mountain bike|vs' },
    { key: 'ski', name: 'Ski tours|vs' },
  ];
</script>

<div class="sportwahl" role="group" aria-label={t('Kind of sport|vs')} data-vs-sport>
  {#each SPORTS as s (s.key)}
    <button type="button" class="chip" aria-pressed={sport === s.key} data-vs-sport-btn={s.key} onclick={() => onpick?.(s.key)}>{t(s.name)}</button>
  {/each}
</div>

<style>
  .sportwahl { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 var(--sp-4); }
  .chip { min-height: var(--tap); padding: 0 var(--sp-4); border: 1px solid var(--line-strong); border-radius: var(--r-pill); background: var(--card); color: var(--ink); font: inherit; font-weight: 600; cursor: pointer; }
  .chip[aria-pressed='true'] { background: var(--brand); color: var(--brand-ink); border-color: var(--brand); }
</style>
