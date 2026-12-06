<script>
  /**
   * «Aktionsreihe» (Noah «1-5a» 06.12.2026, Frage 4a, docs/decisions/dichte-touren-velos.md): the actions of a card in ONE row on a phone.
   * The first child is the main button and takes the free width; the others keep their size (an icon button, «⋯»). Stacked buttons
   * with empty space beside them are what the Handy-Dichte-Wächter counts as half-empty rows. On a computer the row wraps as before.
   * Extra classes and data-… go onto the row. Guard: tests/e2e/handy-dichte-waechter.spec.js.
   */
  let { class: klass = '', children, ...rest } = $props();
</script>

<div class="actrow {klass}" {...rest}>
  {@render children?.()}
</div>

<style>
  .actrow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  @media (max-width: 700px) {
    .actrow {
      flex-wrap: nowrap;
      gap: 6px;
    }
    .actrow > :global(:first-child) {
      flex: 1 1 auto;
      min-width: 0;
    }
    .actrow > :global(:not(:first-child)) {
      flex: none;
    }
  }
</style>
