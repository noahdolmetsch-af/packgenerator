<script>
  /**
   * «Favoriten aufräumen» (Noah «alle Befunde lösen» 29.12.2026, Fund F5): ONE heading for every section under the list of favourites (Favourite pieces, Places, Opened lately):
   * the same size, the same quiet line in the same grey, the same margin, and the content as wide as the list above it.
   * title and hint are already translated words; count is the number after the title (or empty).
   */
  let { id, title, count = null, hint = '', children, ...rest } = $props();
</script>

<section class="fsec" aria-labelledby={id} {...rest}>
  <div class="fsec-h"><h2 {id}>{title}{#if count != null}{' '}<span>{count}</span>{/if}</h2>{#if hint}<p>{hint}</p>{/if}</div>
  {@render children?.()}
</section>

<style>
  .fsec {
    margin-top: var(--sp-2);
    display: grid;
    gap: var(--sp-2);
    min-width: 0;
  }
  .fsec-h h2 {
    margin: 0;
    font-size: var(--fs-sub);
  }
  .fsec-h h2 span {
    color: var(--ink-3);
    font-weight: 500;
  }
  .fsec-h p {
    margin: 2px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
</style>
