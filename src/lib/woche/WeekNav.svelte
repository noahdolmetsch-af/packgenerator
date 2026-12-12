<script>
  /**
   * «Woche beliebig blättern» (Noah 30.11.2026): one row to go to any week, back and forward; the dates of the shown
   * week in the middle (the page title above already names it), «This week» to jump back. It replaces the two buttons «This week | Next week».
   */
  import { ChevronLeft, ChevronRight } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';

  /** offset: weeks from this one, limit: how many weeks back and forward; title, range: the shown week's name and dates (already translated); onchange(offset). */
  let { offset = 0, title = '', range = '', limit = 57, onchange } = $props();
</script>

<div class="wn" data-week-nav>
  <button type="button" class="btn dots" aria-label={t('Week before')} disabled={offset <= -limit} onclick={() => onchange?.(offset - 1)} data-week-prev><ChevronLeft size={20} aria-hidden="true" /></button>
  <span class="rg num" role="status" aria-label="{title} {range}" data-week-name>{range}</span>
  <button type="button" class="btn dots" aria-label={t('Week after')} disabled={offset >= limit} onclick={() => onchange?.(offset + 1)} data-week-next><ChevronRight size={20} aria-hidden="true" /></button>
  {#if offset !== 0}<button type="button" class="btn btn-link sm" onclick={() => onchange?.(0)} data-week-now>{t('This week|plan')}</button>{/if}
</div>

<style>
  .wn {
    display: flex;
    align-items: center;
    gap: var(--sp-2, 8px);
    min-width: 0;
  }
  .rg {
    min-width: 0;
    font-size: var(--fs-body);
    font-weight: 600;
    white-space: nowrap;
  }
</style>
