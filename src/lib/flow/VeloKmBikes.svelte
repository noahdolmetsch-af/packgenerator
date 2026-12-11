<script>
  /** The bike chips of the row «Welches Velo, wie viele Kilometer?» (a choice, not a list of the person's things). */
  let { bikes, chosen, labelledby, onpick } = $props();
</script>

<div class="bk" role="group" aria-labelledby={labelledby}>
  {#each bikes as b (b.id)}
    <button type="button" class="chip" class:on={chosen === b.id} aria-pressed={chosen === b.id} data-km-bike={b.id} onclick={() => onpick(b.id)}>{b.name}</button>
  {/each}
</div>

<style>
  .bk { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip { min-height: var(--tap); padding: 0 16px; border: 1px solid var(--line); border-radius: var(--r-pill); background: var(--paper); color: var(--ink); font: 600 var(--fs-small) var(--font-body); cursor: pointer; }
  .chip.on { border-color: var(--ink); background: var(--ink); color: var(--paper); }
</style>
