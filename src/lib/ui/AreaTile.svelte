<script>
  /**
   * «Bereichs-Symbol vor dem Titel» (Noah «1-5a» 13.12.2026, Idee 1): a small tile in the colour of the area, with the icon of
   * the area (the same as in the side bar and the bottom bar, `PlaceIcon`), in front of the big title of a page the area opens
   * with. It only says where you are; it is decoration with the title beside it, so screen readers skip it.
   * place: a key of `PlaceIcon` (`trips`, `bikes`, `week`, `analysis`, `me`).
   */
  import PlaceIcon from '../nav/PlaceIcon.svelte';

  let { place } = $props();
</script>

<span class="at" style="--at-c: var(--pc-{place}, var(--pc))" data-area-tile={place} aria-hidden="true"><PlaceIcon {place} size={20} /></span>

<style>
  .at {
    display: inline-grid;
    place-items: center;
    width: 36px;
    height: 36px;
    margin-right: 10px;
    border-radius: var(--r-3);
    vertical-align: middle;
    color: var(--at-c);
    background: color-mix(in srgb, var(--at-c) 14%, transparent);
  }
</style>
