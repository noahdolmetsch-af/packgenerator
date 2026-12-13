<script>
  /**
   * «Tour-Karte mit Symbol» (Noah «1-5a» 13.12.2026, Idee 4): the small tile before the name of a planned trip,
   * in the colour of the place Touren. Decoration only (the name says the same), so it is hidden from screen readers.
   */
  import { Snowflake, Flag, Tent, Bike, Mountain } from '@lucide/svelte';
  let { art = 'ride' } = $props();
  const ICON = { ski: Snowflake, event: Flag, trip: Tent, hike: Mountain, ride: Bike };
  const Icon = $derived(ICON[art] ?? Bike);
</script>

<span class="ts" data-tour-symbol={art} aria-hidden="true"><Icon size={14} strokeWidth={2} /></span>

<style>
  .ts {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    border-radius: var(--r-1);
    background: color-mix(in srgb, var(--pc-trips, var(--pc)) 14%, transparent);
    color: var(--pc-trips, var(--pc));
  }
</style>
