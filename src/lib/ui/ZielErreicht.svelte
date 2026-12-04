<script>
  /**
   * «Ziel erreicht» (Noah 29.11.2026 «5a»): a quiet card at the place of the goal and on «Geschafft» when a goal is reached. A word, one sentence,
   * optionally one offer for the next goal (a link or a button). No confetti, no number that was missed; it only says it and offers.
   * Colours: calm green like «Auf Kurs» (src/lib/ui/KursZeile.svelte).
   */
  import { Star } from '@lucide/svelte';
  import { t } from '../i18n.svelte.js';

  let { title = '', text = '', label = '', href = '', onnext = null, ...rest } = $props();
</script>

<div class="ze" data-kurs="done" {...rest}>
  <span class="zi" aria-hidden="true"><Star size={20} /></span>
  <span class="zt">
    <b>{title || t('Goal reached')}</b>
    <span>{text}</span>
    {#if label && href}<a class="lk" {href}>{label}</a>{:else if label && onnext}<button type="button" class="lk" onclick={onnext}>{label}</button>{/if}
  </span>
</div>

<style>
  .ze {
    display: flex;
    flex: 1 1 100%;
    align-items: flex-start;
    gap: 10px;
    margin: 4px 0 0;
    padding: 12px;
    border-radius: var(--radius-card);
    background: var(--ok-soft);
    color: var(--ink);
    font-size: var(--fs-body);
    line-height: 1.4;
  }
  .zi {
    flex: none;
    color: var(--ok);
    padding-top: 1px;
  }
  .zt {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
    overflow-wrap: break-word;
  }
  .zt b {
    color: var(--ok);
  }
  .lk {
    display: inline-flex;
    align-items: center;
    align-self: flex-start;
    min-height: var(--tap);
    padding: 0;
    border: 0;
    background: none;
    color: var(--ink);
    font: inherit;
    font-size: var(--fs-small);
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
</style>
