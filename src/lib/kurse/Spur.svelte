<script>
  /**
   * «Kursblick» Liste: the small line of a row (the last 90 days), no axis, no numbers: only the shape. It is decoration
   * for the eye, so it is hidden from screen readers; the numbers next to it say the same in words.
   * points: [[day, close], …].
   */
  import { duenn } from './rechnen.js';

  let { points = [] } = $props();
  const W = 72;
  const H = 24;
  const d = $derived.by(() => {
    const p = duenn(points, 60);
    if (p.length < 2) return '';
    let lo = Infinity;
    let hi = -Infinity;
    for (const [, v] of p) {
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    const span = hi - lo || 1;
    return p.map(([, v], i) => `${i ? 'L' : 'M'}${((i / (p.length - 1)) * W).toFixed(1)} ${(H - 2 - ((v - lo) / span) * (H - 4)).toFixed(1)}`).join(' ');
  });
</script>

{#if d}
  <svg class="spur" viewBox="0 0 {W} {H}" width={W} height={H} aria-hidden="true" focusable="false" data-spur><path {d} fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" /></svg>
{:else}
  <span class="spur-leer" aria-hidden="true"></span>
{/if}

<style>
  .spur {
    display: block;
    color: var(--ink-2);
  }
  .spur-leer {
    display: block;
    width: 72px;
    height: 24px;
  }
</style>
