<script>
  /**
   * «Linkreihe» (Noah «1-5a» 06.12.2026, Frage 4a, docs/decisions/dichte-touren-velos.md): quiet links of a page head or a card in ONE row.
   * On a phone they become small chips (32 px tall, the tap area stays 44 px with an invisible border), so three links no longer stand
   * in three rows each with a lot of empty space at the right. Use it instead of a row of loose `btn-link`s; the children are `<a class="btn btn-link">`
   * or `<button class="btn btn-link">`. Extra classes and data-… go onto the row. Guard: tests/e2e/handy-dichte-waechter.spec.js.
   * `fill`: on the phone each chip grows to share the row, so a chip alone in the last row spans it (no half-empty row).
   * `pills`: on a computer the links stay small outlined buttons (as the `btn sm` they were) instead of underlined words; only the phone changes.
   */
  let { class: klass = '', pills = false, fill = false, children, ...rest } = $props();
</script>

<div class="linkrow {klass}" class:pills class:fill {...rest}>
  {@render children?.()}
</div>

<style>
  .linkrow {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  @media (min-width: 701px) {
    .linkrow.pills > :global(.btn.btn-link) {
      min-height: 32px;
      padding: 4px 12px;
      border-color: var(--line-strong);
      border-radius: var(--r-btn);
      background: var(--paper);
      font-size: var(--fs-small);
      text-decoration: none;
    }
  }
  @media (max-width: 700px) {
    .linkrow {
      gap: 6px;
    }
    .linkrow > :global(.btn.btn-link) {
      position: relative;
      min-height: 32px;
      padding: 0 8px;
      border: 1px solid var(--line);
      border-radius: 999px;
      background: var(--paper);
      font-size: var(--fs-small);
      text-decoration: none;
    }
    .linkrow.fill > :global(.btn.btn-link) {
      flex: 1 1 auto;
      justify-content: center;
    }
    .linkrow > :global(.btn.btn-link)::after {
      content: '';
      position: absolute;
      inset: -6px -2px;
    }
  }
</style>
