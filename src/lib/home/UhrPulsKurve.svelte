<script>
  /**
   * The pulse curve on the card «Letzte Aktivität» (Noah 07.12.2026: «grafik muss besser sein. und anklickbar … man kann daraus keine werte ableiten»):
   * a readable chart with the pulse scale on the left (low, middle, high), the five zones as soft bands in their colours, the average as a dashed line
   * with its number, the minutes below, and a readout above that says the exact value: at rest «Ø 138 · Max 172», after a tap, a drag along the curve or the
   * arrow keys «Minute 23: pulse 142, zone 3 Tempo». Observation only, nothing is saved. curve: [[minute, bpm], …]; bounds: the four zone bounds; avg, max: numbers.
   */
  import { zoneOf, ZONE_NAMES } from '../training.js';
  import { t } from '../i18n.svelte.js';

  let { curve = [], bounds = [], avg = null, max = null } = $props();

  const W = 300;
  const H = 100;
  const c = $derived.by(() => {
    const pts = curve ?? [];
    if (pts.length < 2) return null;
    const maxT = pts.at(-1)[0] || 1;
    const lo = Math.floor((Math.min(...pts.map((p) => p[1])) - 4) / 10) * 10;
    const hi = Math.ceil((Math.max(...pts.map((p) => p[1])) + 4) / 10) * 10;
    const fy = (b) => (b - lo) / (hi - lo); // 0 (low) … 1 (high)
    const x = (m) => Math.round((m / maxT) * W * 10) / 10;
    const y = (b) => Math.round((H - fy(b) * H) * 10) / 10;
    const edges = [lo, ...bounds.filter((b) => b > lo && b < hi), hi];
    const bands = [];
    for (let i = 0; i < 5; i++) {
      const from = i === 0 ? lo : Math.max(lo, bounds[i - 1] ?? hi);
      const to = i === 4 ? hi : Math.min(hi, bounds[i] ?? hi);
      if (to > from) bands.push({ z: i + 1, y: y(to), h: Math.round((y(from) - y(to)) * 10) / 10 });
    }
    return { pts, maxT, lo, hi, fy, d: pts.map((p, i) => `${i ? 'L' : 'M'}${x(p[0])},${y(p[1])}`).join(' '), bands, edges, mid: Math.round((lo + hi) / 2) };
  });

  let sel = $state(null); // index of the chosen point
  const pick = $derived(c && sel != null ? c.pts[sel] : null);
  const zone = $derived(pick ? zoneOf(pick[1], bounds) : null);
  const mins = $derived(c ? Math.round(c.maxT) : 0);

  const at = (e, el) => {
    if (!c) return;
    const r = el.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
    const m = f * c.maxT;
    let best = 0;
    for (let i = 1; i < c.pts.length; i++) if (Math.abs(c.pts[i][0] - m) < Math.abs(c.pts[best][0] - m)) best = i;
    sel = best;
  };
  const down = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    at(e, e.currentTarget);
  };
  const move = (e) => {
    if (e.pointerType === 'mouse' || e.buttons) at(e, e.currentTarget);
  };
  const key = (e) => {
    if (!c) return;
    const last = c.pts.length - 1;
    if (e.key === 'ArrowRight') sel = Math.min(last, (sel ?? -1) + 1);
    else if (e.key === 'ArrowLeft') sel = Math.max(0, (sel ?? last + 1) - 1);
    else if (e.key === 'Home') sel = 0;
    else if (e.key === 'End') sel = last;
    else if (e.key === 'Escape') sel = null;
    else return;
    e.preventDefault();
  };
</script>

{#if c}
  <div class="pk" data-letzte-kurve>
    <p class="ro num" aria-live="polite" data-letzte-wert>
      {#if pick}
        <b>{t('Minute {m}: pulse {b}, zone {z} {name}', { m: Math.round(pick[0]), b: pick[1], z: zone + 1, name: t(ZONE_NAMES[zone]) })}</b>
      {:else}
        {t('Ø {a} · Max {b} · Tap the curve for exact values', { a: avg ?? '–', b: max ?? '–' })}
      {/if}
    </p>
    <div class="row">
      <div class="yax num" aria-hidden="true"><span>{c.hi}</span><span>{c.mid}</span><span>{c.lo}</span></div>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex a11y_no_noninteractive_element_interactions -->
      <div
        class="plot"
        role="group"
        tabindex="0"
        aria-label={t('Heart rate over {n} minutes, Ø {a}, max {b}', { n: mins, a: avg ?? '–', b: max ?? '–' })}
        onpointerdown={down}
        onpointermove={move}
        onkeydown={key}
      >
        <svg viewBox="0 0 {W} {H}" preserveAspectRatio="none" aria-hidden="true">
          {#each c.bands as b (b.z)}<rect x="0" y={b.y} width={W} height={b.h} class="b{b.z}" />{/each}
          {#if avg && avg > c.lo && avg < c.hi}<line x1="0" x2={W} y1={H - c.fy(avg) * H} y2={H - c.fy(avg) * H} class="avg" />{/if}
          <path d={c.d} class="ln" />
        </svg>
        {#if pick}
          <i class="cur" style:left="{(pick[0] / c.maxT) * 100}%" style:top="{100 - c.fy(pick[1]) * 100}%"></i>
        {/if}
      </div>
    </div>
    <p class="xax num" aria-hidden="true"><span>0</span><span>{t('{n} min', { n: Math.round(mins / 2) })}</span><span>{t('{n} min', { n: mins })}</span></p>
  </div>
{/if}

<style>
  .pk {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .ro {
    margin: 0;
    min-height: 1.4em;
    color: var(--ink-2);
    font-size: var(--fs-small);
    line-height: 1.35;
  }
  .ro b {
    color: var(--ink);
    font-weight: 600;
  }
  .row {
    display: grid;
    grid-template-columns: 28px minmax(0, 1fr);
    gap: 6px;
    align-items: stretch;
  }
  .yax {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    text-align: right;
    color: var(--ink-2);
    font-size: var(--fs-tiny);
    line-height: 1;
  }
  .plot {
    position: relative;
    height: 96px;
    border-radius: var(--r-1);
    overflow: hidden;
    touch-action: pan-y;
    cursor: crosshair;
  }
  .plot:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }
  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  rect {
    opacity: 0.16;
  }
  .b1 { fill: var(--z1); }
  .b2 { fill: var(--z2); }
  .b3 { fill: var(--z3); }
  .b4 { fill: var(--z4); }
  .b5 { fill: var(--z5); }
  .avg {
    stroke: var(--ink-2);
    stroke-dasharray: 4 4;
    vector-effect: non-scaling-stroke;
    opacity: 0.7;
  }
  .ln {
    fill: none;
    stroke: var(--ink);
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
    stroke-linejoin: round;
  }
  .cur {
    position: absolute;
    width: 12px;
    height: 12px;
    margin: -6px 0 0 -6px;
    border-radius: 50%;
    background: var(--accent);
    border: 2px solid var(--paper);
    box-shadow: 0 0 0 1px var(--ink);
    pointer-events: none;
  }
  .xax {
    display: flex;
    justify-content: space-between;
    margin: 0 0 0 34px;
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
</style>
