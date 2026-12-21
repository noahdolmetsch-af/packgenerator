<script>
  /**
   * «Puls an mehr Stellen» (Noah 21.12.2026 «2a»): the pulse of one meditation as a tiny line behind its row (the whole course, the lowest point as a dot).
   * Only a picture for the eye (aria-hidden): the numbers stand beside it in words. Observation only, no colour says «good» or «bad».
   * curve: [[minute, bpm], …] as the session record keeps it (flow/medpuls.js rowOfSession); low: the lowest beat of the session.
   */
  let { curve = [], low = null } = $props();

  const W = 48;
  const H = 22;
  const pts = $derived.by(() => {
    if (!Array.isArray(curve) || curve.length < 4) return null;
    const xs = curve.map((p) => p[0]);
    const ys = curve.map((p) => p[1]);
    const x0 = Math.min(...xs);
    const x1 = Math.max(...xs) || 1;
    const y0 = Math.min(...ys);
    const y1 = Math.max(...ys);
    const sx = (x) => 2 + ((x - x0) / (x1 - x0 || 1)) * (W - 4);
    const sy = (y) => H - 3 - ((y - y0) / (y1 - y0 || 1)) * (H - 6);
    const line = curve.map((p) => `${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join(' ');
    const lowP = curve.reduce((b, p) => (p[1] < b[1] ? p : b), curve[0]);
    return { line, dot: [sx(lowP[0]), sy(lowP[1])] };
  });
</script>

{#if pts}
  <svg class="mini" viewBox="0 0 {W} {H}" width={W} height={H} aria-hidden="true" data-mini-puls>
    <polyline points={pts.line} fill="none" stroke="var(--ink-2)" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round" />
    <circle cx={pts.dot[0]} cy={pts.dot[1]} r="2.4" fill="var(--accent)" />
  </svg>
{/if}

<style>
  .mini {
    flex: none;
    display: block;
  }
  @media (max-width: 350px) {
    .mini {
      display: none;
    }
  }
</style>
