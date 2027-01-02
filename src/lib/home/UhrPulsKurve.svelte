<script>
  /**
   * The pulse curve on the card «Letzte Aktivität» and on the page of a workout (Noah 07.12.2026: «grafik muss besser sein. und anklickbar … man kann daraus
   * keine werte ableiten»): a readable chart with the pulse scale on the left (low, middle, high), the five zones as soft bands in their colours, the average
   * as a dashed line, the minutes below, and a readout above that says the exact value: at rest «Ø 138 · Max 172», after a tap, a drag along the curve or the
   * arrow keys «Minute 23: pulse 142, zone 3 Tempo». Observation only, nothing is saved. curve: [[minute, bpm], …]; bounds: the four zone bounds; avg, max: numbers.
   * Noah 08.12.2026 («1a», «Höchstpuls markiert soll zwingend kommen», «2a», «3a», «4b»):
   *   - the highest point is marked (a dot; with its number and minute when `tall`);
   *   - `tall` makes the chart bigger (the page of a workout);
   *   - `endMin`: the minute the workout ended; the points after it are the recovery: a grey stretch and the line «Recovery: at the end 162, after 1 min 142 (−20) …»;
   *   - `hl` (zone 1–5): the stretches in that zone are coloured (a tap on a zone row);
   *   - `compare` ({ curve, label }): the last similar workout as a grey line, its value stands in the readout.
   * «Puls und Meditation» (Noah 13.12.2026 «gesamter verlauf als diagramm, mit mouseover … anzeige von tiefstem puls»), all optional, the other charts stay as they are:
   *   - `quiet`: no zone bands, no zone words, no highest point; the readout says «Minute 4: pulse 61» and the lowest point is marked instead;
   *   - `startMin`: the minute the session began (the curve starts earlier): a grey stretch before it, a line at the start, the readout counts from there
   *     («3 min before the start», «Minute 5»), the axis names «Start»; `endMin` is the end of the session, as above.
   * Pure parts: flow/pulsdiagramm.js.
   */
  import { zoneOf, ZONE_NAMES } from '../training.js';
  import { untilEnd, peakOf, lowOf, recoveryOf, zoneRuns, valueAt, pausesOf, stretchesOf } from '../flow/pulsdiagramm.js';
  import { t } from '../i18n.svelte.js';
  import { isTouch } from '../charts/hint.js';
  const touch = isTouch();

  let { curve = [], bounds = [], avg = null, max = null, tall = false, endMin = null, hl = null, compare = null, quiet = false, startMin = null } = $props();

  const W = 300;
  const H = 100;
  const c = $derived.by(() => {
    const pts = curve ?? [];
    if (pts.length < 2) return null;
    const maxT = pts.at(-1)[0] || 1;
    const cmp = compare?.curve?.length > 1 ? untilEnd(compare.curve, compare.endMin ?? null).filter((p) => p[0] <= maxT) : [];
    const all = [...pts, ...cmp].map((p) => p[1]);
    const lo = Math.floor((Math.min(...all) - 4) / 10) * 10;
    const hi = Math.ceil((Math.max(...all) + 4) / 10) * 10 + (tall ? 10 : 0); // room above the highest point for its name
    const fy = (b) => (b - lo) / (hi - lo); // 0 (low) … 1 (high)
    const x = (m) => Math.round((m / maxT) * W * 10) / 10;
    const y = (b) => Math.round((H - fy(b) * H) * 10) / 10;
    const line = (list) => list.map((p, i) => `${i ? 'L' : 'M'}${x(p[0])},${y(p[1])}`).join(' ');
    // the pulse line stops at a pause and starts again after it (R10): a hole in the points is no pulse
    const gapLine = (list) => stretchesOf(list).map((r) => (r.length > 1 ? line(r) : `M${x(r[0][0])},${y(r[0][1])}l0.1,0`)).join(' ');
    const holes = pausesOf(pts).map((h) => ({ ...h, x0: x(h.from), x1: x(h.to) }));
    const bands = [];
    for (let i = 0; i < 5 && !quiet; i++) {
      const from = i === 0 ? lo : Math.max(lo, bounds[i - 1] ?? hi);
      const to = i === 4 ? hi : Math.min(hi, bounds[i] ?? hi);
      if (to > from) bands.push({ z: i + 1, y: y(to), h: Math.round((y(from) - y(to)) * 10) / 10 });
    }
    const runs = hl ? zoneRuns(pts, bounds, hl, endMin).map((r) => (r.length > 1 ? line(r) : `M${x(r[0][0])},${y(r[0][1])}l0.1,0`)) : [];
    // the scale names where the zones change (Noah 08.12.2026 «wo liegen die Übergänge zwischen den Zonen bei welchem Puls»): the bounds inside the chart,
    // plus the lowest and the highest value when they are not too close to one
    const ty = (b) => Math.round((100 - fy(b) * 100) * 10) / 10;
    const ticks = [];
    for (const b of quiet ? [] : bounds) if (b > lo && b < hi) ticks.push({ v: b, top: ty(b), bound: true });
    for (const v of [lo, hi]) if (!ticks.some((k) => Math.abs(k.top - ty(v)) < 14)) ticks.push({ v, top: ty(v), bound: false });
    return { pts, maxT, lo, hi, fy, x, holes, d: gapLine(pts), cmpD: cmp.length > 1 ? line(cmp) : '', bands, runs, ticks };
  });

  const top = $derived(c && !quiet ? peakOf(c.pts, endMin) : null);
  const low = $derived(c && quiet ? lowOf(c.pts, startMin ?? 0, endMin) : null);
  const lowPct = $derived(low && c ? 100 - c.fy(low[1]) * 100 : 0);
  const startX = $derived(c && startMin > 0 ? c.x(startMin) : null);
  const from0 = $derived(startMin > 0 ? startMin : 0); // the minute the session counts from
  const topPct = $derived(top && c ? 100 - c.fy(top[1]) * 100 : 0);
  const rec = $derived(c ? recoveryOf(c.pts, endMin) : null);
  const endX = $derived(c && rec ? c.x(endMin) : null);

  let sel = $state(null); // index of the chosen point
  const pick = $derived(c && sel != null ? c.pts[sel] : null);
  const zone = $derived(pick && !quiet ? zoneOf(pick[1], bounds) : null);
  const afterEnd = $derived(pick && endMin > 0 && pick[0] > endMin);
  const beforeStart = $derived(pick && startMin > 0 && pick[0] < startMin);
  const before = $derived(pick && compare?.curve ? valueAt(untilEnd(compare.curve, compare.endMin ?? null), pick[0], 1) : null);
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
  <div class="pk" class:tall data-letzte-kurve>
    <p class="ro num" aria-live="polite" data-letzte-wert>
      {#if pick}
        <b>
          {#if quiet && beforeStart}
            {t('{m} min before the start: pulse {b}', { m: Math.max(1, Math.round(startMin - pick[0])), b: pick[1] })}
          {:else if quiet && afterEnd}
            {t('{m} min after the end: pulse {b}', { m: Math.max(1, Math.round(pick[0] - endMin)), b: pick[1] })}
          {:else if quiet}
            {t('Minute {m}: pulse {b}', { m: Math.round(pick[0] - from0), b: pick[1] })}
          {:else if afterEnd}
            {t('After the end, minute {m}: pulse {b}', { m: Math.round(pick[0]), b: pick[1] })}
          {:else}
            {t('Minute {m}: pulse {b}, zone {z} {name}', { m: Math.round(pick[0]), b: pick[1], z: zone + 1, name: t(ZONE_NAMES[zone]) })}
          {/if}
        </b>
        {#if before != null && !afterEnd}<span data-letzte-vorher>{' · '}{t('Last time {b}', { b: before })}</span>{/if}
      {:else if quiet}
        {touch ? t('Ø {a} · Tap the curve', { a: avg ?? '–' }) : t('Ø {a} · Point at the curve', { a: avg ?? '–' })}
      {:else}
        {touch ? t('Ø {a} · Max {b} · Tap the curve', { a: avg ?? '–', b: max ?? '–' }) : t('Ø {a} · Max {b} · Point at the curve', { a: avg ?? '–', b: max ?? '–' })}
      {/if}
    </p>
    <div class="row">
      <div class="yax num" aria-hidden="true" data-pulsskala>{#each c.ticks as k (k.v)}<span class:bound={k.bound} class:lowest={k.v === c.lo} class:highest={k.v === c.hi} style:top="{k.top}%">{k.v}</span>{/each}</div>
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
          {#each c.bands as b (b.z)}<rect x="0" y={b.y} width={W} height={b.h} class="b{b.z}" class:on={hl === b.z} class:dim={hl && hl !== b.z} />{/each}
          {#if startX != null}<rect x="0" y="0" width={startX} height={H} class="after" /><line x1={startX} x2={startX} y1="0" y2={H} class="endl" />{/if}
          {#if endX != null}<rect x={endX} y="0" width={W - endX} height={H} class="after" /><line x1={endX} x2={endX} y1="0" y2={H} class="endl" />{/if}
          {#each c.holes as h (h.from)}<rect x={h.x0} y="0" width={Math.max(0, h.x1 - h.x0)} height={H} class="pause" data-puls-pause />{/each}
          {#if avg && avg > c.lo && avg < c.hi}<line x1="0" x2={W} y1={H - c.fy(avg) * H} y2={H - c.fy(avg) * H} class="avg" />{/if}
          {#if c.cmpD}<path d={c.cmpD} class="cmp" data-letzte-vergleich />{/if}
          <path d={c.d} class="ln" />
          {#each c.runs as d, i (i)}<path {d} class="run z{hl}" />{/each}
        </svg>
        {#if top}
          <i class="mx" data-letzte-hoechst style:left="{(top[0] / c.maxT) * 100}%" style:top="{100 - c.fy(top[1]) * 100}%"></i>
          {#if tall}
            <span class="mxl num" data-letzte-hoechst-text style:left="{Math.min(66, Math.max(1, (top[0] / c.maxT) * 100 - 14))}%" style:top="{Math.max(0, topPct - 14)}%">{t('Max {b} · minute {m}', { b: max ?? top[1], m: Math.round(top[0]) })}</span>
          {/if}
        {/if}
        {#if low}
          <i class="mn" data-puls-tiefster style:left="{(low[0] / c.maxT) * 100}%" style:top="{lowPct}%"></i>
          <!-- F3a: the single value is not written on the chart (the number of the card is the quiet low); it shows when you touch the curve -->
        {/if}
        {#if pick}
          <i class="cur" style:left="{(pick[0] / c.maxT) * 100}%" style:top="{100 - c.fy(pick[1]) * 100}%"></i>
        {/if}
      </div>
    </div>
    {#if rec && !quiet}
      <p class="rec num" data-erholung>
        <b>{t('Recovery|pulse')}</b>
        <span>{t('At the end {b}', { b: rec.e })}</span>
        {#each rec.rows as r (r.k)}<span>{t('After {k} min {b} ({d})', { k: r.k, b: r.b, d: `${r.d > 0 ? '+' : '−'}${Math.abs(r.d)}` })}</span>{/each}
      </p>
    {/if}
    {#if quiet && startX != null}
      <p class="xax q num" aria-hidden="true">
        {#if startMin / c.maxT > 0.15}<span style:left="0">{t('{n} min', { n: -Math.round(startMin) })}</span>{/if}
        <span style:left="{(startMin / c.maxT) * 100}%">{t('Start|pulse')}</span>
        {#if endMin > 0}<span style:left="{(endMin / c.maxT) * 100}%">{t('{n} min', { n: Math.round(endMin - startMin) })}</span>{/if}
      </p>
    {:else}
      <p class="xax num" aria-hidden="true"><span>0</span><span>{t('{n} min', { n: Math.round(mins / 2) })}</span><span>{t('{n} min', { n: mins })}</span></p>
    {/if}
    {#if c.holes.length}<p class="leg" data-puls-pause-text><i class="legsw pausesw"></i>{t('Grey: a pause of {n} min without pulse. The time below counts the pauses too.', { n: c.holes.reduce((a, h) => a + h.min, 0) })}</p>{/if}
    {#if c.cmpD}<p class="leg" data-letzte-legende><i class="legsw"></i>{compare.label || t('Last time')}</p>{/if}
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
  .pause {
    fill: var(--ink-3);
    opacity: 0.18;
  }
  .pausesw {
    height: 10px;
    border-top: 0;
    background: var(--ink-3);
    opacity: 0.4;
  }
  .row {
    display: grid;
    grid-template-columns: 28px minmax(0, 1fr);
    gap: 6px;
    align-items: stretch;
  }
  .yax {
    position: relative;
    text-align: right;
    color: var(--ink-2);
    font-size: var(--fs-tiny);
    line-height: 1;
  }
  .yax span {
    position: absolute;
    right: 0;
    transform: translateY(-50%);
  }
  .yax span.lowest {
    transform: translateY(-100%);
  }
  .yax span.highest {
    transform: none;
  }
  .yax span.bound {
    color: var(--ink);
    font-weight: 600;
  }
  .plot {
    position: relative;
    height: 96px;
    border-radius: var(--r-1);
    overflow: hidden;
    touch-action: pan-y;
    cursor: crosshair;
  }
  .tall .plot {
    height: 170px;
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
  rect.on {
    opacity: 0.42;
  }
  rect.dim {
    opacity: 0.07;
  }
  .b1 { fill: var(--z1); }
  .b2 { fill: var(--z2); }
  .b3 { fill: var(--z3); }
  .b4 { fill: var(--z4); }
  .b5 { fill: var(--z5); }
  rect.after {
    fill: var(--ink);
    opacity: 0.07;
  }
  .endl {
    stroke: var(--ink-2);
    vector-effect: non-scaling-stroke;
  }
  .avg {
    stroke: var(--ink-2);
    stroke-dasharray: 4 4;
    vector-effect: non-scaling-stroke;
    opacity: 0.7;
  }
  .cmp {
    fill: none;
    stroke: var(--ink-2);
    stroke-width: 1.5;
    opacity: 0.55;
    vector-effect: non-scaling-stroke;
    stroke-linejoin: round;
  }
  .ln {
    fill: none;
    stroke: var(--ink);
    stroke-width: 2;
    vector-effect: non-scaling-stroke;
    stroke-linejoin: round;
  }
  .run {
    fill: none;
    stroke-width: 4;
    vector-effect: non-scaling-stroke;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .run.z1 { stroke: var(--z1); }
  .run.z2 { stroke: var(--z2); }
  .run.z3 { stroke: var(--z3); }
  .run.z4 { stroke: var(--z4); }
  .run.z5 { stroke: var(--z5); }
  .mx {
    position: absolute;
    width: 10px;
    height: 10px;
    margin: -5px 0 0 -5px;
    border-radius: 50%;
    background: var(--z5);
    border: 2px solid var(--paper);
    box-shadow: 0 0 0 1px var(--z5);
    pointer-events: none;
  }
  .mxl {
    position: absolute;
    padding: 1px 5px;
    border-radius: var(--r-1);
    background: var(--paper);
    color: var(--ink);
    font-size: var(--fs-tiny);
    font-weight: 600;
    white-space: nowrap;
    pointer-events: none;
  }
  .mn {
    position: absolute;
    width: 10px;
    height: 10px;
    margin: -5px 0 0 -5px;
    border-radius: 50%;
    background: var(--accent);
    border: 2px solid var(--paper);
    box-shadow: 0 0 0 1px var(--accent);
    pointer-events: none;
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
  .rec {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 12px;
    margin: 6px 0 0;
    color: var(--ink-2);
    font-size: var(--fs-small);
  }
  .rec b {
    color: var(--ink);
  }
  .xax {
    display: flex;
    justify-content: space-between;
    margin: 0 0 0 34px;
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .xax.q {
    display: block;
    position: relative;
    height: 1.3em;
  }
  .xax.q span {
    position: absolute;
    transform: translateX(-50%);
    white-space: nowrap;
  }
  .xax.q span:first-child {
    transform: none;
  }
  .leg {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 2px 0 0 34px;
    color: var(--ink-2);
    font-size: var(--fs-tiny);
  }
  .legsw {
    display: inline-block;
    width: 18px;
    border-top: 2px solid var(--ink-2);
    opacity: 0.55;
  }
</style>
