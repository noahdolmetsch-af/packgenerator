<script>
  /**
   * The small map in the corner of a profile (Noah 21.12.2026, test with his own data: «ich glaube, es gibt
   * probleme»): on a long page the map above the profile is scrolled away while the mouse or the finger is in the
   * profile, so the dot that runs along could not be seen. While the big map is out of view the profile shows this
   * small one: the line of the route, the stretch a zoomed profile shows, and the dot at the km of the profile.
   * Only a picture (no tiles, no network); it lets the pointer through, so moving in the profile goes on under it.
   * pts: [{ lat, lon, km }] (profilkarte.kmPointsOf), spot { lat, lon }, part [[lat, lon]] | null, side 'left'|'right'.
   */
  import { t } from '../i18n.svelte.js';

  let { pts = [], spot = null, part = null, side = 'right' } = $props();

  const W = 150;
  const PAD = 8;
  const MAX_PTS = 300;

  // a flat picture of the area: longitude shrunk by the cosine of the middle latitude, north up
  const frame = $derived.by(() => {
    if (!(pts?.length > 1)) return null;
    let minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity;
    for (const p of pts) {
      if (p.lat < minLat) minLat = p.lat;
      if (p.lat > maxLat) maxLat = p.lat;
      if (p.lon < minLon) minLon = p.lon;
      if (p.lon > maxLon) maxLon = p.lon;
    }
    const k = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
    const w = Math.max(1e-6, (maxLon - minLon) * k);
    const h = Math.max(1e-6, maxLat - minLat);
    // the picture keeps the shape of the route, between a flat and a tall box
    const H = Math.round(Math.min(W * 0.95, Math.max(W * 0.55, ((W - 2 * PAD) * h) / w + 2 * PAD)));
    const s = Math.min((W - 2 * PAD) / w, (H - 2 * PAD) / h);
    const ox = (W - w * s) / 2;
    const oy = (H - h * s) / 2;
    const xy = (lat, lon) => [ox + (lon - minLon) * k * s, oy + (maxLat - lat) * s];
    return { H, xy };
  });

  const pathOf = (list, xy) => {
    if (!list?.length || !xy) return '';
    const step = Math.max(1, Math.ceil(list.length / MAX_PTS));
    let d = '';
    for (let i = 0; i < list.length; i += step) {
      const [x, y] = xy(...list[i]);
      d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    const [x, y] = xy(...list.at(-1));
    return `${d}L${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  const lineD = $derived(frame ? pathOf(pts.map((p) => [p.lat, p.lon]), frame.xy) : '');
  const partD = $derived(frame && part?.length > 1 ? pathOf(part, frame.xy) : '');
  const dot = $derived(frame && spot ? frame.xy(spot.lat, spot.lon) : null);
</script>

{#if frame}
  <div class="mk {side}" data-profile-peek data-side={side}>
    <svg viewBox="0 0 {W} {frame.H}" width={W} height={frame.H} role="img" aria-label={t('Small map: the dot shows the place of the profile on the route')}>
      <path class="ln" class:dim={!!partD} d={lineD} />
      {#if partD}<path class="pt" d={partD} />{/if}
      {#if dot}<circle class="dot" cx={dot[0]} cy={dot[1]} r="5" data-peek-dot />{/if}
    </svg>
  </div>
{/if}

<style>
  .mk {
    position: absolute;
    top: 6px;
    z-index: 2;
    pointer-events: none;
    background: var(--paper);
    border: 1px solid var(--line);
    border-radius: 8px;
    opacity: 0.96;
    line-height: 0;
  }
  .mk.right { right: 6px; }
  .mk.left { left: 6px; }
  svg { display: block; max-width: 34vw; max-height: 140px; width: auto; height: auto; }
  .ln { fill: none; stroke: var(--ink); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
  .ln.dim { stroke: var(--ink-3); stroke-width: 1.5; }
  .pt { fill: none; stroke: var(--ink); stroke-width: 3; stroke-linejoin: round; stroke-linecap: round; }
  .dot { fill: var(--hi); stroke: var(--paper); stroke-width: 2.5; }
</style>
