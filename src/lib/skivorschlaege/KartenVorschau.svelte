<script>
  /**
   * The real map under a ski route (Noah 17.12.2026 «sicher eine karte laden damit eine echte vorschau entsteht»): the swisstopo map (winter
   * map from November to April) cut to the route, with the line on top (white edge, then the colour), the start as a ring and the peak as a
   * triangle. No map library: a few tiles of the free WMTS (© swisstopo) are laid side by side, so a card costs two to six small pictures
   * and only when it comes into view. Without a connection or when a tile fails the ground stays plain and the line stays: the old sketch.
   * line: [[lat, lon], …]; the box takes the size of its parent (height and width from the CSS of the parent).
   */
  import { onMount } from 'svelte';
  import { WMTS, BASES } from '../mountain/maplayers.js';

  let { line = [], pad = 14, maxZoom = 15, stroke = 3, r = 5, label = true, slope = false } = $props();

  const month = new Date().getMonth() + 1;
  const base = BASES.find((b) => b.key === (month >= 11 || month <= 4 ? 'winter' : 'summer')) ?? BASES[0];
  const SLOPE = 'ch.swisstopo.hangneigung-ueber_30';
  const T = 256;

  let W = $state(0);
  let H = $state(0);
  let seen = $state(typeof IntersectionObserver === 'undefined');
  let el;
  let broken = $state(0);

  onMount(() => {
    if (seen) return;
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && ((seen = true), io.disconnect()), { rootMargin: '300px' });
    io.observe(el);
    return () => io.disconnect();
  });

  /** WGS84 → the world square 0..1 (Web Mercator). */
  const world = (p) => {
    const s = Math.sin((p[0] * Math.PI) / 180);
    return [(p[1] + 180) / 360, 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)];
  };

  const view = $derived.by(() => {
    if (!W || !H || line.length < 2) return null;
    const pts = line.map(world);
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs);
    const x1 = Math.max(...xs);
    const y0 = Math.min(...ys);
    const y1 = Math.max(...ys);
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    const fit = Math.min((W - 2 * pad) / (Math.max(x1 - x0, 1e-7) * T), (H - 2 * pad) / (Math.max(y1 - y0, 1e-7) * T));
    const zf = Math.min(maxZoom + 0.4, Math.log2(fit));
    const z = Math.max(7, Math.min(maxZoom, Math.ceil(zf - 0.25)));
    const s = 2 ** (zf - z); // the tile is drawn at this scale (0.84 to 1.19)
    const N = 2 ** z * T; // the world in pixels at zoom z
    const left = (cx * N - W / 2 / s) / T;
    const right = (cx * N + W / 2 / s) / T;
    const top = (cy * N - H / 2 / s) / T;
    const bottom = (cy * N + H / 2 / s) / T;
    const tiles = [];
    for (let ty = Math.floor(top); ty <= Math.floor(bottom); ty++)
      for (let tx = Math.floor(left); tx <= Math.floor(right); tx++) tiles.push({ x: tx, y: ty, l: W / 2 + (tx * T - cx * N) * s, t: H / 2 + (ty * T - cy * N) * s });
    const q = pts.map((p) => [W / 2 + (p[0] - cx) * N * s, H / 2 + (p[1] - cy) * N * s]);
    return { z, size: T * s + 0.6, tiles, q, d: q.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(''), a: q[0], e: q[q.length - 1] };
  });
  const url = (layer, ext, z, x, y) => `${WMTS}/${layer}/default/current/3857/${z}/${x}/${y}.${ext}`;
</script>

<div class="kv" bind:this={el} bind:clientWidth={W} bind:clientHeight={H} aria-hidden="true">
  {#if view}
    {#if seen && broken < 3}
      {#each view.tiles as tl (`${tl.x}/${tl.y}`)}
        <img class="tile" src={url(base.layer, base.ext, view.z, tl.x, tl.y)} alt="" width={view.size} height={view.size} style="left:{tl.l.toFixed(1)}px;top:{tl.t.toFixed(1)}px;width:{view.size.toFixed(1)}px;height:{view.size.toFixed(1)}px" loading="lazy" decoding="async" crossorigin="anonymous" onerror={() => (broken += 1)} />
        {#if slope}<img class="tile" src={url(SLOPE, 'png', view.z, tl.x, tl.y)} alt="" style="left:{tl.l.toFixed(1)}px;top:{tl.t.toFixed(1)}px;width:{view.size.toFixed(1)}px;height:{view.size.toFixed(1)}px;opacity:.6" loading="lazy" decoding="async" crossorigin="anonymous" />{/if}
      {/each}
    {/if}
    <svg viewBox="0 0 {W} {H}" width={W} height={H} focusable="false">
      <path d={view.d} fill="none" stroke="#fff" stroke-width={stroke + 3} stroke-linecap="round" stroke-linejoin="round" opacity=".92" />
      <path d={view.d} fill="none" stroke="var(--hi)" stroke-width={stroke} stroke-linecap="round" stroke-linejoin="round" />
      <circle cx={view.a[0]} cy={view.a[1]} {r} fill="#fff" stroke="var(--ink)" stroke-width="2.2" />
      <path d="M{view.e[0]} {view.e[1] - r * 2.4}l{r * 1.5} {r * 2.4}h{-r * 3}z" fill="var(--ink)" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" />
    </svg>
    {#if label && seen && broken < 3}<span class="cr">© swisstopo</span>{/if}
  {/if}
</div>

<style>
  .kv { position: relative; width: 100%; height: 100%; overflow: hidden; background: var(--paper-2); border-radius: inherit; }
  .tile { position: absolute; display: block; max-width: none; user-select: none; -webkit-user-drag: none; }
  svg { position: absolute; inset: 0; display: block; }
  .cr { position: absolute; right: 4px; bottom: 2px; font-size: var(--fs-tiny); line-height: 1.2; color: var(--ink-2); background: color-mix(in srgb, var(--card) 78%, transparent); padding: 0 3px; border-radius: var(--r-1); }
</style>
