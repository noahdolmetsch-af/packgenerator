<script>
  import KlappZeile from './KlappZeile.svelte';
  /**
   * A section that is set once and rarely needed (v0.21.0, Bikes Setup and Care): closed, it is one
   * line with a label and a short summary; its content is only drawn while it is open.
   */
  let { label, summary = '', late = false, open = $bindable(false), children } = $props();
</script>

<details class="fold" bind:open>
  <KlappZeile><span class="lbl">{label}</span><span class="sum" class:late>{summary}</span></KlappZeile>
  {#if open}<div class="fold-in">{@render children()}</div>{/if}
</details>

<style>
  .fold {
    border-top: 1.5px solid var(--line);
    font-size: var(--fs-body);
  }
  .fold:last-child {
    border-bottom: 1.5px solid var(--line);
  }
  .sum {
    color: var(--ink-3);
    font-size: var(--fs-small);
    line-height: 1.4;
    min-width: 0;
  }
  .sum:empty {
    display: none;
  }
  .sum.late {
    color: var(--warn);
    font-weight: 500;
  }
  .fold-in {
    padding: 0 0 14px;
  }
</style>
