<script>
  /**
   * The small height profile on a tour card (Klicktest Tour-Reise 2.3, Noah 21.12.2026): the heights of the tour (one value about every 100 m)
   * as one filled line, nothing to read, only the shape of the day: flat, one big climb or many small ones. Only draws; no data of its own.
   */
  let { ele = [], label = '' } = $props();
  const W = 200;
  const H = 26;
  const path = $derived.by(() => {
    const v = (ele ?? []).filter((x) => Number.isFinite(x));
    if (v.length < 3) return null;
    // at most 60 points: the average of each piece, so a long tour stays light
    const n = Math.min(60, v.length);
    const pts = Array.from({ length: n }, (_, i) => {
      const a = Math.floor((i * v.length) / n);
      const b = Math.max(a + 1, Math.floor(((i + 1) * v.length) / n));
      const s = v.slice(a, b);
      return s.reduce((x, y) => x + y, 0) / s.length;
    });
    const lo = Math.min(...pts);
    const hi = Math.max(...pts);
    const span = Math.max(hi - lo, 120); // a flat tour stays flat
    const y = (m) => H - 2 - ((m - lo) / span) * (H - 4);
    const line = pts.map((m, i) => `${((i / (n - 1)) * W).toFixed(1)},${y(m).toFixed(1)}`);
    return { line: `M${line.join(' L')}`, area: `M0,${H} L${line.join(' L')} L${W},${H} Z` };
  });
</script>

{#if path}
  <svg class="mp" viewBox="0 0 {W} {H}" preserveAspectRatio="none" role="img" aria-label={label} data-vs-miniprofil>
    <path d={path.area} class="a" />
    <path d={path.line} class="l" />
  </svg>
{/if}

<style>
  .mp { display: block; width: 100%; height: 26px; }
  .a { fill: var(--accent-soft); }
  .l { fill: none; stroke: var(--accent); stroke-width: 1.5; vector-effect: non-scaling-stroke; }
</style>
