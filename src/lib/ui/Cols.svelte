<script>
  /**
   * «Spalten nach Breite» (Noah 01.12.2026 «3a», docs/decisions/dichte-mausmodus.md): a box that puts its children in as many columns
   * as fit, so short entries (rows, cards, groups) fill a wide window instead of standing in one narrow column with empty space beside it.
   * Never write a fixed «two columns» for a list of short entries; use this.
   *
   *   <Cols min={420}>            groups side by side, at least 420 px wide each
   *   <Cols min={280} tag="ul">   rows of short entries (the children are <li>)
   *
   * min: the narrowest a column may get, in px (a phone is one column, a laptop three or four); gap and rowGap: the space between columns and rows.
   * Columns are as tall as their content (items do not stretch). Extra attributes (class, data-…) go onto the box.
   */
  let { min = 280, gap = 'var(--sp-6)', rowGap = '0px', tag = 'div', class: klass = '', children, ...rest } = $props();
</script>

<svelte:element this={tag} class="cols {klass}" style:--cols-min="{min}px" style:--cols-gap={gap} style:--cols-row={rowGap} {...rest}>
  {@render children?.()}
</svelte:element>

<style>
  .cols {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(var(--cols-min), 100%), 1fr));
    gap: var(--cols-row) var(--cols-gap);
    align-items: start;
    margin: 0;
    padding: 0;
    list-style: none;
  }
</style>
