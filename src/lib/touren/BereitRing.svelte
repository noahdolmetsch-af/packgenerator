<script>
  /**
   * «Tour-Karte mit Symbol» (Noah «1-5a» 13.12.2026, Idee 4): a small ring on the card of a planned trip with a packing list:
   * how much is packed. At the end a tick. The words «n of m packed» stay beside it; the ring only shows it at a glance.
   */
  import { Check } from '@lucide/svelte';
  let { share = 0 } = $props();
  const R = 10;
  const C = 2 * Math.PI * R;
  const full = $derived(share >= 1);
</script>

<span class="br" data-bereit-ring data-full={full ? 'yes' : 'no'} aria-hidden="true">
  <svg viewBox="0 0 28 28" width="20" height="20" focusable="false">
    <circle class="t" cx="14" cy="14" r={R} />
    <circle class="v" cx="14" cy="14" r={R} stroke-dasharray="{(C * Math.min(1, share)).toFixed(2)} {C.toFixed(2)}" transform="rotate(-90 14 14)" />
  </svg>
  {#if full}<span class="ok"><Check size={14} strokeWidth={2.5} /></span>{/if}
</span>

<style>
  .br {
    position: relative;
    flex: none;
    display: inline-flex;
    width: 20px;
    height: 20px;
  }
  circle {
    fill: none;
    stroke-width: 3;
  }
  .t {
    stroke: var(--paper-2);
  }
  .v {
    stroke: var(--st-plan);
    stroke-linecap: round;
  }
  [data-full='yes'] .t,
  [data-full='yes'] .v {
    stroke: var(--accent);
    fill: var(--accent);
  }
  .ok {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--paper);
  }
</style>
