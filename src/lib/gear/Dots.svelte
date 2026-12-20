<script>
  /**
   * v0.47.2 «Material-Ansichten» (Noah 9a): one dot per debriefed trip of the last 12 months, oldest
   * first: filled = used, ring = along but not used, pale = at home. The row is a picture; the label
   * says the same in words for a screen reader.
   */
  import { t } from '../i18n.svelte.js';

  let { dots = [], size = 'sm' } = $props();
  const used = $derived(dots.filter((d) => d === 'used').length);
  const unused = $derived(dots.filter((d) => d === 'unused').length);
  // Noah «1a» 19.12.2026: along, but the debrief did not say whether it was used (dashed ring)
  const open = $derived(dots.filter((d) => d === 'open').length);
</script>

{#if dots.length}
  <span class="dots {size}" role="img" title={open ? t('One dot per trip, last 12 months: along on {a} of {b} trips. Filled: used, ring: not used, dashed: no answer, pale: at home.', { a: used + unused + open, b: dots.length }) : t('One dot per trip, last 12 months: along on {a} of {b} trips. Filled: used, ring: not used, pale: at home.', { a: used + unused, b: dots.length })} aria-label={open ? t('Last 12 months: used on {a}, along but not used on {b}, along without an answer on {o}, at home on {c} trips', { a: used, b: unused, o: open, c: dots.length - used - unused - open }) : t('Last 12 months: used on {a}, along but not used on {b}, at home on {c} trips', { a: used, b: unused, c: dots.length - used - unused })}>
    {#each dots as d, k (k)}<i class={d}></i>{/each}
  </span>
{/if}

<style>
  .dots {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 3px;
    align-items: center;
    min-width: 0;
  }
  i {
    width: 9px;
    height: 9px;
    border-radius: 50%; /* v0.102.0 Design-Refresh P3 (M1): round dots */
    box-sizing: border-box;
  }
  .lg {
    gap: 4px;
  }
  .lg i {
    width: 14px;
    height: 14px;
    border-radius: 50%;
  }
  .used {
    background: var(--accent);
  }
  .unused {
    border: 1.5px solid var(--accent);
    background: var(--paper);
  }
  .home {
    background: var(--paper-2);
  }
  .open {
    border: 1.5px dashed var(--ink-3);
    background: var(--paper);
  }
</style>
