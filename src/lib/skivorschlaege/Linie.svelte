<script>
  /**
   * The line of a ski route drawn from its points (no map tiles, no network): the start as a ring, the peak as a triangle.
   * Used on the cards and on the page of a route. The picture is decorative (the text next to it says the same).
   */
  let { line = [], w = 340, h = 160, pad = 14, stroke = 3, r = 4.5 } = $props();
  const shape = $derived.by(() => {
    if (line.length < 2) return null;
    const lat0 = line.reduce((a, p) => a + p[0], 0) / line.length;
    const k = Math.cos((lat0 * Math.PI) / 180);
    const pts = line.map((p) => [p[1] * k, -p[0]]);
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs);
    const y0 = Math.min(...ys);
    const dx = Math.max(...xs) - x0 || 1e-6;
    const dy = Math.max(...ys) - y0 || 1e-6;
    const s = Math.min((w - 2 * pad) / dx, (h - 2 * pad) / dy);
    const ox = (w - dx * s) / 2;
    const oy = (h - dy * s) / 2;
    const q = pts.map((p) => [ox + (p[0] - x0) * s, oy + (p[1] - y0) * s]);
    return { d: q.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(''), a: q[0], z: q[q.length - 1] };
  });
</script>

{#if shape}
  <svg viewBox="0 0 {w} {h}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
    <path d={shape.d} fill="none" stroke="var(--hi)" stroke-width={stroke} stroke-linecap="round" stroke-linejoin="round" />
    <circle cx={shape.a[0]} cy={shape.a[1]} {r} fill="var(--paper)" stroke="var(--ink)" stroke-width="2" />
    <path d="M{shape.z[0]} {shape.z[1] - r * 2.6}l{r * 1.6} {r * 2.6}h{-r * 3.2}z" fill="var(--ink)" />
  </svg>
{/if}
