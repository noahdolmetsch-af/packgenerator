<script>
  /**
   * «Teil per Foto» (Noah 17.12.2026 «5a»): the small photo of an item next to its name in Material, the packing
   * list and while packing. Nothing is drawn when the item has no photo, so rows without one stay as they were.
   * item: an item; size: the side in px (the photo is kept at 600 px and shown small, so it costs no extra row height).
   * slot: the list has photos, so an item without one keeps an empty place of the same size and the names stay in one column.
   */
  let { item, size = 32, slot = false } = $props();
</script>

{#if item?.photo}<img class="ithumb" src={item.photo} alt="" width={size} height={size} loading="lazy" decoding="async" style:--ith="{size}px" data-item-thumb />{:else if slot}<span class="ithumb empty" aria-hidden="true" style:--ith="{size}px"></span>{/if}

<style>
  .ithumb {
    flex: none;
    width: var(--ith);
    height: var(--ith);
    object-fit: cover;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: var(--paper-2);
  }
  .ithumb.empty {
    display: inline-block;
    border-color: transparent;
    background: none;
  }
</style>
